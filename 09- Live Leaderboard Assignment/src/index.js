import express from "express";
import Redis from "ioredis";

const app = express();
const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

app.use(express.json());

const LEADERBOARD_KEY = "app:leaderboard";

app.post("/post/:id/view", async (req, res) => {
    const postId = req.params.id;
    await redis.zincrby(LEADERBOARD_KEY, 1, postId);
    res.json({ message: `View count for post ${postId} incremented` });
})

app.post("/leaderboard/score", async (req, res) => {
    const { userId, score } = req.body;
    if (!userId || typeof score !== "number") {
        return res.status(400).json({ error: "userId and score are required" });
    }
    await redis.zincrby(LEADERBOARD_KEY, score, userId);
    res.json({ message: `Score for user ${userId} updated by ${score}` });
});

app.get("/leaderboard", async (req, res) => {
    const leaderboard = await redis.zrevrange(LEADERBOARD_KEY, 0, 9, "WITHSCORES");
    res.json(leaderboard);
});

app.get("/leaderboard/:id/rank", async (req, res) => {
    const userId = req.params.id;
    const rank = await redis.zrevrank(LEADERBOARD_KEY, userId);
    res.json({ user: userId, rank: rank+1 });
});

app.listen(3000, () => {
    console.log("Server is running on port 3000");
});