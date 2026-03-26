const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3456;
const DEPLOY_DIR = path.join(__dirname, '_deployed');

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.use(express.static(__dirname));

app.use('/site', express.static(DEPLOY_DIR));

app.post('/deploy', (req, res) => {
    try {
        const { files } = req.body;
        if (!files) return res.status(400).json({ error: 'No files provided' });

        if (!fs.existsSync(DEPLOY_DIR)) {
            fs.mkdirSync(DEPLOY_DIR, { recursive: true });
        }

        for (const [name, content] of Object.entries(files)) {
            const filePath = path.join(DEPLOY_DIR, name);
            fs.writeFileSync(filePath, content, 'utf-8');
        }

        const baseUrl = `${req.protocol}://${req.get('host')}`;
        const url = `${baseUrl}/site/index.html`;
        console.log(`Site deployed at: ${url}`);
        res.json({ url, success: true });
    } catch (err) {
        console.error('Deploy error:', err);
        res.status(500).json({ error: err.message });
    }
});

app.get('/status', (req, res) => {
    res.json({ status: 'running', port: PORT });
});

app.listen(PORT, () => {
    console.log(`EaseIt server running on port ${PORT}`);
});
