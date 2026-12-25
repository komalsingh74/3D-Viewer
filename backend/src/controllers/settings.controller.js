import ViewerSettings from "../models/ViewerSettings.js";

const DEFAULT_SETTINGS = {
  backgroundColor: "#20242c",
  wireframe: false,
};

// Save settings
export const saveSettings = async (req, res) => {
  try {
    const { backgroundColor, wireframe } = req.body;

    if (
      typeof backgroundColor !== "string" ||
      !/^#[0-9A-Fa-f]{6}$/.test(backgroundColor)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid hex background color is required",
      });
    }

    if (typeof wireframe !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Wireframe must be a boolean",
      });
    }

    const settings = await ViewerSettings.findOneAndUpdate(
      {},
      { $set: { backgroundColor, wireframe } },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "Settings saved successfully",
      data: settings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to save settings",
    });
  }
};

// Get settings
export const getSettings = async (req, res) => {
  try {
    let settings = await ViewerSettings.findOne();

    if (!settings) {
      settings = await ViewerSettings.create(DEFAULT_SETTINGS);
    }

    res.status(200).json({
      success: true,
      data: settings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch settings",
    });
  }
};