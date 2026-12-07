// INSERISCI QUI IL TUO USERNAME GITHUB
const githubUsername = 'Stebs04'; 

// Cartelle supportate per gli screenshot (a qualsiasi profondità nel repository)
const SCREENSHOT_DIR_REGEX = /(?:^|\/)(?:sc[h]?reenshots?|portfolio-images)\//i;
const IMAGE_EXT_REGEX = /\.(?:jpg|jpeg|png|gif|webp)$/i;

// Legge il nome del repository dall'URL (es. ?repo=mio-progetto)
const urlParams = new URLSearchParams(window.location.search);
const repoName = urlParams.get('repo');

let images = [];
let currentImageIndex = 0;

function showNoImages() {
    const carousel = document.getElementById('carousel-container');
    carousel.classList.remove('carousel-visible');
    carousel.classList.add('carousel-hidden');
    document.getElementById('carousel-img').removeAttribute('src');
    document.getElementById('no-images-msg').style.display = 'block';
}

function buildRawUrl(branch, path) {
    const encodedPath = path.split('/').map(encodeURIComponent).join('/');
    return `https://raw.githubusercontent.com/${githubUsername}/${encodeURIComponent(repoName)}/${encodeURIComponent(branch)}/${encodedPath}`;
}

async function fetchRepoScreenshots(branch) {
    const treeUrl = `https://api.github.com/repos/${githubUsername}/${encodeURIComponent(repoName)}/git/trees/${encodeURIComponent(branch)}?recursive=1`;
    const treeRes = await fetch(treeUrl);
    if (!treeRes.ok) {
        return [];
    }

    const treeData = await treeRes.json();
    if (!Array.isArray(treeData.tree)) {
        return [];
    }

    return treeData.tree
        .filter(item =>
            item.type === 'blob' &&
            SCREENSHOT_DIR_REGEX.test(item.path) &&
            IMAGE_EXT_REGEX.test(item.path)
        )
        .sort((a, b) => a.path.localeCompare(b.path))
        .map(item => buildRawUrl(branch, item.path));
}

async function loadProjectDetails() {
    if (!repoName) {
        document.getElementById('repo-title').textContent = "Progetto non trovato";
        showNoImages();
        return;
    }

    try {
        // 1. Recupera i dettagli del repository
        const repoRes = await fetch(`https://api.github.com/repos/${githubUsername}/${encodeURIComponent(repoName)}`);
        if (!repoRes.ok) {
            document.getElementById('repo-title').textContent = "Progetto non trovato";
            showNoImages();
            return;
        }
        const repo = await repoRes.json();

        document.getElementById('repo-title').textContent = repo.name;
        document.getElementById('repo-desc').textContent = repo.description || "Nessuna descrizione.";
        
        const linksContainer = document.getElementById('repo-links');
        linksContainer.innerHTML = `<a href="${repo.html_url}" target="_blank" class="btn">Vedi Codice su GitHub</a>`;
        if (repo.homepage) {
            linksContainer.innerHTML += `<a href="${repo.homepage}" target="_blank" class="btn" style="background: #1e293b;">Sito Live</a>`;
        }

        // 2. Controlla se esiste una cartella screenshots/schreenshots nel repository e recupera le immagini
        images = repo.default_branch ? await fetchRepoScreenshots(repo.default_branch) : [];

        if (images.length > 0) {
            setupCarousel();
        } else {
            showNoImages();
        }
    } catch (error) {
        console.error("Errore:", error);
        showNoImages();
    }
}

function setupCarousel() {
    document.getElementById('no-images-msg').style.display = 'none';
    document.getElementById('carousel-container').classList.remove('carousel-hidden');
    document.getElementById('carousel-container').classList.add('carousel-visible');

    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const hasMultiple = images.length > 1;
    prevBtn.style.display = hasMultiple ? '' : 'none';
    nextBtn.style.display = hasMultiple ? '' : 'none';

    updateCarousel();

    prevBtn.addEventListener('click', () => {
        currentImageIndex = (currentImageIndex - 1 + images.length) % images.length;
        updateCarousel();
    });

    nextBtn.addEventListener('click', () => {
        currentImageIndex = (currentImageIndex + 1) % images.length;
        updateCarousel();
    });
}

function updateCarousel() {
    const imgElement = document.getElementById('carousel-img');
    imgElement.src = images[currentImageIndex];
    document.getElementById('image-counter').textContent = `Immagine ${currentImageIndex + 1} di ${images.length}`;
}

// Avvia tutto
loadProjectDetails();