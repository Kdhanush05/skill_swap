
const express = require("express");
const router = express.Router();

const User = require("../models/User");
const verifyFirebaseToken = require("../middleware/verifyFirebaseToken");

// Find users with mutual skill matches
router.get("/", verifyFirebaseToken, async (req, res) => {
  try {
    // Get the logged-in user's profile
    const currentUser = await User.findOne({
      firebaseUid: req.user.uid,
    });

    if (!currentUser) {
      return res.status(404).json({
        success: false,
        message: "User profile not found",
      });
    }

    // Find other users
    const otherUsers = await User.find({
      firebaseUid: { $ne: req.user.uid },
    }).select("firebaseUid name email skillsToTeach skillsToLearn");

    // Build the exact skill pairs that form a mutual exchange for each person.
    const matches = otherUsers.map((otherUser) => {
      const currentCanTeach = currentUser.skillsToTeach || [];
      const currentWantsToLearn = currentUser.skillsToLearn || [];

      const otherCanTeach = otherUser.skillsToTeach || [];
      const otherWantsToLearn = otherUser.skillsToLearn || [];

      const findSkill = (skills, skillName) =>
        (Array.isArray(skills) ? skills : []).find(
          (skill) =>
            typeof skill === "string" &&
            skill.trim().toLowerCase() === skillName.trim().toLowerCase()
        );

      const exchangeOptions = [];
      const seenOptions = new Set();

      for (const offeredSkill of Array.isArray(currentCanTeach) ? currentCanTeach : []) {
        if (typeof offeredSkill !== "string" || !findSkill(otherWantsToLearn, offeredSkill)) {
          continue;
        }

        for (const requestedSkill of Array.isArray(otherCanTeach) ? otherCanTeach : []) {
          if (typeof requestedSkill !== "string" || !findSkill(currentWantsToLearn, requestedSkill)) {
            continue;
          }

          const normalizedPair = `${offeredSkill.trim().toLowerCase()}::${requestedSkill.trim().toLowerCase()}`;
          if (seenOptions.has(normalizedPair)) continue;

          seenOptions.add(normalizedPair);
          exchangeOptions.push({
            offeredSkill: offeredSkill.trim(),
            requestedSkill: requestedSkill.trim(),
          });
        }
      }

      return exchangeOptions.length
        ? { ...otherUser.toObject(), exchangeOptions }
        : null;
    }).filter(Boolean);

    res.status(200).json({
      success: true,
      message: "Skill matches fetched successfully",
      matches,
    });
  } catch (error) {
    console.error("Match error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to find skill matches",
    });
  }
});

module.exports = router;
