
import mongoose from "mongoose";

const viewerSettingsSchema = new mongoose.Schema(
  {
    backgroundColor: {
      type: String,
      default: "#20242c",
    },
    wireframe: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const ViewerSettings = mongoose.model(
  "ViewerSettings",
  viewerSettingsSchema
);

export default ViewerSettings;
