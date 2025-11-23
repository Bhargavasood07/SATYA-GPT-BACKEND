// Disable TLS verification for local dev (because of self-signed cert issue)
process.env["NODE_TLS_REJECT_UNAUTHORIZED"] = 0;

const express = require("express");
const axios = require("axios");
const { MongoClient } = require("mongodb");
const xml2js = require("xml2js");

const app = express();
const PORT = 3000;

// MongoDB setup
const uri = "mongodb://localhost:27017";
const client = new MongoClient(uri);

const dbName = "mydatabase";
const collectionName = "myCollection";

let db;
let collection;

// Reuse one MongoDB connection
async function connectDB() {
  if (!db || !collection) {
    await client.connect();
    db = client.db(dbName);
    collection = db.collection(collectionName);
    console.log("✅ Connected to MongoDB");
  }
}

// ---------- SERVER (comes earlier, as you requested) ----------

// GET /news – return latest news from MongoDB
app.get("/news", async (req, res) => {
  try {
    await connectDB();

    const data = await collection
      .find({})
      .sort({ pubDate: -1 })       // latest first (optional)
      .limit(25)
      .toArray();

    res.json(data);
  } catch (error) {
    console.error("❌ Server error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

// Start Express server
app.listen(PORT, async () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  try {
    await connectDB();
  } catch (err) {
    console.error("❌ Failed to connect to MongoDB on startup:", err.message);
  }
});

// ---------- POLLING LOGIC (runs in background) ----------

async function pollAPI() {
  try {
    console.log("🌐 Polling BBC RSS feed...");

    const response = await axios.get(
      "https://feeds.bbci.co.uk/news/world/asia/india/rss.xml"
    );

    const xml = response.data;
    const result = await xml2js.parseStringPromise(xml);
    const items = result.rss.channel[0].item;

    const formatted = items.map((i) => ({
      title: i.title?.[0] || "",
      link: i.link?.[0] || "",
      description: i.description?.[0] || "",
      pubDate: i.pubDate?.[0] || "",
      guid: i.guid?.[0]._ || i.link?.[0], // use guid if present, else link
    }));

    await connectDB();

    for (const item of formatted) {
      await collection.updateOne(
        { guid: item.guid },   // match by guid
        { $set: item },        // update fields
        { upsert: true }       // insert if not exist
      );
    }

    console.log("✔ Polling updated", formatted.length, "items");
  } catch (error) {
    console.error("Polling error:", error.message);
  }
}

// Run once immediately, then every 60s
pollAPI();
setInterval(pollAPI, 60 * 1000);
