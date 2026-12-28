(function (global) {
    const config = global.PROJECTS_CONFIG || {};
    const DEFAULT_USERNAME = config.githubUsername || 'Stebs04';
    const CACHE_TTL_MS = 5 * 60 * 1000;
    const SCREENSHOT_DIR_REGEX = /(?:^|\/)(?:sc[h]?reenshots?|portfolio-images)\//i;
    const IMAGE_EXT_REGEX = /\.(?:jpg|jpeg|png|gif|webp)$/i;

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

    function buildRawUrl(repoName, branch, path, username = DEFAULT_USERNAME) {
        const encodedPath = path.split('/').map(encodeURIComponent).join('/');
        return `https://raw.githubusercontent.com/${encodeURIComponent(username)}/${encodeURIComponent(repoName)}/${encodeURIComponent(branch)}/${encodedPath}`;
    }

    function formatImageLabel(path) {
        const clean = path
            .replace(/^.*?(?:sc[h]?reenshots?|portfolio-images)\//i, '')
            .replace(/\.[^.]+$/, '')
            .replace(/[_-]+/g, ' ')
            .replace(/\//g, ' · ');
        return clean || 'Screenshot';
    }

    function mapPathsToItems(repoName, branch, paths, username = DEFAULT_USERNAME) {
        return paths.map(path => ({
            url: buildRawUrl(repoName, branch, path, username),
            label: formatImageLabel(path)
        }));
    }

    function extractReadmeSummary(md) {
        if (!md) return '';
        const lines = md.replace(/\r\n/g, '\n').split('\n');
        let inCodeBlock = false;
        const collected = [];

        for (const line of lines) {
            const t = line.trim();
            if (t.startsWith('```')) {
                inCodeBlock = !inCodeBlock;
                continue;
            }
            if (inCodeBlock || !t) {
                if (collected.length > 0 && !t) break;
                continue;
            }
            if (/^(#|!\[|<|```|>|[-*_]{3,}|\|)/i.test(t)) {
                if (collected.length > 0) break;
                continue;
            }
            if (/^\*\*(?:Team|Autore|Sviluppatore|Matricola|Anno|Linguaggio)/i.test(t)) {
                continue;
            }
            const clean = t
                .replace(/!\[[^\]]*\]\([^)]+\)/g, '')
                .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
                .replace(/[*_`]/g, '')
                .trim();
            if (clean.length >= 20) {
                collected.push(clean);
                if (collected.join(' ').length >= 170) break;
            }
        }

        const joined = collected.join(' ').trim();
        if (!joined) return '';
        return joined.length > 210 ? `${joined.slice(0, 207)}...` : joined;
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

    async function fetchAllRepos(username = DEFAULT_USERNAME) {
        const cacheKey = `gh_repos_v4_${username}`;
        const cached = readCache(cacheKey);
        if (Array.isArray(cached) && cached.length > 0) {
            return { repos: cached, source: 'cache' };
        }

        const perPage = 100;
        const maxPages = 10;
        const allRepos = [];
        let page = 1;
        let rateLimited = false;

        try {
            while (page <= maxPages) {
                const url = `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=${perPage}&page=${page}`;
                const response = await fetch(url);

                if (response.status === 403 || response.status === 429) {
                    rateLimited = true;
                    break;
                }

                if (!response.ok) {
                    break;
                }

                const pageRepos = await response.json();
                if (!Array.isArray(pageRepos) || pageRepos.length === 0) {
                    break;
                }

                allRepos.push(...pageRepos);

                if (pageRepos.length < perPage) {
                    writeCache(cacheKey, allRepos);
                    return { repos: allRepos, source: 'api' };
                }

                page += 1;
            }

            if (allRepos.length > 0 && !rateLimited) {
                writeCache(cacheKey, allRepos);
                return { repos: allRepos, source: 'api' };
            }
        } catch {
            // Fallback gestito sotto
        }

        const fallback = await fetchFallbackData();
        const fallbackRepos = Array.isArray(fallback?.repos) ? fallback.repos : [];
        return {
            repos: fallbackRepos,
            source: fallbackRepos.length > 0 ? 'fallback' : 'error',
            rateLimited
        };
    }

    async function fetchRepoMetadata(repoName, username = DEFAULT_USERNAME) {
        const cachedRepos = readCache(`gh_repos_v4_${username}`);
        if (Array.isArray(cachedRepos)) {
            const match = cachedRepos.find(r => r.name.toLowerCase() === repoName.toLowerCase());
            if (match) return { repo: match, rateLimited: false };
        }

        const singleKey = `gh_repo_v4_${username}_${repoName}`;
        const cachedSingle = readCache(singleKey);
        if (cachedSingle) {
            return { repo: cachedSingle, rateLimited: false };
        }

        try {
            const repoRes = await fetch(`https://api.github.com/repos/${encodeURIComponent(username)}/${encodeURIComponent(repoName)}`);
            if (repoRes.ok) {
                const repo = await repoRes.json();
                writeCache(singleKey, repo);
                return { repo, rateLimited: false };
            }

            const isRateLimit = repoRes.status === 403 || repoRes.status === 429;
            const fallback = await fetchFallbackData();
            const match = fallback?.repos?.find(r => r.name.toLowerCase() === repoName.toLowerCase()) || null;
            return { repo: match, rateLimited: isRateLimit && !match };
        } catch {
            const fallback = await fetchFallbackData();
            const match = fallback?.repos?.find(r => r.name.toLowerCase() === repoName.toLowerCase()) || null;
            return { repo: match, rateLimited: !match };
        }
    }

    async function fetchRepoReadme(repoName, branch, username = DEFAULT_USERNAME) {
        const cacheKey = `gh_readme_v4_${username}_${repoName}_${branch}`;
        const cached = readCache(cacheKey);
        if (cached !== null) {
            return cached || null;
        }

        try {
            const res = await fetch(buildRawUrl(repoName, branch, 'README.md', username));
            if (!res.ok) {
                writeCache(cacheKey, '');
                return null;
            }
            const text = await res.text();
            writeCache(cacheKey, text);
            return text;
        } catch {
            return null;
        }
    }

    async function fetchRepoSummaryFromReadme(repoName, branch, username = DEFAULT_USERNAME) {
        const summaryKey = `gh_readme_summary_v4_${username}_${repoName}_${branch}`;
        const cached = readCache(summaryKey);
        if (cached !== null) {
            return cached;
        }

        const readme = await fetchRepoReadme(repoName, branch, username);
        const summary = extractReadmeSummary(readme);
        writeCache(summaryKey, summary);
        return summary;
    }

    async function fetchRepoScreenshots(repoName, branch, username = DEFAULT_USERNAME) {
        const cacheKey = `gh_screenshots_v4_${username}_${repoName}_${branch}`;
        const cached = readCache(cacheKey);
        if (Array.isArray(cached)) {
            return { items: cached, rateLimited: false };
        }

        try {
            const treeUrl = `https://api.github.com/repos/${encodeURIComponent(username)}/${encodeURIComponent(repoName)}/git/trees/${encodeURIComponent(branch)}?recursive=1`;
            const treeRes = await fetch(treeUrl);

            if (treeRes.ok) {
                const treeData = await treeRes.json();
                const paths = (Array.isArray(treeData.tree) ? treeData.tree : [])
                    .filter(item =>
                        item.type === 'blob' &&
                        SCREENSHOT_DIR_REGEX.test(item.path) &&
                        IMAGE_EXT_REGEX.test(item.path)
                    )
                    .map(item => item.path)
                    .sort((a, b) => a.localeCompare(b));

                const items = mapPathsToItems(repoName, branch, paths, username);
                writeCache(cacheKey, items);
                return { items, rateLimited: false };
            }

            const isRateLimit = treeRes.status === 403 || treeRes.status === 429;
            if (isRateLimit) {
                const fallback = await fetchFallbackData();
                if (fallback?.screenshots && Object.prototype.hasOwnProperty.call(fallback.screenshots, repoName)) {
                    return {
                        items: mapPathsToItems(repoName, branch, fallback.screenshots[repoName], username),
                        rateLimited: false
                    };
                }
                const isKnownRepo = fallback?.repos?.some(r => r.name.toLowerCase() === repoName.toLowerCase());
                return { items: [], rateLimited: !isKnownRepo };
            }

            return { items: [], rateLimited: false };
        } catch {
            const fallback = await fetchFallbackData();
            if (fallback?.screenshots && Object.prototype.hasOwnProperty.call(fallback.screenshots, repoName)) {
                return {
                    items: mapPathsToItems(repoName, branch, fallback.screenshots[repoName], username),
                    rateLimited: false
                };
            }
            return { items: [], rateLimited: true };
        }
    }

    global.GitHubService = {
        buildRawUrl,
        extractReadmeSummary,
        fetchFallbackData,
        fetchAllRepos,
        fetchRepoMetadata,
        fetchRepoReadme,
        fetchRepoSummaryFromReadme,
        fetchRepoScreenshots
    };
})(window);
