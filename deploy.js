/* ═══════════════════════════════════════════════════════════
   EASE IT – DEPLOY SYSTEM
   Real deployment via Netlify API
   ═══════════════════════════════════════════════════════════ */

const Deploy = (() => {

    /* ── Netlify API Deploy ── */
    async function deployToNetlify(token, files, siteName) {
        if (!token) throw new Error('Netlify API token is required');

        // Create a zip-like payload using Netlify's file digest API
        // Step 1: Create site or use existing
        const headers = {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        };

        // Build file digest
        const fileDigests = {};
        const fileContents = {};

        for (const [name, content] of Object.entries(files)) {
            // SHA1 hash using SubtleCrypto
            const encoder = new TextEncoder();
            const data = encoder.encode(content);
            const hashBuffer = await crypto.subtle.digest('SHA-1', data);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            const sha1 = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
            fileDigests[`/${name}`] = sha1;
            fileContents[sha1] = content;
        }

        // Create new deploy
        let deployUrl = 'https://api.netlify.com/api/v1/sites';
        let siteId = null;

        // Try to create site with custom name
        if (siteName) {
            try {
                const createResp = await fetch(deployUrl, {
                    method: 'POST',
                    headers,
                    body: JSON.stringify({ name: siteName })
                });
                if (createResp.ok) {
                    const site = await createResp.json();
                    siteId = site.id;
                }
            } catch (e) { /* ignore, will work without custom name */ }
        }

        // Deploy files
        const deployEndpoint = siteId
            ? `https://api.netlify.com/api/v1/sites/${siteId}/deploys`
            : 'https://api.netlify.com/api/v1/sites';

        const deployBody = siteId
            ? { files: fileDigests }
            : { name: siteName || undefined, files: fileDigests };

        const resp = await fetch(siteId ? deployEndpoint : deployUrl, {
            method: 'POST',
            headers,
            body: JSON.stringify(deployBody)
        });

        if (!resp.ok) {
            const err = await resp.json().catch(() => ({}));
            throw new Error(err.message || `Netlify API error: ${resp.status}`);
        }

        const deploy = await resp.json();
        const requiredFiles = deploy.required || [];

        // Upload required files
        // Netlify requires uploading by file path, not SHA
        // Build a reverse map: sha -> [paths]
        const shaToPath = {};
        for (const [path, sha] of Object.entries(fileDigests)) {
            if (!shaToPath[sha]) shaToPath[sha] = [];
            shaToPath[sha].push(path);
        }

        for (const sha of requiredFiles) {
            const paths = shaToPath[sha] || [];
            for (const filePath of paths) {
                const content = fileContents[sha];
                if (content) {
                    const uploadResp = await fetch(`https://api.netlify.com/api/v1/deploys/${deploy.id}/files${filePath}`, {
                        method: 'PUT',
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/octet-stream'
                        },
                        body: content
                    });
                    if (!uploadResp.ok) {
                        console.warn(`Failed to upload ${filePath}: ${uploadResp.status}`);
                    }
                }
            }
        }

        // Return site URL
        const siteUrl = deploy.ssl_url || deploy.url || `https://${deploy.subdomain || deploy.name}.netlify.app`;
        return siteUrl;
    }

    /* ── Local Server Deploy (sends to Express server if running) ── */
    async function deployLocal(files) {
        try {
            const resp = await fetch('http://localhost:3456/deploy', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ files })
            });
            if (!resp.ok) throw new Error('Local server error');
            const data = await resp.json();
            return data.url || 'http://localhost:3456';
        } catch (e) {
            throw new Error('Local server is not running. Start it with: node server.js');
        }
    }

    /* ── Generate files object ── */
    function generateFiles(canvasEl, theme, projectName) {
        return {
            'index.html': Export.generateHTML(canvasEl, theme, projectName),
            'style.css': Export.generateCSS(theme),
            'script.js': Export.generateJS(canvasEl)
        };
    }

    return { deployToNetlify, deployLocal, generateFiles };
})();
