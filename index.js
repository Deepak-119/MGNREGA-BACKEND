const express = require("express");
const axios = require("axios");
const cors = require("cors");
const fs = require("fs");
const cron = require("node-cron");

const app = express();
app.use(cors());

const PORT = process.env.PORT || 5000;

// Hardcoded districts of Uttar Pradesh
const districts = [
  "Agra", "Aligarh", "Prayagraj", "Meerut", "Varanasi", "Lucknow", "Kanpur Nagar",
  "Ghaziabad", "Noida", "Gorakhpur", "Bareilly", "Faizabad"
];

// ✅ District-wise different data
const dummyData = {
  Agra: { work: "1.8 Cr", funds: "₹52 Cr", people: "70,000", values: [12, 14, 19, 21, 24, 26] },
  Aligarh: { work: "1.2 Cr", funds: "₹41 Cr", people: "58,000", values: [10, 12, 14, 15, 16, 18] },
  Prayagraj: { work: "2.1 Cr", funds: "₹62 Cr", people: "82,000", values: [14, 16, 18, 20, 23, 27] },
  Meerut: { work: "1.4 Cr", funds: "₹48 Cr", people: "61,000", values: [11, 13, 15, 17, 18, 20] },
  Varanasi: { work: "2.3 Cr", funds: "₹68 Cr", people: "88,000", values: [15, 17, 20, 22, 25, 28] },
  Lucknow: { work: "2.5 Cr", funds: "₹75 Cr", people: "92,000", values: [16, 18, 21, 23, 26, 30] },
  Noida: { work: "1.1 Cr", funds: "₹38 Cr", people: "55,000", values: [9, 11, 13, 14, 15, 16] },
  Gorakhpur: { work: "1.6 Cr", funds: "₹50 Cr", people: "69,000", values: [13, 15, 16, 18, 21, 22] },
  "Kanpur Nagar": { work: "1.9 Cr", funds: "₹57 Cr", people: "74,000", values: [12, 14, 16, 18, 20, 24] },
  Ghaziabad: { work: "1.3 Cr", funds: "₹44 Cr", people: "60,500", values: [10, 12, 14, 17, 19, 21] },
  Bareilly: { work: "1.5 Cr", funds: "₹47 Cr", people: "63,000", values: [11, 13, 15, 17, 18, 22] },
  Faizabad: { work: "1.0 Cr", funds: "₹36 Cr", people: "51,000", values: [8, 10, 12, 13, 14, 16] },
};

// ✅ Initialize DB file if missing
if (!fs.existsSync("database.json")) {
  fs.writeFileSync("database.json", JSON.stringify(dummyData, null, 2));
}

// ✅ Dropdown API
app.get("/api/districts", (req, res) => {
  res.json(districts);
});

// ✅ Return district data
app.get("/api/data/:district", (req, res) => {
  const district = req.params.district;

  const raw = fs.readFileSync("database.json");
  const db = JSON.parse(raw);

  const response = db[district] || dummyData["Agra"]; // fallback

  res.json({
    district,
    work: response.work,
    funds: response.funds,
    people: response.people,
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    values: response.values,
  });
});

// ✅ Government API
app.get("/monthly", async (req, res) => {
  const district = req.query.district;
  if (!district) return res.status(400).json({ error: "district required" });

  try {
    const url = `https://api.data.gov.in/resource/8ef30ea0-f55a-4ece-b445-2d6a5c2f6cbc?api-key=579b464db66ec23bdd000001605013494a3844365af0b4acf118ee23&format=json&filters[district_name]=${district}`
    const { data } = await axios.get(url);

    res.json(data.records);
  } catch (err) {
    res.status(500).json({ error: "fetch failed" });
  }
});

// ✅ Auto update growth chart
cron.schedule("0 */12 * * *", () => {
  const raw = fs.readFileSync("database.json");
  const db = JSON.parse(raw);

  Object.keys(db).forEach(dist => {
    db[dist].values = db[dist].values.map(v => v + 1);
  });

  fs.writeFileSync("database.json", JSON.stringify(db, null, 2));
  console.log("✅ Auto database updated");
});

app.listen(PORT, () => console.log(`✅ Server running on ${PORT}`));
