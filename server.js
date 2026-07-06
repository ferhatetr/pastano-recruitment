const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = 8700;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(express.static(path.join(__dirname, 'public')));

['data', 'public/uploads'].forEach(d => {
  const p = path.join(__dirname, d);
  if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, 'public/uploads')),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

const CONFIG_PATH = path.join(__dirname, 'data/config.json');
const APPS_PATH = path.join(__dirname, 'data/applications.json');

function readJSON(p) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; }
}
function writeJSON(p, data) {
  fs.writeFileSync(p, JSON.stringify(data, null, 2), 'utf8');
}

if (!fs.existsSync(APPS_PATH)) writeJSON(APPS_PATH, []);

app.get('/api/config', (req, res) => {
  const config = readJSON(CONFIG_PATH);
  if (!config) return res.status(500).json({ error: 'Config not found' });
  res.json(config);
});

app.put('/api/config', (req, res) => {
  const config = readJSON(CONFIG_PATH);
  if (!config) return res.status(500).json({ error: 'Config not found' });
  const updated = { ...config, ...req.body };
  if (req.body.brand) updated.brand = { ...config.brand, ...req.body.brand };
  if (req.body.jobPositions) updated.jobPositions = req.body.jobPositions;
  if (req.body.educationLevels) updated.educationLevels = req.body.educationLevels;
  if (req.body.bloodTypes) updated.bloodTypes = req.body.bloodTypes;
  if (req.body.benefits) updated.benefits = req.body.benefits;
  writeJSON(CONFIG_PATH, updated);
  res.json({ success: true, config: updated });
});

app.post('/api/upload/brand', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file' });
  const type = req.body.type || 'logo';
  const dest = type === 'logo' ? 'assets/logo.jpg' : 'assets/pattern.jpg';
  const destPath = path.join(__dirname, dest);
  fs.copyFileSync(req.file.path, destPath);
  res.json({ success: true, path: '/' + dest });
});

app.post('/api/apply', upload.fields([
  { name: 'resume', maxCount: 1 },
  { name: 'photo', maxCount: 1 }
]), (req, res) => {
  try {
    const data = JSON.parse(req.body.data || '{}');
    const apps = readJSON(APPS_PATH) || [];
    const entry = {
      id: Date.now().toString(36) + Math.random().toString(36).substr(2, 4),
      ...data,
      submittedAt: new Date().toISOString(),
      resumeFile: req.files?.resume?.[0] ? '/uploads/' + req.files.resume[0].filename : null,
      photoFile: req.files?.photo?.[0] ? '/uploads/' + req.files.photo[0].filename : null
    };
    apps.push(entry);
    writeJSON(APPS_PATH, apps);
    res.json({ success: true, id: entry.id });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/applications', (req, res) => {
  const apps = readJSON(APPS_PATH) || [];
  res.json(apps);
});

app.get('/api/applications/:id', (req, res) => {
  const apps = readJSON(APPS_PATH) || [];
  const app = apps.find(a => a.id === req.params.id);
  if (!app) return res.status(404).json({ error: 'Not found' });
  res.json(app);
});

app.delete('/api/applications/:id', (req, res) => {
  let apps = readJSON(APPS_PATH) || [];
  apps = apps.filter(a => a.id !== req.params.id);
  writeJSON(APPS_PATH, apps);
  res.json({ success: true });
});

app.get('/api/export/csv', (req, res) => {
  const apps = readJSON(APPS_PATH) || [];
  if (!apps.length) return res.status(404).send('No applications');
  const headers = Object.keys(apps[0]).filter(k => k !== 'resumeFile' && k !== 'photoFile');
  let csv = headers.join(',') + '\n';
  apps.forEach(a => {
    const row = headers.map(h => {
      let val = a[h] || '';
      if (typeof val === 'object') val = JSON.stringify(val);
      return '"' + String(val).replace(/"/g, '""') + '"';
    });
    csv += row.join(',') + '\n';
  });
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename=pastano-applications.csv');
  res.send('\uFEFF' + csv);
});

app.get('/assets/:file', (req, res) => {
  res.sendFile(path.join(__dirname, 'assets', req.params.file));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log('Pastano Recruitment server running on http://0.0.0.0:' + PORT);
});
