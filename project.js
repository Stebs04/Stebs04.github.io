(function () {
    const config = window.PROJECTS_CONFIG || {};
    const gh = window.GitHubService;
    const githubUsername = config.githubUsername || 'Stebs04';
    const featuredProjects = config.featuredProjects || {};

    const urlParams = new URLSearchParams(window.location.search);
    const repoName = urlParams.get('repo');

    let images = [];
    let currentImageIndex = 0;

    function getFeaturedConfig(name) {
        if (!name) return null;
        if (featuredProjects[name]) return featuredProjects[name];
        const lower = name.toLowerCase();
        const key = Object.keys(featuredProjects).find(k => k.toLowerCase() === lower);
        return key ? featuredProjects[key] : null;
    }

    function showNoImages(message = 'Nessuna immagine trovata nella cartella screenshot per questo progetto.') {
        const carousel = document.getElementById('carousel-container');
        carousel.classList.add('carousel-hidden');
        document.getElementById('carousel-img').removeAttribute('src');
        document.getElementById('no-images-msg').textContent = message;
        document.getElementById('no-images-card').style.display = 'block';
    }

    function renderRepoMeta(repo) {
        const metaEl = document.getElementById('repo-meta');
        metaEl.innerHTML = '';

        if (repo.language) {
            const lang = document.createElement('span');
            lang.className = 'meta-pill';
            lang.textContent = repo.language;
            metaEl.appendChild(lang);
        }

        if (typeof repo.stargazers_count === 'number' && repo.stargazers_count > 0) {
            const stars = document.createElement('span');
            stars.className = 'meta-pill meta-pill-muted';
            stars.textContent = `★ ${repo.stargazers_count}`;
            metaEl.appendChild(stars);
        }

        if (repo.default_branch) {
            const branch = document.createElement('span');
            branch.className = 'meta-pill meta-pill-muted';
            branch.textContent = `Branch: ${repo.default_branch}`;
            metaEl.appendChild(branch);
        }

        if (repo.updated_at) {
            const updated = document.createElement('span');
            updated.className = 'meta-pill meta-pill-muted';
            const formatted = new Date(repo.updated_at).toLocaleDateString('it-IT', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
            updated.textContent = `Aggiornato: ${formatted}`;
            metaEl.appendChild(updated);
        }
    }

    function renderTechStack(featured) {
        const container = document.getElementById('repo-tech-stack');
        if (!container) return;
        container.innerHTML = '';

        if (!featured || !Array.isArray(featured.technologies) || featured.technologies.length === 0) {
            container.style.display = 'none';
            return;
        }

        featured.technologies.forEach(tech => {
            const pill = document.createElement('span');
            pill.className = 'tech-tag';
            pill.textContent = tech;
            container.appendChild(pill);
        });
        container.style.display = 'flex';
    }

    function renderContributionSection(featured) {
        const card = document.getElementById('contribution-card');
        const titleEl = document.getElementById('contribution-title');
        const listEl = document.getElementById('contribution-list');
        if (!card || !titleEl || !listEl) return;

        if (!featured || !Array.isArray(featured.contributions) || featured.contributions.length === 0) {
            card.style.display = 'none';
            return;
        }

        titleEl.textContent = featured.contributionTitle || 'Il mio contributo personale';
        listEl.innerHTML = '';
        featured.contributions.forEach(text => {
            const li = document.createElement('li');
            li.textContent = text;
            listEl.appendChild(li);
        });
        card.style.display = 'block';
    }

    function renderActionLinks(repo) {
        const linksContainer = document.getElementById('repo-links');
        linksContainer.innerHTML = '';

        const githubBtn = document.createElement('a');
        githubBtn.href = repo.html_url;
        githubBtn.target = '_blank';
        githubBtn.rel = 'noopener noreferrer';
        githubBtn.className = 'btn btn-primary';
        githubBtn.innerHTML = `
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
            </svg>
            <span>Vedi Codice su GitHub</span>
        `;
        linksContainer.appendChild(githubBtn);

        if (repo.homepage && /^https?:\/\//i.test(repo.homepage.trim())) {
            const liveBtn = document.createElement('a');
            liveBtn.href = repo.homepage.trim();
            liveBtn.target = '_blank';
            liveBtn.rel = 'noopener noreferrer';
            liveBtn.className = 'btn btn-secondary';
            liveBtn.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                    <polyline points="15 3 21 3 21 9"></polyline>
                    <line x1="10" y1="14" x2="21" y2="3"></line>
                </svg>
                <span>Demo Live</span>
            `;
            linksContainer.appendChild(liveBtn);
        }
    }

    function escapeHtml(text) {
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function resolveRepoAssetUrl(rawUrl, branch, isImage) {
        const trimmed = rawUrl.trim();
        if (/^https?:\/\//i.test(trimmed)) return trimmed;
        if (/^(?:javascript|data):/i.test(trimmed)) return '#';
        if (trimmed.startsWith('#')) return trimmed;
        const cleaned = trimmed.replace(/^\.?\//, '');
        if (isImage) {
            return gh.buildRawUrl(repoName, branch, cleaned, githubUsername);
        }
        return `https://github.com/${encodeURIComponent(githubUsername)}/${encodeURIComponent(repoName)}/blob/${encodeURIComponent(branch)}/${cleaned}`;
    }

    function formatInlineMarkdown(text, branch) {
        const codeTokens = [];
        let processed = text.replace(/`([^`]+)`/g, (_, code) => {
            const idx = codeTokens.length;
            codeTokens.push(`<code>${escapeHtml(code)}</code>`);
            return `@@CODE_${idx}@@`;
        });

        processed = escapeHtml(processed);

        processed = processed.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, url) => {
            const safeUrl = escapeHtml(resolveRepoAssetUrl(url, branch, true));
            return `<img src="${safeUrl}" alt="${alt}" loading="lazy">`;
        });

        processed = processed.replace(/\[([^\]]+)\]\(([^)]*)\)/g, (_, label, url) => {
            const trimmedUrl = url.trim();
            if (!trimmedUrl) {
                return label;
            }
            const safeUrl = escapeHtml(resolveRepoAssetUrl(trimmedUrl, branch, false));
            const isAnchor = safeUrl.startsWith('#');
            const targetAttr = isAnchor ? '' : ' target="_blank" rel="noopener noreferrer"';
            return `<a href="${safeUrl}"${targetAttr}>${label}</a>`;
        });

        processed = processed.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
        processed = processed.replace(/\*([^*]+)\*/g, '<em>$1</em>');

        return processed.replace(/@@CODE_(\d+)@@/g, (_, idx) => codeTokens[Number(idx)] || '');
    }

    function parseTableRow(line) {
        return line
            .trim()
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map(cell => cell.trim());
    }

    function isTableSeparator(line) {
        return /^\|?(?:\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?$/.test(line.trim());
    }

    function renderMarkdown(md, branch) {
        const lines = md.replace(/\r\n/g, '\n').split('\n');
        const html = [];
        let inCodeBlock = false;
        let codeLines = [];
        let listType = null;
        let paragraphLines = [];

        const flushParagraph = () => {
            if (paragraphLines.length > 0) {
                const joined = paragraphLines.join(' ');
                const rendered = formatInlineMarkdown(joined, branch);
                const isBadgesOnly = /^(\s*(?:<a [^>]*>)?<img [^>]*>(?:<\/a>)?\s*)+$/i.test(rendered);
                html.push(isBadgesOnly ? `<div class="md-badges">${rendered}</div>` : `<p>${rendered}</p>`);
                paragraphLines = [];
            }
        };

        const flushList = () => {
            if (listType) {
                html.push(`</${listType}>`);
                listType = null;
            }
        };

        for (let i = 0; i < lines.length; i += 1) {
            const line = lines[i];

            if (line.trim().startsWith('```')) {
                flushParagraph();
                flushList();
                if (inCodeBlock) {
                    html.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
                    codeLines = [];
                    inCodeBlock = false;
                } else {
                    inCodeBlock = true;
                }
                continue;
            }

            if (inCodeBlock) {
                codeLines.push(line);
                continue;
            }

            const trimmed = line.trim();
            if (!trimmed) {
                flushParagraph();
                flushList();
                continue;
            }

            if (/^<[^>]+>$/.test(trimmed)) {
                continue;
            }

            // Tabella Markdown
            if (trimmed.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
                flushParagraph();
                flushList();
                const headers = parseTableRow(trimmed);
                i += 2;
                const rows = [];
                while (i < lines.length && lines[i].trim().startsWith('|')) {
                    rows.push(parseTableRow(lines[i]));
                    i += 1;
                }
                i -= 1;

                const ths = headers.map(h => `<th>${formatInlineMarkdown(h, branch)}</th>`).join('');
                const trs = rows
                    .map(row => `<tr>${row.map(cell => `<td>${formatInlineMarkdown(cell, branch)}</td>`).join('')}</tr>`)
                    .join('');
                html.push(
                    `<div class="md-table-wrapper"><table><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>`
                );
                continue;
            }

            if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
                flushParagraph();
                flushList();
                html.push('<hr>');
                continue;
            }

            const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
            if (headingMatch) {
                flushParagraph();
                flushList();
                const level = headingMatch[1].length;
                html.push(`<h${level}>${formatInlineMarkdown(headingMatch[2], branch)}</h${level}>`);
                continue;
            }

            const quoteMatch = trimmed.match(/^>\s?(.*)$/);
            if (quoteMatch) {
                flushParagraph();
                flushList();
                html.push(`<blockquote>${formatInlineMarkdown(quoteMatch[1], branch)}</blockquote>`);
                continue;
            }

            const ulMatch = trimmed.match(/^[-*+]\s+(.+)$/);
            if (ulMatch) {
                flushParagraph();
                if (listType !== 'ul') {
                    flushList();
                    listType = 'ul';
                    html.push('<ul>');
                }
                html.push(`<li>${formatInlineMarkdown(ulMatch[1], branch)}</li>`);
                continue;
            }

            const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
            if (olMatch) {
                flushParagraph();
                if (listType !== 'ol') {
                    flushList();
                    listType = 'ol';
                    html.push('<ol>');
                }
                html.push(`<li>${formatInlineMarkdown(olMatch[1], branch)}</li>`);
                continue;
            }

            flushList();
            paragraphLines.push(trimmed);
        }

        flushParagraph();
        flushList();
        if (inCodeBlock && codeLines.length > 0) {
            html.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
        }

        return html.join('\n');
    }

    function initMobileNav() {
        const menuToggle = document.getElementById('nav-menu-toggle');
        const mobileNav = document.getElementById('mobile-nav');
        if (!menuToggle || !mobileNav) return;

        menuToggle.addEventListener('click', () => {
            const isOpen = !mobileNav.hasAttribute('hidden');
            if (isOpen) {
                mobileNav.setAttribute('hidden', '');
                menuToggle.setAttribute('aria-expanded', 'false');
            } else {
                mobileNav.removeAttribute('hidden');
                menuToggle.setAttribute('aria-expanded', 'true');
            }
        });

        mobileNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                mobileNav.setAttribute('hidden', '');
                menuToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    async function loadProjectDetails() {
        initMobileNav();

        if (!repoName) {
            document.getElementById('repo-title').textContent = 'Progetto non trovato';
            showNoImages();
            return;
        }

        const featured = getFeaturedConfig(repoName);
        const backLink = document.getElementById('back-to-portfolio');
        if (backLink) {
            backLink.href = featured ? 'index.html#progetti-evidenza' : 'index.html#altri-progetti';
        }

        try {
            const { repo, rateLimited: repoRateLimited } = await gh.fetchRepoMetadata(repoName, githubUsername);
            if (!repo) {
                document.getElementById('repo-title').textContent = repoRateLimited
                    ? 'Limite API GitHub raggiunto'
                    : 'Progetto non trovato';
                showNoImages(
                    repoRateLimited
                        ? 'Limite richieste API GitHub raggiunto. Riprova tra qualche minuto.'
                        : 'Nessuna immagine trovata per questo progetto.'
                );
                return;
            }

            const displayTitle = featured ? featured.title : repo.name;
            document.title = `${repo.name} | Stefano Bellan`;
            document.getElementById('repo-title').textContent = displayTitle;

            const badgeEl = document.getElementById('repo-badge');
            if (badgeEl && featured && featured.badge) {
                badgeEl.textContent = featured.badge;
                badgeEl.style.display = 'inline-flex';
            }

            const description =
                (featured && featured.description) ||
                repo.description ||
                repo.readme_summary ||
                'Repository pubblico su GitHub. Consulta il README qui sotto per i dettagli tecnici.';
            document.getElementById('repo-desc').textContent = description;

            renderRepoMeta(repo);
            renderTechStack(featured);
            renderContributionSection(featured);
            renderActionLinks(repo);

            const branch = repo.default_branch;
            const [screenshotsRes, readmeText] = await Promise.all([
                branch ? gh.fetchRepoScreenshots(repo.name, branch, githubUsername) : Promise.resolve({ items: [], rateLimited: false }),
                branch ? gh.fetchRepoReadme(repo.name, branch, githubUsername) : Promise.resolve(null)
            ]);

            if (readmeText) {
                if (!featured && !repo.description) {
                    const summary = gh.extractReadmeSummary(readmeText);
                    if (summary) {
                        document.getElementById('repo-desc').textContent = summary;
                    }
                }
                const readmeCard = document.getElementById('readme-card');
                document.getElementById('readme-content').innerHTML = renderMarkdown(readmeText, branch);
                readmeCard.style.display = 'block';
            }

            const { items, rateLimited: treeRateLimited } = screenshotsRes;
            images = items;
            if (images.length > 0) {
                setupCarousel();
            } else if (treeRateLimited) {
                showNoImages('Limite richieste API GitHub raggiunto per gli screenshot. Consulta il README qui sotto o riprova tra qualche minuto.');
            } else {
                showNoImages('Nessuno screenshot disponibile nella galleria di questo repository. Consulta il README o il codice su GitHub per i dettagli.');
            }
        } catch (error) {
            console.error('Errore caricamento progetto:', error);
            showNoImages();
        }
    }

    function renderThumbnails() {
        const thumbsContainer = document.getElementById('carousel-thumbs');
        thumbsContainer.innerHTML = '';
        if (images.length <= 1) return;

        images.forEach((item, index) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'thumb-btn';
            btn.setAttribute('aria-label', `Mostra immagine ${index + 1}: ${item.label}`);
            btn.title = item.label;

            const img = document.createElement('img');
            img.src = item.url;
            img.alt = item.label;
            img.loading = 'lazy';

            btn.appendChild(img);
            btn.addEventListener('click', () => {
                currentImageIndex = index;
                updateCarousel();
            });
            thumbsContainer.appendChild(btn);
        });
    }

    function openLightbox() {
        if (images.length === 0) return;
        const lightbox = document.getElementById('lightbox');
        const lightboxImg = document.getElementById('lightbox-img');
        lightboxImg.src = images[currentImageIndex].url;
        lightboxImg.alt = images[currentImageIndex].label;
        lightbox.classList.remove('carousel-hidden');
    }

    function closeLightbox() {
        document.getElementById('lightbox').classList.add('carousel-hidden');
    }

    function setupCarousel() {
        document.getElementById('no-images-card').style.display = 'none';
        document.getElementById('carousel-container').classList.remove('carousel-hidden');

        const prevBtn = document.getElementById('prev-btn');
        const nextBtn = document.getElementById('next-btn');
        const hasMultiple = images.length > 1;
        prevBtn.style.display = hasMultiple ? '' : 'none';
        nextBtn.style.display = hasMultiple ? '' : 'none';

        renderThumbnails();
        updateCarousel();

        const goPrev = () => {
            currentImageIndex = (currentImageIndex - 1 + images.length) % images.length;
            updateCarousel();
        };
        const goNext = () => {
            currentImageIndex = (currentImageIndex + 1) % images.length;
            updateCarousel();
        };

        prevBtn.addEventListener('click', goPrev);
        nextBtn.addEventListener('click', goNext);

        document.getElementById('zoom-btn').addEventListener('click', openLightbox);
        document.getElementById('carousel-img').addEventListener('click', openLightbox);
        document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
        document.getElementById('lightbox').addEventListener('click', e => {
            if (e.target.id === 'lightbox') {
                closeLightbox();
            }
        });

        document.addEventListener('keydown', e => {
            if (e.key === 'Escape') {
                closeLightbox();
            } else if (hasMultiple && e.key === 'ArrowLeft') {
                goPrev();
            } else if (hasMultiple && e.key === 'ArrowRight') {
                goNext();
            }
        });
    }

    function updateCarousel() {
        const current = images[currentImageIndex];
        const imgElement = document.getElementById('carousel-img');
        imgElement.src = current.url;
        imgElement.alt = current.label;

        document.getElementById('gallery-caption').textContent = current.label;
        document.getElementById('image-counter').textContent = `Immagine ${currentImageIndex + 1} di ${images.length}`;

        const lightbox = document.getElementById('lightbox');
        if (!lightbox.classList.contains('carousel-hidden')) {
            const lightboxImg = document.getElementById('lightbox-img');
            lightboxImg.src = current.url;
            lightboxImg.alt = current.label;
        }

        const thumbButtons = document.querySelectorAll('#carousel-thumbs .thumb-btn');
        thumbButtons.forEach((btn, idx) => {
            const isActive = idx === currentImageIndex;
            btn.classList.toggle('active', isActive);
            if (isActive) {
                btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', loadProjectDetails);
    } else {
        loadProjectDetails();
    }
})();
