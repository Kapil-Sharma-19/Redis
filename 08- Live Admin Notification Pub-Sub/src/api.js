import express from "express";
import Redis from "ioredis";

const app = express();
const publisher = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

app.use(express.json());

app.post("/notifications", (req, res) => {
    const payload = {
        title: req.body.title || "Default Title",
        createdAt: new Date().toISOString(),
    }
    const receivers = await publisher.publish("notifications", JSON.stringify(payload));
    res.json({ message: "Notification sent", receivers });
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});