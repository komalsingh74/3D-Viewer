
import fs from "fs/promises";
import Model from "../models/Model.js";

export const uploadModel = async (req, res) => {
  let uploadedFilePath;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a GLB or GLTF file",
      });
    }

    uploadedFilePath = req.file.path;

    const extension = req.file.originalname
      .substring(req.file.originalname.lastIndexOf("."))
      .toLowerCase();

    const fileUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

    const model = await Model.create({
      originalName: req.file.originalname,
      fileName: req.file.filename,
      fileUrl,
      fileType: extension,
      fileSize: req.file.size,
    });

    return res.status(201).json({
      success: true,
      message: "3D model uploaded successfully",
      data: model,
    });
  } catch (error) {
    if (uploadedFilePath) {
      await fs.unlink(uploadedFilePath).catch(() => {});
    }

    console.error("Model upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to upload model",
    });
  }
};
