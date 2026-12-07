// INSERISCI QUI IL TUO USERNAME GITHUB
const githubUsername = 'Stebs04';

// Inserisci qui i nomi dei repository che vuoi NASCONDERE dal portfolio
// (esempio: il repository del portfolio stesso o quello del profilo GitHub)
const hiddenRepos = [
    'Stebs04.github.io',
    'Stebs04'
];

const hiddenReposSet = new Set(hiddenRepos.map(name => name.toLowerCase()));
const REPOS_CACHE_KEY = `gh_repos_v3_${githubUsername}`;
const CACHE_TTL_MS = 2 * 60 * 1000;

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

function createRepoIcon() {
    const wrapper = document.createElement('span');
    wrapper.className = 'card-icon';
    wrapper.setAttribute('aria-hidden', 'true');
    wrapper.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="16 18 22 12 16 6"></polyline>
            <polyline points="8 6 2 12 8 18"></polyline>
        </svg>
    `;
    return wrapper;
}

function renderProjects(container, repos) {
    container.innerHTML = '';

    // Filtra i repository: esclude i fork e quelli inseriti in hiddenRepos
    const myProjects = repos.filter(
        repo => !repo.fork && !hiddenReposSet.has(repo.name.toLowerCase())
    );

    const countEl = document.getElementById('projects-count');
    if (countEl) {
        countEl.textContent = `${myProjects.length} repository`;
    }

    myProjects.forEach(repo => {
        const card = document.createElement('article');
        card.className = 'project-card';

        const cardTop = document.createElement('div');
        cardTop.className = 'card-top';

        const title = document.createElement('h3');
        title.textContent = repo.name;

        cardTop.append(title, createRepoIcon());

        const desc = document.createElement('p');
        desc.textContent = repo.description || 'Esplora il codice sorgente e gli screenshot del progetto.';

        const tags = document.createElement('div');
        tags.className = 'tags';
        const tag = document.createElement('span');
        tag.textContent = repo.language || 'Repository';
        tags.appendChild(tag);

        if (typeof repo.stargazers_count === 'number' && repo.stargazers_count > 0) {
            const stars = document.createElement('span');
            stars.className = 'meta-pill meta-pill-muted';
            stars.textContent = `★ ${repo.stargazers_count}`;
            tags.appendChild(stars);
        }

        const links = document.createElement('div');
        links.className = 'links';

        const detailsLink = document.createElement('a');
        detailsLink.href = `project.html?repo=${encodeURIComponent(repo.name)}`;
        detailsLink.className = 'btn-dettagli';
        detailsLink.innerHTML = 'Scopri di più &rarr;';

        const repoUrl = repo.html_url || `https://github.com/${githubUsername}/${encodeURIComponent(repo.name)}`;
        const extLink = document.createElement('a');
        extLink.href = repoUrl;
        extLink.target = '_blank';
        extLink.rel = 'noopener noreferrer';
        extLink.className = 'repo-ext-link';
        extLink.textContent = 'GitHub';

        links.append(detailsLink, extLink);
        card.append(cardTop, desc, tags, links);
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
