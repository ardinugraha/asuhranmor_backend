import "dotenv/config";
import express from "express";
import cors from "cors";
import pricesRoutes from "./routes/prices.routes.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api", pricesRoutes);

app.get("/health", (_req, res) => res.json({ status: "ok" }));

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`API jalan di http://localhost:${port}`);
});
