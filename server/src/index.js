
const express = require("express");
const cors = require("cors");
const path = require("path");

// Load server/.env regardless of which directory starts the backend.
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

if (!process.env.GEMINI_API_KEY && !process.env.XAI_API_KEY) {
  console.warn("AI summaries are disabled. Set GEMINI_API_KEY or XAI_API_KEY in server/.env.");
}

const connectDB = require("./config/db.js");
const userRoutes = require("./routes/userRoutes");
const skillRoutes = require("./routes/SkillRoutes.js");
const matchRoutes = require("./routes/matchRoutes");
const exchangeRoutes = require("./routes/exchangeRoutes");
const resourceRoutes = require("./routes/resourceRoutes");

const aiRoutes = require("./routes/aiRoutes");


const app = express();

app.use(cors());
app.use(express.json({ limit: "256kb" }));
app.use("/api/users", userRoutes);
app.use("/api/skills", skillRoutes);
app.use("/api/matches", matchRoutes);
app.use("/api/exchanges", exchangeRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/ai", aiRoutes);


const serverstart = async () => {
  await connectDB();
  app.get("/", (req, res) => {
    res.send("Skill Swap backend is running");
  });


  const port = process.env.PORT || 5000;
  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });

};
serverstart();

