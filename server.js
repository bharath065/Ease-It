/* ═══════════════════════════════════════════════════════════
   EASE IT – EXPRESS LOCAL DEPLOY SERVER
   Serves exported websites locally
   ═══════════════════════════════════════════════════════════ */

const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = 3456;
const DEPLOY_DIR = path.join(__dirname, '_deployed');

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Serve the builder UI (static files from project root)
app.use(express.static(__dirname));

// Serve deployed site
app.use('/site', express.static(DEPLOY_DIR));

// Deploy endpoint
app.post('/deploy', (req, res) => {
    try {
        const { files } = req.body;
        if (!files) return res.status(400).json({ error: 'No files provided' });

        // Ensure deploy directory exists
        if (!fs.existsSync(DEPLOY_DIR)) {
            fs.mkdirSync(DEPLOY_DIR, { recursive: true });
        }

        // Write files
        for (const [name, content] of Object.entries(files)) {
            const filePath = path.join(DEPLOY_DIR, name);
            fs.writeFileSync(filePath, content, 'utf-8');
        }

        const url = `http://localhost:${PORT}/site/index.html`;
        console.log(`✅ Site deployed at: ${url}`);
        res.json({ url, success: true });
    } catch (err) {
        console.error('Deploy error:', err);
        res.status(500).json({ error: err.message });
    }
});

// Status
app.get('/status', (req, res) => {
    res.json({ status: 'running', port: PORT });
});

app.listen(PORT, () => {
    console.log(`\n🚀 Ease It deploy server running at http://localhost:${PORT}`);
    console.log(`📁 Deployed sites served from ${DEPLOY_DIR}\n`);
});
