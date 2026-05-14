const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const path = require('path');
require('dotenv').config();

const prisma = new PrismaClient();
const app = express();

app.use(cors());
app.use(express.json());

const multer = require('multer');
const sharp = require('sharp');
const fs = require('fs');

const uploadDir = path.join(__dirname, '../ido-frontend-repo/assets/img/uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// --- STATIC ASSETS ---
app.use('/admin', express.static(path.join(__dirname, 'admin')));
app.use('/preview', express.static(path.join(__dirname, '../ido-frontend-repo')));


const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-12345';

// --- AUTHENTICATION MIDDLEWARE ---
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer TOKEN"

  if (token == null) return res.status(401).json({ error: "Unauthorized" });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: "Forbidden" });
    req.user = user;
    next();
  });
};

// --- ROUTES ---

// 1. Admin Login
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: "Missing credentials" });

  const adminUser = await prisma.adminUser.findUnique({ where: { username } });
  if (!adminUser) return res.status(401).json({ error: "Invalid credentials" });

  const validPassword = await bcrypt.compare(password, adminUser.password);
  if (!validPassword) return res.status(401).json({ error: "Invalid credentials" });

  const token = jwt.sign({ username: adminUser.username }, JWT_SECRET, { expiresIn: '24h' });
  res.json({ token });
});

// 1.5 Verify Token
app.get('/api/verify', authenticateToken, (req, res) => {
  res.json({ valid: true });
});

// 2. Get Public Content (Frontend uses this)
app.get('/api/content', async (req, res) => {
  const content = await prisma.siteContent.findMany();
  const contentMap = content.reduce((acc, item) => {
    acc[item.key] = item.value;
    return acc;
  }, {});
  res.json(contentMap);
});

// 3. Update Content (Protected - Admin uses this)
app.patch('/api/content', authenticateToken, async (req, res) => {
  try {
    const updates = req.body; // Expects array: [{ key: 'hero-headline', value: 'New text' }]
    
    for (const item of updates) {
      await prisma.siteContent.upsert({
        where: { key: item.key },
        update: { value: item.value },
        create: { key: item.key, value: item.value, type: item.type || 'text' }
      });
    }
    
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 4. Upload Media (Protected)
app.post('/api/upload', authenticateToken, upload.single('media'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const filename = `upload-${uniqueSuffix}.webp`;
    const filepath = path.join(uploadDir, filename);

    await sharp(req.file.buffer)
      .webp({ quality: 80 })
      .toFile(filepath);

    const relativeUrl = `assets/img/uploads/${filename}`;
    res.json({ success: true, url: relativeUrl });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 5. Get Media Library
app.get('/api/media', authenticateToken, (req, res) => {
    try {
        if (!fs.existsSync(uploadDir)) return res.json([]);
        const files = fs.readdirSync(uploadDir);
        const urls = files.filter(f => f.endsWith('.webp') || f.endsWith('.jpg') || f.endsWith('.png')).map(f => `assets/img/uploads/${f}`);
        res.json(urls);
    } catch(e) {
        res.status(500).json({ error: e.message });
    }
});

// Health check
app.get('/', (req, res) => {
  res.json({ message: "I Do Custom CMS Backend API is running." });
});

const PORT = process.env.PORT || 4001; // Using 4001 to avoid conflicts
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
