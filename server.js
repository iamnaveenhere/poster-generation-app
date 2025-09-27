import express from 'express';
import cors from 'cors';
import path from 'path';
import axios from 'axios';
import https from 'https';
import { fileURLToPath } from 'url';

const app = express();
const PORT = 5005;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(cors());
app.use(express.static(__dirname));
app.use('/public', express.static(path.join(__dirname, 'public')));

// Image proxy to handle CORS
app.get('/proxy-image', (req, res) => {
  const imageUrl = req.query.url;
  if (!imageUrl) return res.status(400).send('Missing image URL');

  https.get(imageUrl, (imageRes) => {
    res.setHeader('Content-Type', imageRes.headers['content-type']);
    imageRes.pipe(res);
  }).on('error', err => {
    console.error('Proxy error:', err.message);
    res.status(500).send('Image proxy failed');
  });
});

// API to fetch product list
app.get('/api/products', async (req, res) => {
  try {
    const response = await axios.get('https://deonus.com/ist/pages/api/get.php?method=deo_last_10');
    const rawProducts = response.data;

    const formatted = rawProducts.map(item => ({
      product_image: item.product_image,
      product_offer_price: item.product_offer_price
    }));

    res.json(formatted);
  } catch (err) {
    console.error('Error fetching product data:', err.message);
    res.status(500).json({ error: 'Failed to fetch product data' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
