import express from "express";
import {
  saveSettings,
  getSettings,
} from "../controllers/settings.controller.js";

const router = express.Router();

router.get("/", getSettings);
router.post("/", saveSettings);

export default router;