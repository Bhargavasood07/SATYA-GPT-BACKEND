// process.env["NODE_TLS_REJECT_UNAUTHORIZED"] = 0;

// const axios = require("axios");
// const { MongoClient } = require("mongodb");
// const xml2js = require("xml2js");

// const uri = "mongodb://localhost:27017";
// const client = new MongoClient(uri);

// async function pollAPI() {
//   try {
//     const response = await axios.get(
//       "https://feeds.bbci.co.uk/news/world/asia/india/rss.xml"
//     );

//     const xml = response.data;
//     const result = await xml2js.parseStringPromise(xml);
//     const items = result.rss.channel[0].item;

//     const formatted = items.map((i) => ({
//       title: i.title?.[0] || "",
//       link: i.link?.[0] || "",
//       description: i.description?.[0] || "",
//       pubDate: i.pubDate?.[0] || "",
//       guid: i.guid?.[0]._ || i.link?.[0],
//     }));

//     await client.connect();
//     const db = client.db("mydatabase");
//     const collection = db.collection("myCollection");

//     for (const item of formatted) {
//       await collection.updateOne(
//         { guid: item.guid },
//         { $set: item },
//         { upsert: true }
//       );
//     }

//     console.log("✔ Polling updated", formatted.length, "items");

//   } catch (error) {
//     console.error("Polling error:", error.message);
//   }
// }

// setInterval(pollAPI, 60 * 1000);
// pollAPI();
// previous: 42140
// 