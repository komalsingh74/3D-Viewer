
import express from "express";
import upload from "../middleware/upload.middleware.js";
import { uploadModel } from "../controllers/model.controller.js";

const router = express.Router();

router.post("/upload", upload.single("model"), uploadModel);

export default router;
