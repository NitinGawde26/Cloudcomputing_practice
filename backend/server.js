// backend/server.js

const express = require('express');
const mongoose = require('mongoose');


const app = express();

/* ================= MIDDLEWARE ================= */
const cors = require('cors');

app.use(cors({
  origin: 'http://localhost:3000', // React app
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type']
}));

app.use(express.json()); // REQUIRED for POST/PUT

/* ================= MONGODB CONNECTION ================= */
/*
  IMPORTANT:
  - When running inside Docker, MongoDB host is the SERVICE NAME: "mongodb"
  - NEVER use localhost here
*/
const MONGO_URL = process.env.MONGO_URL || 'mongodb://mongodb:27017/assetsdb';

mongoose
  .connect(MONGO_URL)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

/* ================= SCHEMA & MODEL ================= */
const assetSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: { type: String, required: true },
    config: { type: String, required: true }
  },
  { timestamps: true }
);

const Asset = mongoose.model('Asset', assetSchema);

/* ================= ROUTES ================= */

// Health check
app.get('/', (req, res) => {
  res.send('Backend is running');
});

// Get all assets
app.get('/assets', async (req, res) => {
  try {
    const assets = await Asset.find();
    res.json(assets);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch assets' });
  }
});

// Get asset by ID
app.get('/assets/:id', async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id);
    if (!asset) return res.status(404).json({ error: 'Asset not found' });
    res.json(asset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch asset' });
  }
});

// Create asset
app.post('/assets', async (req, res) => {
  try {
    const asset = new Asset(req.body);
    const saved = await asset.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: 'Failed to create asset' });
  }
});

// Update asset
app.put('/assets/:id', async (req, res) => {
  try {
    const updated = await Asset.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: 'Asset not found' });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: 'Failed to update asset' });
  }
});

// Delete asset
app.delete('/assets/:id', async (req, res) => {
  try {
    const deleted = await Asset.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Asset not found' });
    res.json({ message: 'Asset deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete asset' });
  }
});

/* ================= SERVER ================= */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
