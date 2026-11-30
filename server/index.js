const express = require('express');
const crypto = require('crypto');

const app = express();

app.use(express.json({
  verify: (req, _res, buf) => { req.rawBody = buf; },
}));

const SECRET = process.env.SHOPIFY_CARRIER_SECRET;

function verifyHmac(req) {
  if (!SECRET) return true;
  const hmac = req.headers['x-shopify-hmac-sha256'];
  if (!hmac) return false;
  const digest = crypto.createHmac('sha256', SECRET).update(req.rawBody).digest('base64');
  return crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(hmac));
}

app.get('/health', (_req, res) => res.send('ok'));

app.post('/carrier-rates', (req, res) => {
  if (!verifyHmac(req)) return res.status(401).json({ error: 'Unauthorized' });

  res.json({
    rates: [{
      service_name: 'Freight - to be confirmed',
      service_code: 'B2B_FREIGHT',
      total_price: '0',
      currency: 'AUD',
      min_delivery_date: null,
      max_delivery_date: null,
    }],
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Carrier service listening on port ${PORT}`));
