const Setting = require('../models/Setting');

// Get settings (Creates a default one if none exist)
exports.getSettings = async (req, res) => {
  try {
    let settings = await Setting.findOne();
    if (!settings) {
      settings = await Setting.create({});
    }
    res.status(200).json(settings);
  } catch (error) {
    console.error("Error fetching settings:", error);
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
};

// Update settings
exports.updateSettings = async (req, res) => {
  try {
    const { platformName, supportEmail, maintenanceMode } = req.body;
    let settings = await Setting.findOne();
    
    if (!settings) {
      settings = new Setting({ platformName, supportEmail, maintenanceMode });
    } else {
      settings.platformName = platformName || settings.platformName;
      settings.supportEmail = supportEmail || settings.supportEmail;
      settings.maintenanceMode = maintenanceMode || settings.maintenanceMode;
    }
    
    await settings.save();
    res.status(200).json({ message: 'Settings updated successfully', settings });
  } catch (error) {
    console.error("Error updating settings:", error);
    res.status(500).json({ error: 'Failed to update settings' });
  }
};