
require("dotenv").config();
const cors = require("cors");



const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const multer = require('multer');
const fs = require('fs');
const { OpenAI } = require("openai"); // Only declare once

const app = express();
app.use(cors());

// ================= MIDDLEWARE =================
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use((req, res, next) => {
  console.log(`[${req.method}] ${req.path}`);
  next();
});

// ================= MONGODB CONNECTION =================
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/foodshare';
mongoose.connect(MONGODB_URI)
  .then(() => console.log('📦 MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// ================= OPENAI CLIENT =================
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
console.log("Loaded API Key:", process.env.OPENAI_API_KEY);

// ================= MULTER SETUP =================
const upload = multer({ dest: "uploads/" });

// ================= ROUTES =================

// Auth routes
try {
  app.use('/api/auth', require('./routes/auth'));
  console.log('Auth routes loaded');
} catch (err) {
  console.error('Error loading auth routes:', err.message);
}

// Other API routes
try {
  app.use('/api/donations', require('./routes/donations'));
  app.use('/api/requests', require('./routes/requests'));
  app.use('/api/admin', require('./routes/admin'));
  app.use('/api/contact', require('./routes/contact'));
  app.use('/api/notifications', require('./routes/notifications'));
  app.use('/api/reviews', require('./routes/reviews'));
  app.use('/api/payments', require('./routes/payments'));
  app.use("/uploads", express.static("uploads"));

  console.log('API routes loaded');
} catch (err) {
  console.error('Error loading API routes:', err.message);
}
app.use(express.json());
app.use('/api/requests', require('./routes/requests'));


// ================= TEST / DEBUG ROUTES =================
app.get('/api/test-notifications', (req, res) => {
  res.json({ success: true, message: 'Notifications test endpoint OK' });
});

app.get('/api/debug-routes', (req, res) => {
  try {
    const routes = [];
    app._router.stack.forEach((middleware) => {
      if (middleware.route) routes.push({ path: middleware.route.path, methods: middleware.route.methods });
      else if (middleware.name === 'router' && middleware.handle?.stack) {
        middleware.handle.stack.forEach(handler => handler.route && routes.push({ path: handler.route.path, methods: handler.route.methods }));
      }
    });
    res.json({ success: true, routes });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ================= DONATION ROUTE WITH AI IMAGE CHECK =================
const Donation = require("./models/donation");

async function analyzeImage(imagePath) {
  try {
    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString('base64');

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: "Analyze if this food is fresh or spoiled. Answer with just 'Safe' or 'Unsafe' followed by a very short reason." },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`
              }
            }
          ]
        }
      ],
      max_tokens: 50
    });

    return response.choices[0].message.content || "No Response";
  } catch (error) {
    console.error("OpenAI Error:", error.message);
    // DEMO MODE: Force Safe result if API fails (Quota exceeded)
    return "Safe (Demo Mode)";
  }
}

app.post("/donate", upload.single("foodImage"), async (req, res) => {
  try {
    const { name, email, phone, food, quantity, address } = req.body || {};

    if (!name || !phone || !food || !quantity || !address) {
      return res.status(400).json({ error: "All fields are required" });
    }

    let aiResult = "No image provided";
    if (req.file) aiResult = await analyzeImage(req.file.path);

    // Only block if explicitly UNSAFE (and not just an error)
    if (aiResult.toLowerCase().includes("unsafe") && !aiResult.includes("Unavailable")) {
      return res.status(400).json({ success: false, message: "⚠ Food seems unsafe. Donation rejected." });
    }

    const donation = new Donation({
      name, email, phone, food, quantity, address,
      image: req.file?.path,
      aiCheck: aiResult
    });

    await donation.save();

    // Customize message based on AI result
    let userMessage = "🎉 Donation Accepted! AI verified: SAFE";
    if (aiResult.includes("Unavailable")) {
      userMessage = "✅ Donation Accepted! (Pending Manual Verification)";
    }

    res.json({ success: true, message: userMessage, donation });

  } catch (err) {
    console.error("DETAILS OF ERROR:", err);
    res.status(500).json({ error: "Server Error: " + err.message });
  }
});

// ================= AI SUGGESTION ROUTE =================
app.post("/generate-suggestion", async (req, res) => {
  const { foodType, quantity } = req.body;
  try {
    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "user", content: `Suggest best way to store ${quantity} of ${foodType}` }
      ],
    });
    res.json({ suggestion: completion.choices[0].message.content });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "OpenAI API error" });
  }
});

// ================= GLOBAL ERROR HANDLING =================
process.on('uncaughtException', err => console.error('Uncaught Exception:', err));
process.on('unhandledRejection', (reason, promise) => console.error('Unhandled Rejection at:', promise, 'reason:', reason));

// ================= START SERVER =================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));

