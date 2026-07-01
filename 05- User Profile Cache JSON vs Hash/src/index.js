import express from 'express';
import Redis from 'ioredis';

function userKey(id) {
    return `user:${id}:json`;
}

const app = express();
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

app.use(express.json());

app.post('/user/:id/json', async (req, res) => {
  await redis.set(userKey(req.params.id), JSON.stringify(req.body));
  res.json({ savedAs: 'json' });
});

app.get('/user/:id/json', async (req, res) => {
  const rawUserData = await redis.get(userKey(req.params.id));
  res.json({ user: rawUserData ? JSON.parse(rawUserData) : null });
});

app.post('/user/:id/hash', async (req, res) => {
  await redis.hset(userKey(req.params.id), req.body);
  res.json({ savedAs: 'hash' });
});

app.get('/user/:id/hash', async (req, res) => {
  const userData = await redis.hgetall(userKey(req.params.id));
  res.json({ user: userData });
});

app.listen(3000, () => {
  console.log(`Server is running on port 3000`);
});