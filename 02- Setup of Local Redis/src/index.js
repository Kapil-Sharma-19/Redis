import express from 'express';
import Redis from 'ioredis';
import mongoose from 'mongoose';

const app = express();
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
const PORT = 3000;

app.get('/redis', async (req, res) => {
    try{
        const reply = await redis.ping();
        res.json({ redis: reply });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
})

app.get('/mongo', async (req, res) => {
    try{
        const url = process.env.MONGO_URL || 'mongodb://localhost:27017/redis';
        
        if(mongoose.connection.readyState === 0) {
            await mongoose.connect(url);
        }
        res.json({ mongo: 'connected', database: mongoose.connection.name });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
})

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});