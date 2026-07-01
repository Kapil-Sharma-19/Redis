import express from 'express';
import Redis from 'ioredis';

const app = express();

app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

const BANNER_KEY = "app:banner";

app.post('/banner', async (req, res) => {
  try {
    await redis.set(BANNER_KEY, req.body.message || "Welcome to our site!",);
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.get('/banner', async (req, res) => {
  try {
    const message = await redis.get(BANNER_KEY);
    res.json({ message });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.delete('/banner', async (req, res) => {
  try {
    await redis.del(BANNER_KEY);
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.get('/banner/exists', async (req, res) => {
  try {
    const exists = await redis.exists(BANNER_KEY);
    res.json({ exists: Boolean(exists) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.listen(3000, () => {
  console.log('Server is running on port 3000');
});