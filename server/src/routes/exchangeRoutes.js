
const express = require("express");
const router = express.Router();

const ExchangeRequest = require("../models/ExchangeRequest");
const User = require("../models/User");
const verifyFirebaseToken = require("../middleware/verifyFirebaseToken");

// Send an exchange request
router.post("/", verifyFirebaseToken, async (req, res) => {
    try {
        const { recipientUid, offeredSkill, requestedSkill, message = "" } = req.body || {};
        const requesterUid = req.user.uid;

        if (
            typeof recipientUid !== "string" || !recipientUid.trim() ||
            typeof offeredSkill !== "string" || !offeredSkill.trim() ||
            typeof requestedSkill !== "string" || !requestedSkill.trim() ||
            typeof message !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Provide a recipient, both skills, and a valid message.",
            });
        }

        const normalizedOfferedSkill = offeredSkill.trim().toLowerCase();
        const normalizedRequestedSkill = requestedSkill.trim().toLowerCase();
        const normalizedRecipientUid = recipientUid.trim();

        // Prevent sending a request to yourself
        if (requesterUid === normalizedRecipientUid) {
            return res.status(400).json({
                success: false,
                message: "You cannot send a request to yourself.",
            });
        }

        // Find both users
        const requester = await User.findOne({ firebaseUid: requesterUid });
        const recipient = await User.findOne({ firebaseUid: normalizedRecipientUid });

        if (!requester || !recipient) {
            return res.status(404).json({
                success: false,
                message: "User profile not found.",
            });
        }

        // Match skill names case-insensitively while preserving their saved spelling.
        const findSkill = (skills, normalizedSkill) =>
            (Array.isArray(skills) ? skills : []).find(
                (skill) =>
                    typeof skill === "string" &&
                    skill.trim().toLowerCase() === normalizedSkill
            );

        // A valid swap must be mutual: each person teaches a skill the other wants.
        const canonicalOfferedSkill = findSkill(requester.skillsToTeach, normalizedOfferedSkill);
        const recipientWantsOfferedSkill = findSkill(recipient.skillsToLearn, normalizedOfferedSkill);
        const requesterWantsRequestedSkill = findSkill(requester.skillsToLearn, normalizedRequestedSkill);
        const canonicalRequestedSkill = findSkill(recipient.skillsToTeach, normalizedRequestedSkill);

        if (
            !canonicalOfferedSkill ||
            !recipientWantsOfferedSkill ||
            !requesterWantsRequestedSkill ||
            !canonicalRequestedSkill
        ) {
            return res.status(400).json({
                success: false,
                message: "The selected skills are not available for this exchange.",
            });
        }

        // Create the exchange request
        const newRequest = await ExchangeRequest.create({
            requesterUid,
            recipientUid: normalizedRecipientUid,
            offeredSkill: canonicalOfferedSkill.trim(),
            requestedSkill: canonicalRequestedSkill.trim(),
            message: message.trim(),
        });

        res.status(201).json({
            success: true,
            message: "Exchange request sent successfully!",
            request: newRequest,
        });
    } catch (error) {
        console.error("Exchange request error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to send exchange request.",
        });
    }
});

// Get incoming exchange requests
router.get("/incoming", verifyFirebaseToken, async (req, res) => {
    try {
        const recipientUid = req.user.uid;

        const requests = await ExchangeRequest.find({
            recipientUid,
            status: "pending",
        }).sort({ createdAt: -1 });

        const requesterUids = [...new Set(requests.map((request) => request.requesterUid))];
        const requesters = await User.find({ firebaseUid: { $in: requesterUids } })
            .select("firebaseUid name")
            .lean();
        const requesterNames = new Map(
            requesters.map((requester) => [requester.firebaseUid, requester.name])
        );
        const requestsWithNames = requests.map((request) => {
            const record = request.toObject();
            return {
                ...record,
                requesterName: requesterNames.get(record.requesterUid) || "Skill Swap member",
            };
        });

        res.status(200).json({
            success: true,
            message: "Incoming requests fetched successfully",
            requests: requestsWithNames,
        });
    } catch (error) {
        console.error("Incoming requests error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch incoming requests",
        });
    }
});

// Accept or reject an exchange request
router.put("/:requestId", verifyFirebaseToken, async (req, res) => {
    try {
        const { status } = req.body || {};

        // Check valid status
        if (!["accepted", "rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid request status.",
            });
        }

        // Find request belonging to the logged-in recipient
        const request = await ExchangeRequest.findOne({
            _id: req.params.requestId,
            recipientUid: req.user.uid,
            status: "pending",
        });

        if (!request) {
            return res.status(404).json({
                success: false,
                message: "Pending exchange request not found.",
            });
        }

        request.status = status;
        await request.save();

        res.status(200).json({
            success: true,
            message: `Exchange request ${status} successfully!`,
            request,
        });
    } catch (error) {
        console.error("Update request error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to update exchange request.",
        });
    }
});

// Get sent exchange requests
router.get("/sent", verifyFirebaseToken, async (req, res) => {
  try {
    const requesterUid = req.user.uid;

    const requests = await ExchangeRequest.find({
      requesterUid,
    }).sort({ createdAt: -1 });

    const recipientUids = [...new Set(requests.map((request) => request.recipientUid))];
    const recipients = await User.find({ firebaseUid: { $in: recipientUids } })
      .select("firebaseUid name")
      .lean();
    const recipientNames = new Map(
      recipients.map((recipient) => [recipient.firebaseUid, recipient.name])
    );
    const requestsWithNames = requests.map((request) => {
      const record = request.toObject();
      return {
        ...record,
        recipientName: recipientNames.get(record.recipientUid) || "Skill Swap member",
      };
    });

    res.status(200).json({
      success: true,
      message: "Sent requests fetched successfully",
      requests: requestsWithNames,
    });
  } catch (error) {
    console.error("Sent requests error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch sent requests",
    });
  }
});

// Get accepted exchanges with the other user's WhatsApp number
router.get("/accepted", verifyFirebaseToken, async (req, res) => {
  try {
    const currentUid = req.user.uid;

    // Find accepted exchanges involving the logged-in user
    const requests = await ExchangeRequest.find({
      status: "accepted",
      $or: [
        { requesterUid: currentUid },
        { recipientUid: currentUid },
      ],
    }).sort({ updatedAt: -1 });

    // Find the other user's UID for each exchange
    const partnerUids = [
      ...new Set(
        requests.map((request) =>
          request.requesterUid === currentUid
            ? request.recipientUid
            : request.requesterUid
        )
      ),
    ];

    // Get partner details from MongoDB
    const partners = await User.find({
      firebaseUid: { $in: partnerUids },
    })
      .select("firebaseUid name whatsappNumber")
      .lean();

    const partnerMap = new Map(
      partners.map((partner) => [partner.firebaseUid, partner])
    );

    // Attach partner information to each accepted request
    const acceptedRequests = requests.map((request) => {
      const partnerUid =
        request.requesterUid === currentUid
          ? request.recipientUid
          : request.requesterUid;

      const partner = partnerMap.get(partnerUid);

      return {
        ...request.toObject(),
        partnerName: partner?.name || "Skill Swap member",
        partnerWhatsappNumber: partner?.whatsappNumber || "",
      };
    });

    res.status(200).json({
      success: true,
      message: "Accepted exchanges fetched successfully",
      requests: acceptedRequests,
    });
  } catch (error) {
    console.error("Accepted exchanges error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch accepted exchanges",
    });
  }
});


module.exports = router;
