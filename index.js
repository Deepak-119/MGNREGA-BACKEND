const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(cors());

const PORT = process.env.PORT || 5000;

// Hardcoded districts of Uttar Pradesh
const districts = [
  "Agra", "Aligarh", "Prayagraj", "Meerut", "Varanasi", "Lucknow", "Kanpur Nagar",
  "Ghaziabad", "Noida", "Gorakhpur", "Bareilly", "Faizabad"
];

// Return districts
app.get("/districts", (req, res) => {
  res.json(districts);
});

// Monthly data endpoint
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

app.listen(PORT, () => console.log(`Server running on ${PORT}`));
