
const express = require("express");
const router = express.Router();

const User = require("../models/User");
const verifyFirebaseToken = require("../middleware/verifyFirebaseToken");

// Save or update the user's MongoDB profile
router.post("/profile", verifyFirebaseToken, async (req, res) => {
  try {
    const { name, whatsappNumber } = req.body || {};

    // Check whether name is provided
    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name is required",
      });
    }

    // Get trusted user details from the verified Firebase token
    const firebaseUid = req.user.uid;
    const email = typeof req.user.email === "string" ? req.user.email.trim().toLowerCase() : "";

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "A verified email address is required to create a profile.",
      });
    }

    // Create or update the MongoDB profile
    const user = await User.findOneAndUpdate(
      { firebaseUid },
      {
        $set: {
          name: name.trim(),
          email,
          whatsappNumber:
            typeof whatsappNumber === "string" ? whatsappNumber.trim() : "",
        },
        $setOnInsert: { firebaseUid },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "User profile saved successfully",
      user,
    });

  } catch (error) {
    console.error("Profile saving error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with these details already exists.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to save user profile",
    });
  }
});

// Get the logged-in user's profile
router.get("/me", verifyFirebaseToken, async (req, res) => {
  try {
    // Get Firebase UID from verified token
    const firebaseUid = req.user.uid;

    // Find user in MongoDB
    const user = await User.findOne({ firebaseUid });

    // Check whether user exists
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User profile not found",
      });
    }

    // Send user profile to frontend
    res.status(200).json({
      success: true,
      message: "User profile fetched successfully",
      user,
    });

  } catch (error) {
    console.error("Get profile error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch user profile",
    });
  }
});

module.exports = router;
