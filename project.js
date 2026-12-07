// INSERISCI QUI IL TUO USERNAME GITHUB
const githubUsername = 'Stebs04';

// Cartelle supportate per gli screenshot (a qualsiasi profondità nel repository)
const SCREENSHOT_DIR_REGEX = /(?:^|\/)(?:sc[h]?reenshots?|portfolio-images)\//i;
const IMAGE_EXT_REGEX = /\.(?:jpg|jpeg|png|gif|webp)$/i;
const CACHE_TTL_MS = 10 * 60 * 1000;

// Legge il nome del repository dall'URL (es. ?repo=mio-progetto)
const urlParams = new URLSearchParams(window.location.search);
const repoName = urlParams.get('repo');

let images = [];
let currentImageIndex = 0;

function readCache(key) {
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (Date.now() - parsed.timestamp > CACHE_TTL_MS) {
            return null;
        }
        return parsed.data;
    } catch {
        return null;
    }
}

function writeCache(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify({
            timestamp: Date.now(),
            data
        }));
    } catch {
        // Ignora eventuali errori di quota localStorage
    }
}

function showNoImages(message = 'Nessuna immagine trovata per questo progetto.') {
    const carousel = document.getElementById('carousel-container');
    carousel.classList.remove('carousel-visible');
    carousel.classList.add('carousel-hidden');
    document.getElementById('carousel-img').removeAttribute('src');
    const msgEl = document.getElementById('no-images-msg');
    msgEl.textContent = message;
    msgEl.style.display = 'block';
}

function buildRawUrl(branch, path) {
    const encodedPath = path.split('/').map(encodeURIComponent).join('/');
    return `https://raw.githubusercontent.com/${githubUsername}/${encodeURIComponent(repoName)}/${encodeURIComponent(branch)}/${encodedPath}`;
}

async function fetchFallbackData() {
    try {
        const res = await fetch('data/projects-cache.json');
        if (!res.ok) return null;
        return await res.json();
    } catch {
        return null;
    }
}

async function fetchRepoMetadata() {
    const cachedRepos = readCache(`gh_repos_${githubUsername}`);
    if (Array.isArray(cachedRepos)) {
        const match = cachedRepos.find(r => r.name === repoName);
        if (match) return { repo: match, rateLimited: false };
    }

    const cachedSingle = readCache(`gh_repo_${githubUsername}_${repoName}`);
    if (cachedSingle) {
        return { repo: cachedSingle, rateLimited: false };
    }

    try {
        const repoRes = await fetch(`https://api.github.com/repos/${githubUsername}/${encodeURIComponent(repoName)}`);
        if (repoRes.ok) {
            const repo = await repoRes.json();
            writeCache(`gh_repo_${githubUsername}_${repoName}`, repo);
            return { repo, rateLimited: false };
        }

        const isRateLimit = repoRes.status === 403 || repoRes.status === 429;
        if (isRateLimit) {
            const fallback = await fetchFallbackData();
            const match = fallback?.repos?.find(r => r.name === repoName) || null;
            return { repo: match, rateLimited: true };
        }
        return { repo: null, rateLimited: false };
    } catch {
        const fallback = await fetchFallbackData();
        const match = fallback?.repos?.find(r => r.name === repoName) || null;
        return { repo: match, rateLimited: true };
    }
}

async function fetchRepoScreenshots(branch) {
    const cacheKey = `gh_screenshots_${githubUsername}_${repoName}_${branch}`;
    const cached = readCache(cacheKey);
    if (Array.isArray(cached)) {
        return { urls: cached, rateLimited: false };
    }

    try {
        const treeUrl = `https://api.github.com/repos/${githubUsername}/${encodeURIComponent(repoName)}/git/trees/${encodeURIComponent(branch)}?recursive=1`;
        const treeRes = await fetch(treeUrl);

        if (treeRes.ok) {
            const treeData = await treeRes.json();
            const urls = (Array.isArray(treeData.tree) ? treeData.tree : [])
                .filter(item =>
                    item.type === 'blob' &&
                    SCREENSHOT_DIR_REGEX.test(item.path) &&
                    IMAGE_EXT_REGEX.test(item.path)
                )
                .sort((a, b) => a.path.localeCompare(b.path))
                .map(item => buildRawUrl(branch, item.path));

            writeCache(cacheKey, urls);
            return { urls, rateLimited: false };
        }

        const isRateLimit = treeRes.status === 403 || treeRes.status === 429;
        if (isRateLimit) {
            const fallback = await fetchFallbackData();
            if (fallback?.screenshots && Object.prototype.hasOwnProperty.call(fallback.screenshots, repoName)) {
                return {
                    urls: fallback.screenshots[repoName].map(path => buildRawUrl(branch, path)),
                    rateLimited: false
                };
            }
            const isKnownRepo = fallback?.repos?.some(r => r.name === repoName);
            return { urls: [], rateLimited: !isKnownRepo };
        }

        return { urls: [], rateLimited: false };
    } catch {
        const fallback = await fetchFallbackData();
        if (fallback?.screenshots && Object.prototype.hasOwnProperty.call(fallback.screenshots, repoName)) {
            return {
                urls: fallback.screenshots[repoName].map(path => buildRawUrl(branch, path)),
                rateLimited: false
            };
        }
        return { urls: [], rateLimited: true };
    }
}

async function loadProjectDetails() {
    if (!repoName) {
        document.getElementById('repo-title').textContent = "Progetto non trovato";
        showNoImages();
        return;
    }

    try {
        // 1. Recupera i dettagli del repository
        const { repo, rateLimited: repoRateLimited } = await fetchRepoMetadata();
        if (!repo) {
            document.getElementById('repo-title').textContent = repoRateLimited
                ? "Limite API GitHub raggiunto"
                : "Progetto non trovato";
            showNoImages(repoRateLimited
                ? "Limite richieste API GitHub raggiunto. Riprova tra qualche minuto."
                : "Nessuna immagine trovata per questo progetto.");
            return;
        }

        document.getElementById('repo-title').textContent = repo.name;
        document.getElementById('repo-desc').textContent = repo.description || "Nessuna descrizione.";

        const linksContainer = document.getElementById('repo-links');
        linksContainer.innerHTML = `<a href="${repo.html_url}" target="_blank" class="btn">Vedi Codice su GitHub</a>`;
        if (repo.homepage) {
            linksContainer.innerHTML += `<a href="${repo.homepage}" target="_blank" class="btn" style="background: #1e293b;">Sito Live</a>`;
        }

        // 2. Controlla se esiste una cartella screenshots/schreenshots nel repository e recupera le immagini
        const { urls, rateLimited: treeRateLimited } = repo.default_branch
            ? await fetchRepoScreenshots(repo.default_branch)
            : { urls: [], rateLimited: false };

        images = urls;
        if (images.length > 0) {
            setupCarousel();
        } else if (treeRateLimited) {
            showNoImages("Limite richieste API GitHub raggiunto. Riprova tra qualche minuto.");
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