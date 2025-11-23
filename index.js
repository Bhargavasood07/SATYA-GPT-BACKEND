const axios = require("axios");
const { MongoClient } = require("mongodb");
const xml2js = require("xml2js");

const uri = "mongodb://localhost:27017";
const client = new MongoClient(uri);

const dbName = "mydatabase";
const collectionName = "myCollection";

async function fetchAndStoreData() {
  try {
    const response = await axios.get(
      "https://feeds.bbci.co.uk/news/world/asia/india/rss.xml"
    );

    const xml = response.data;

    // Convert XML → JSON
    const result = await xml2js.parseStringPromise(xml);
    const items = result.rss.channel[0].item;

    // Convert to clean JSON for MongoDB
    const formatted = items.map((i) => ({
      title: i.title?.[0] || "",
      link: i.link?.[0] || "",
      description: i.description?.[0] || "",
      pubDate: i.pubDate?.[0] || "",
      guid: i.guid?.[0]._ || i.link?.[0], // fallback guid
    }));

    await client.connect();
    const db = client.db(dbName);

    await db.collection(collectionName).insertMany(formatted);

    console.log("✔ Data stored:", formatted.length, "items");

  } catch (error) {
    console.error("❌ Error:", error.message);
  }
}

setInterval(fetchAndStoreData, 60 * 1000);
fetchAndStoreData();
