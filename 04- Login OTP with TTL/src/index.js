import express from "express";
import Redis from "ioredis";

const app = express();
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

app.use(express.json());

function otpKey(phoneNumber) {
  return `otp:${phoneNumber}`;
}

app.post("/otp", async (req, res) => {
  const { phoneNumber } = req.body;
  if (!phoneNumber) {
    return res.status(400).json({ error: "Phone number is required" });
  }
  const otp = Math.floor(100000 + Math.random() * 900000).toString(); // Generate a 6-digit OTP

  try {
    await redis.set(otpKey(phoneNumber), otp, "EX", 30); // Set OTP with a TTL of 30 seconds
    return res.json({ message: "OTP generated successfully", otp });
  } catch (error) {
    console.error("Error setting OTP:", error);
    return res.status(500).json({ error: "Failed to generate OTP" });
  }
});

app.post("/otp/verify", async (req, res) => {
  const { phoneNumber, otp } = req.body;
  const savedOtp = await redis.get(otpKey(phoneNumber));

  if(!savedOtp) {
    return res.status(400).json({ error: "OTP has expired or does not exist" });
  }

  if(savedOtp !== otp) {
    return res.status(400).json({ error: "Invalid OTP" });
  }

  // OTP is valid, delete it from Redis
  await redis.del(otpKey(phoneNumber));
  return res.json({ message: "OTP verified successfully" });
});

app.get("/otp/:phoneNumber/ttl", async (req, res) => {
    const { phoneNumber } = req.params;
    const ttl = await redis.ttl(otpKey(phoneNumber));
    return res.json({ ttl: ttl });
});

app.listen(3000, () => {
  console.log(`Server is running on port 3000`);
});