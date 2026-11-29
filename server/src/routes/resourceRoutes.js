
const express = require("express");
const router = express.Router();

const Resource = require("../models/Resource");
const User = require("../models/User");
const verifyFirebaseToken = require("../middleware/verifyFirebaseToken");

// List recent resources shared by the community.
router.get("/", verifyFirebaseToken, async (req, res) => {
  try {
    const resources = await Resource.find({
      resourceUrl: { $type: "string", $ne: "" },
    })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    const ownerUids = [...new Set(resources.map((resource) => resource.ownerUid))];
    const owners = ownerUids.length
      ? await User.find({ firebaseUid: { $in: ownerUids } })
          .select("firebaseUid name")
          .lean()
      : [];
    const ownerNames = new Map(
      owners.map((owner) => [owner.firebaseUid, owner.name])
    );

    res.status(200).json({
      success: true,
      resources: resources.map(({ ownerUid, ...resource }) => ({
        ...resource,
        ownerName: ownerNames.get(ownerUid) || "Skill Swap member",
      })),
    });
  } catch (error) {
    console.error("Fetch resources error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch resources.",
    });
  }
});

// Save learning resource details
router.post("/", verifyFirebaseToken, async (req, res) => {
  try {
    const { skill, title, description = "", fileType, resourceUrl } = req.body || {};

    if (
      typeof skill !== "string" || !skill.trim() ||
      typeof title !== "string" || !title.trim() ||
      typeof description !== "string" ||
      typeof resourceUrl !== "string" || !resourceUrl.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a skill, title and resource link.",
      });
    }

    if (!["article", "pdf", "video", "other"].includes(fileType)) {
      return res.status(400).json({
        success: false,
        message: "Choose a valid resource type.",
      });
    }

    if (resourceUrl.trim().length > 2048 || description.length > 1200) {
      return res.status(400).json({
        success: false,
        message: "The resource link or description is too long.",
      });
    }

    if (skill.trim().length > 80 || title.trim().length > 120) {
      return res.status(400).json({
        success: false,
        message: "Skill names must be 80 characters or fewer and titles 120 characters or fewer.",
      });
    }

    let parsedResourceUrl;
    try {
      parsedResourceUrl = new URL(resourceUrl.trim());
    } catch {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid resource link.",
      });
    }

    if (
      !["http:", "https:"].includes(parsedResourceUrl.protocol) ||
      !parsedResourceUrl.hostname ||
      parsedResourceUrl.username ||
      parsedResourceUrl.password
    ) {
      return res.status(400).json({
        success: false,
        message: "Resource links must use HTTP or HTTPS.",
      });
    }

    const resource = await Resource.create({
      ownerUid: req.user.uid,
      skill: skill.trim(),
      title: title.trim(),
      description: description.trim(),
      fileType,
      resourceUrl: parsedResourceUrl.toString(),
    });

    res.status(201).json({
      success: true,
      message: "Resource shared successfully.",
      resource,
    });
  } catch (error) {
    console.error("Add resource error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to share resource.",
    });
  }
});

module.exports = router;
