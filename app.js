(function () {
    const profile = window.PORTFOLIO_PROFILE;
    const config = window.PROJECTS_CONFIG || {};
    const gh = window.GitHubService;

    const githubUsername = config.githubUsername || 'Stebs04';
    const hiddenReposSet = new Set((config.hiddenRepos || []).map(name => name.toLowerCase()));
    const featuredOrder = config.featuredOrder || [];
    const featuredSet = new Set(featuredOrder.map(name => name.toLowerCase()));
    const featuredMap = config.featuredProjects || {};

    function createEl(tag, className, text) {
        const el = document.createElement(tag);
        if (className) el.className = className;
        if (text !== undefined) el.textContent = text;
        return el;
    }

    function createSvgIcon(pathMarkup) {
        const wrapper = createEl('span', 'inline-icon');
        wrapper.setAttribute('aria-hidden', 'true');
        wrapper.innerHTML = pathMarkup;
        return wrapper;
    }

    function renderHero() {
        if (!profile || !profile.hero) return;
        const { hero } = profile;

        const nameEl = document.getElementById('hero-name');
        const roleEl = document.getElementById('hero-role');
        const summaryEl = document.getElementById('hero-summary');
        const cvItBtn = document.getElementById('cv-it-btn');
        const cvEnBtn = document.getElementById('cv-en-btn');

        if (nameEl) nameEl.textContent = hero.name;
        if (roleEl) roleEl.textContent = hero.role;
        if (summaryEl) summaryEl.textContent = hero.summary;
        if (cvItBtn && hero.cvIt) {
            cvItBtn.href = hero.cvIt.href;
            cvItBtn.setAttribute('download', hero.cvIt.filename);
        }
        if (cvEnBtn && hero.cvEn) {
            cvEnBtn.href = hero.cvEn.href;
            cvEnBtn.setAttribute('download', hero.cvEn.filename);
        }
    }

    function renderExperience() {
        const container = document.getElementById('experience-container');
        if (!container || !profile || !Array.isArray(profile.experiences)) return;
        container.innerHTML = '';

        profile.experiences.forEach(exp => {
            const item = createEl('article', 'timeline-item');

            const marker = createEl('div', 'timeline-marker');
            marker.setAttribute('aria-hidden', 'true');

            const card = createEl('div', 'experience-card');

            const header = createEl('div', 'exp-header');
            const titleGroup = createEl('div', 'exp-title-group');
            const company = createEl('h3', 'exp-company', exp.company);
            const role = createEl('p', 'exp-role', exp.role);
            titleGroup.append(company, role);

            const metaGroup = createEl('div', 'exp-meta');
            metaGroup.appendChild(createEl('span', 'exp-period', exp.period));
            if (exp.location) {
                metaGroup.appendChild(createEl('span', 'exp-location', exp.location));
            }
            header.append(titleGroup, metaGroup);

            const techList = createEl('div', 'tech-tags');
            (exp.technologies || []).forEach(tech => {
                techList.appendChild(createEl('span', 'tech-tag', tech));
            });

            const list = createEl('ul', 'exp-highlights');
            (exp.highlights || []).forEach(text => {
                list.appendChild(createEl('li', '', text));
            });

            card.append(header, techList, list);

            if (Array.isArray(exp.metrics) && exp.metrics.length > 0) {
                const metricsRow = createEl('div', 'exp-metrics');
                exp.metrics.forEach(m => {
                    const metricBox = createEl('div', 'metric-box');
                    const value = createEl('span', 'metric-value', m.value);
                    const textWrap = createEl('div', 'metric-text');
                    textWrap.appendChild(createEl('strong', 'metric-label', m.label));
                    if (m.detail) {
                        textWrap.appendChild(createEl('span', 'metric-detail', m.detail));
                    }
                    metricBox.append(value, textWrap);
                    metricsRow.appendChild(metricBox);
                });
                card.appendChild(metricsRow);
            }

            item.append(marker, card);
            container.appendChild(item);
        });
    }

    function renderFeaturedProjects(reposMap = {}) {
        const container = document.getElementById('featured-projects-container');
        if (!container) return;
        container.innerHTML = '';

        featuredOrder.forEach(key => {
            const proj = featuredMap[key];
            if (!proj) return;

            const ghRepo = reposMap[proj.repoName.toLowerCase()] || null;
            const card = createEl('article', 'featured-card');

            if (proj.previewImage) {
                const previewWrap = createEl(
                    'a',
                    proj.previewIsLogo ? 'featured-preview featured-preview-logo' : 'featured-preview'
                );
                previewWrap.href = `project.html?repo=${encodeURIComponent(proj.repoName)}`;
                previewWrap.setAttribute('aria-label', `Apri dettagli di ${proj.repoName}`);

                const img = document.createElement('img');
                const branch = (ghRepo && ghRepo.default_branch) || proj.previewBranch || 'main';
                img.src = gh.buildRawUrl(proj.repoName, branch, proj.previewImage, githubUsername);
                img.alt = proj.previewAlt || proj.title;
                img.loading = 'lazy';
                img.addEventListener('error', () => {
                    previewWrap.style.display = 'none';
                });

                previewWrap.appendChild(img);
                card.appendChild(previewWrap);
            }

            const body = createEl('div', 'featured-body');

            const topMeta = createEl('div', 'featured-top-meta');
            if (proj.badge) {
                topMeta.appendChild(createEl('span', 'featured-badge', proj.badge));
            }
            if (ghRepo && typeof ghRepo.stargazers_count === 'number' && ghRepo.stargazers_count > 0) {
                topMeta.appendChild(createEl('span', 'meta-pill meta-pill-muted', `★ ${ghRepo.stargazers_count}`));
            }
            body.appendChild(topMeta);

            const title = createEl('h3', 'featured-title', proj.title);
            const desc = createEl('p', 'featured-desc', proj.description);
            body.append(title, desc);

            const techList = createEl('div', 'tech-tags');
            (proj.technologies || []).forEach(tech => {
                techList.appendChild(createEl('span', 'tech-tag', tech));
            });
            body.appendChild(techList);

            if (Array.isArray(proj.contributions) && proj.contributions.length > 0) {
                const contribBox = createEl('div', 'featured-contrib');
                contribBox.appendChild(
                    createEl('h4', 'featured-contrib-title', proj.contributionTitle || 'Contributo personale')
                );
                const ul = createEl('ul', 'featured-contrib-list');
                proj.contributions.forEach(item => {
                    ul.appendChild(createEl('li', '', item));
                });
                contribBox.appendChild(ul);
                body.appendChild(contribBox);
            }

            const footer = createEl('div', 'featured-actions');
            const detailsBtn = createEl('a', 'btn btn-primary btn-sm', 'Dettagli progetto');
            detailsBtn.href = `project.html?repo=${encodeURIComponent(proj.repoName)}`;

            const repoUrl =
                (ghRepo && ghRepo.html_url) ||
                `https://github.com/${encodeURIComponent(githubUsername)}/${encodeURIComponent(proj.repoName)}`;
            const githubLink = createEl('a', 'btn btn-secondary btn-sm');
            githubLink.href = repoUrl;
            githubLink.target = '_blank';
            githubLink.rel = 'noopener noreferrer';
            githubLink.appendChild(
                createSvgIcon(
                    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>'
                )
            );
            githubLink.appendChild(document.createTextNode('GitHub'));

            footer.append(detailsBtn, githubLink);
            body.appendChild(footer);
            card.appendChild(body);
            container.appendChild(card);
        });
    }

    function createRepoIcon() {
        const wrapper = createEl('span', 'card-icon');
        wrapper.setAttribute('aria-hidden', 'true');
        wrapper.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="16 18 22 12 16 6"></polyline>
                <polyline points="8 6 2 12 8 18"></polyline>
            </svg>
        `;
        return wrapper;
    }

    function renderSecondaryProjects(container, repos) {
        container.innerHTML = '';

        const secondaryRepos = repos.filter(repo => {
            const nameLower = (repo.name || '').toLowerCase();
            return !repo.fork && !hiddenReposSet.has(nameLower) && !featuredSet.has(nameLower);
        });

        const countEl = document.getElementById('projects-count');
        if (countEl) {
            countEl.textContent = `${secondaryRepos.length} repository`;
        }

        if (secondaryRepos.length === 0) {
            container.innerHTML = '<p class="loading-msg">Nessun altro repository pubblico disponibile.</p>';
            return;
        }

        const missingDescriptions = [];

        secondaryRepos.forEach(repo => {
            const card = createEl('article', 'project-card');

            const cardTop = createEl('div', 'card-top');
            const title = createEl('h3', '', repo.name);
            cardTop.append(title, createRepoIcon());

            const initialDesc =
                repo.description ||
                repo.readme_summary ||
                'Repository pubblico su GitHub. Apri i dettagli per consultare struttura e documentazione.';
            const desc = createEl('p', 'project-card-desc', initialDesc);

            if (!repo.description) {
                missingDescriptions.push({ repo, descEl: desc });
            }

            const tags = createEl('div', 'tags');
            tags.appendChild(createEl('span', 'tech-tag', repo.language || 'Repository'));

            if (typeof repo.stargazers_count === 'number' && repo.stargazers_count > 0) {
                tags.appendChild(createEl('span', 'meta-pill meta-pill-muted', `★ ${repo.stargazers_count}`));
            }

            const links = createEl('div', 'links');

            const detailsLink = createEl('a', 'btn-dettagli');
            detailsLink.href = `project.html?repo=${encodeURIComponent(repo.name)}`;
            detailsLink.innerHTML = 'Dettagli &rarr;';

            const repoUrl =
                repo.html_url ||
                `https://github.com/${encodeURIComponent(githubUsername)}/${encodeURIComponent(repo.name)}`;
            const extLink = createEl('a', 'repo-ext-link', 'GitHub');
            extLink.href = repoUrl;
            extLink.target = '_blank';
            extLink.rel = 'noopener noreferrer';

            links.append(detailsLink, extLink);
            card.append(cardTop, desc, tags, links);
            container.appendChild(card);
        });

        // Arricchisce le card senza description leggendo il README quando disponibile
        missingDescriptions.forEach(async ({ repo, descEl }) => {
            const branch = repo.default_branch || 'main';
            const summary = await gh.fetchRepoSummaryFromReadme(repo.name, branch, githubUsername);
            if (summary) {
                descEl.textContent = summary;
            }
        });
    }

    function renderSkills() {
        const container = document.getElementById('skills-container');
        if (!container || !profile || !Array.isArray(profile.skillCategories)) return;
        container.innerHTML = '';

        profile.skillCategories.forEach(cat => {
            const card = createEl('article', 'skill-card');
            card.appendChild(createEl('h3', 'skill-card-title', cat.title));

            const tags = createEl('div', 'tech-tags');
            cat.items.forEach(item => {
                tags.appendChild(createEl('span', 'tech-tag', item));
            });

            card.appendChild(tags);
            container.appendChild(card);
        });
    }

    function renderEducation() {
        const container = document.getElementById('education-container');
        if (!container || !profile || !profile.education) return;
        const items = Array.isArray(profile.education) ? profile.education : [profile.education];
        container.innerHTML = '';

        items.forEach(edu => {
            const card = createEl('article', 'education-card');

            const mainCol = createEl('div', 'education-main');
            if (edu.academicYear) {
                mainCol.appendChild(createEl('span', 'education-year-pill', `A.A. ${edu.academicYear}`));
            }
            mainCol.appendChild(createEl('h3', 'education-degree', edu.degree));
            mainCol.appendChild(createEl('p', 'education-institution', edu.institution));

            if (edu.thesis) {
                const thesis = createEl('p', 'education-thesis');
                thesis.innerHTML = `<strong>Tesi:</strong> &ldquo;${edu.thesis}&rdquo;`;
                mainCol.appendChild(thesis);
            }

            const statsCol = createEl('div', 'education-stats');

            const dateBox = createEl('div', 'edu-stat-item');
            dateBox.appendChild(createEl('span', 'edu-stat-label', edu.dateLabel || 'Data conseguimento'));
            dateBox.appendChild(createEl('strong', 'edu-stat-value', edu.graduationDate));

            const gradeBox = createEl('div', 'edu-stat-item');
            gradeBox.appendChild(createEl('span', 'edu-stat-label', 'Voto finale'));
            gradeBox.appendChild(createEl('strong', 'edu-stat-value edu-grade', edu.finalGrade));

            statsCol.append(dateBox, gradeBox);
            card.append(mainCol, statsCol);
            container.appendChild(card);
        });
    }

    function renderContacts() {
        const container = document.getElementById('contacts-container');
        if (!container || !profile || !profile.contacts) return;
        const c = profile.contacts;
        container.innerHTML = '';

        const card = createEl('div', 'contacts-card');

        const intro = createEl('div', 'contacts-intro');
        intro.appendChild(createEl('h3', '', 'Disponibile per opportunità Junior Full Stack e Backend'));
        intro.appendChild(
            createEl(
                'p',
                '',
                'Per colloqui tecnici, posizioni junior o informazioni sui progetti, puoi contattarmi direttamente via email o tramite LinkedIn e GitHub.'
            )
        );

        const grid = createEl('div', 'contacts-links-grid');

        const emailCard = createEl('a', 'contact-item');
        emailCard.href = `mailto:${c.email}`;
        emailCard.appendChild(createEl('span', 'contact-item-label', 'Email'));
        emailCard.appendChild(createEl('strong', 'contact-item-value', c.email));

        const linkedinCard = createEl('a', 'contact-item');
        linkedinCard.href = c.linkedin;
        linkedinCard.target = '_blank';
        linkedinCard.rel = 'noopener noreferrer';
        linkedinCard.appendChild(createEl('span', 'contact-item-label', 'LinkedIn'));
        linkedinCard.appendChild(createEl('strong', 'contact-item-value', 'linkedin.com/in/stefano-bellan-3aa208272'));

        const githubCard = createEl('a', 'contact-item');
        githubCard.href = c.github;
        githubCard.target = '_blank';
        githubCard.rel = 'noopener noreferrer';
        githubCard.appendChild(createEl('span', 'contact-item-label', 'GitHub'));
        githubCard.appendChild(createEl('strong', 'contact-item-value', 'github.com/Stebs04'));

        grid.append(emailCard, linkedinCard, githubCard);
        card.append(intro, grid);
        container.appendChild(card);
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

    async function initPortfolio() {
        initMobileNav();
        renderHero();
        renderExperience();
        renderFeaturedProjects();
        renderSkills();
        renderEducation();
        renderContacts();

        const projectsContainer = document.getElementById('projects-container');
        if (!projectsContainer || !gh) return;

        const { repos } = await gh.fetchAllRepos(githubUsername);
        if (!repos || repos.length === 0) {
            projectsContainer.innerHTML = '<p class="loading-msg">Impossibile caricare i repository GitHub in questo momento.</p>';
            return;
        }

        const reposMap = {};
        repos.forEach(r => {
            if (r && r.name) {
                reposMap[r.name.toLowerCase()] = r;
            }
        });

        renderFeaturedProjects(reposMap);
        renderSecondaryProjects(projectsContainer, repos);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initPortfolio);
    } else {
        initPortfolio();
    }
})();
