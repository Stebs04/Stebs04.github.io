// INSERISCI QUI IL TUO USERNAME GITHUB
const githubUsername = 'Stebs04';
const REPOS_CACHE_KEY = `gh_repos_${githubUsername}`;
const CACHE_TTL_MS = 10 * 60 * 1000;

function readCachedRepos() {
    try {
        const raw = localStorage.getItem(REPOS_CACHE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (Date.now() - parsed.timestamp > CACHE_TTL_MS || !Array.isArray(parsed.data)) {
            return null;
        }
        return parsed.data;
    } catch {
        return null;
    }
}

function writeCachedRepos(repos) {
    try {
        localStorage.setItem(REPOS_CACHE_KEY, JSON.stringify({
            timestamp: Date.now(),
            data: repos
        }));
    } catch {
        // Ignora eventuali errori di quota localStorage
    }
}

async function fetchFallbackRepos() {
    const res = await fetch('data/projects-cache.json');
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data.repos) ? data.repos : [];
}

function renderProjects(container, repos) {
    container.innerHTML = '';

    // Filtra i repository (escludiamo i fork, mostriamo solo i tuoi progetti originali)
    const myProjects = repos.filter(repo => !repo.fork);

    myProjects.forEach(repo => {
        const card = document.createElement('div');
        card.className = 'project-card';

        const title = document.createElement('h3');
        title.textContent = repo.name;

        const desc = document.createElement('p');
        desc.textContent = repo.description || 'Nessuna descrizione disponibile.';

        const tags = document.createElement('div');
        tags.className = 'tags';
        const tag = document.createElement('span');
        tag.textContent = repo.language || 'Codice';
        tags.appendChild(tag);

        const links = document.createElement('div');
        links.className = 'links';
        const detailsLink = document.createElement('a');
        detailsLink.href = `project.html?repo=${encodeURIComponent(repo.name)}`;
        detailsLink.className = 'btn-dettagli';
        detailsLink.innerHTML = 'Scopri di più &rarr;';
        links.appendChild(detailsLink);

        card.append(title, desc, tags, links);
        container.appendChild(card);
    });
}

async function fetchGitHubProjects() {
    const container = document.getElementById('projects-container');

    try {
        let repos = readCachedRepos();

        if (!repos) {
            const response = await fetch(`https://api.github.com/users/${githubUsername}/repos?sort=updated`);
            if (response.ok) {
                const apiRepos = await response.json();
                if (Array.isArray(apiRepos)) {
                    repos = apiRepos;
                    writeCachedRepos(repos);
                }
            }
        }

        if (!repos) {
            repos = await fetchFallbackRepos();
        }

        if (!repos || repos.length === 0) {
            container.innerHTML = '<p>Errore nel caricamento dei progetti.</p>';
            return;
        }

        renderProjects(container, repos);
    } catch (error) {
        try {
            const fallbackRepos = await fetchFallbackRepos();
            if (fallbackRepos.length > 0) {
                renderProjects(container, fallbackRepos);
                return;
            }
        } catch {
            // Ignora
        }
        container.innerHTML = '<p>Errore nel caricamento dei progetti.</p>';
        console.error("Errore API GitHub:", error);
    }
}

// Avvia la funzione al caricamento della pagina
fetchGitHubProjects();