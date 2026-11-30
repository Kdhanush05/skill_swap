
const express = require("express");
const router = express.Router();

const User = require("../models/User");
const verifyFirebaseToken = require("../middleware/verifyFirebaseToken");

// Add or update user skills
router.put("/", verifyFirebaseToken, async (req, res) => {
  try {
    const { skillsToTeach, skillsToLearn } = req.body || {};

    const validSkills = (skills) =>
      Array.isArray(skills) &&
      skills.every(
        (skill) =>
          typeof skill === "string" && skill.trim().length > 0
      );

    if (
      (skillsToTeach !== undefined && !validSkills(skillsToTeach)) ||
      (skillsToLearn !== undefined && !validSkills(skillsToLearn))
    ) {
      return res.status(400).json({
        success: false,
        message: "Skills must be arrays of non-empty strings.",
      });
    }

    if (
      skillsToTeach === undefined &&
      skillsToLearn === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide skillsToTeach or skillsToLearn to update.",
      });
    }

    const updates = {};

    if (skillsToTeach !== undefined) {
      updates.skillsToTeach = skillsToTeach.map((skill) =>
        skill.trim()
      );
    }

    if (skillsToLearn !== undefined) {
      updates.skillsToLearn = skillsToLearn.map((skill) =>
        skill.trim()
      );
    }

    const firebaseUid = req.user.uid;
    const email =
      typeof req.user.email === "string"
        ? req.user.email.trim().toLowerCase()
        : "";

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "A verified email address is required to create a profile.",
      });
    }

    const name =
      typeof req.user.name === "string" && req.user.name.trim()
        ? req.user.name.trim()
        : email.split("@")[0];

    const user = await User.findOneAndUpdate(
      { firebaseUid },
      {
        $set: updates,
        $setOnInsert: {
          firebaseUid,
          name,
          email,
          whatsappNumber: "",
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Skills updated successfully",
      skillsToTeach: user.skillsToTeach,
      skillsToLearn: user.skillsToLearn,
    });
  } catch (error) {
    console.error("Skill update error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update skills",
    });
  }
});

module.exports = router;
