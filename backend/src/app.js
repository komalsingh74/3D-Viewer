
import express from "express";
import cors from "cors";
import path from "path";
import modelRoutes from "./routes/model.routes.js";
import settingsRoutes from "./routes/settings.routes.js";

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
  })
);

app.use(express.json());

// Uploaded models ko publicly serve karna
app.use("/uploads", express.static(path.resolve("uploads")));
app.use("/api/settings", settingsRoutes);

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "3D Product Viewer API is running",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/models", modelRoutes);

export default app;
