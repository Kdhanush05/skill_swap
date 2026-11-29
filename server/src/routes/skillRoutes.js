
const express = require("express");
const router = express.Router();

const User = require("../models/User");
const verifyFirebaseToken = require("../middleware/verifyFirebaseToken");
console.log("Skill route diagnostic:", {
  verifyFirebaseTokenType: typeof verifyFirebaseToken,
  userModelType: typeof User,
}

// Add or update user skills
router.put("/", verifyFirebaseToken, async (req, res) => {
  try {
    const { skillsToTeach, skillsToLearn } = req.body || {};
    const validSkills = (skills) =>
      Array.isArray(skills) &&
      skills.every((skill) => typeof skill === "string" && skill.trim().length > 0);

    if (
      (skillsToTeach !== undefined && !validSkills(skillsToTeach)) ||
      (skillsToLearn !== undefined && !validSkills(skillsToLearn))
    ) {
      return res.status(400).json({
        success: false,
        message: "Skills must be arrays of non-empty strings.",
      });
    }

    if (skillsToTeach === undefined && skillsToLearn === undefined) {
      return res.status(400).json({
        success: false,
        message: "Provide skillsToTeach or skillsToLearn to update.",
      });
    }

    const updates = {};
    if (skillsToTeach !== undefined) {
      updates.skillsToTeach = skillsToTeach.map((skill) => skill.trim());
    }
    if (skillsToLearn !== undefined) {
      updates.skillsToLearn = skillsToLearn.map((skill) => skill.trim());
    }

    const user = await User.findOneAndUpdate(
      { firebaseUid: req.user.uid },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User profile not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Skills updated successfully",
      skillsToTeach: user.skillsToTeach,
      skillsToLearn: user.skillsToLearn,
    });

  } catch (error) {
    console.error("Skill update error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to update skills",
    });
  }
});

module.exports = router;
