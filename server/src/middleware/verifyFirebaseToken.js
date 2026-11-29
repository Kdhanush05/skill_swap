
const firebaseAdmin = require("../config/firebaseAdmin");


const verifyFirebaseToken = async (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No authentication token provided.",
      });
    }

    const [scheme, token, ...extraParts] = authHeader.trim().split(/\s+/);
    if (scheme !== "Bearer" || !token || extraParts.length > 0) {
      return res.status(401).json({
        success: false,
        message: "Authorization header must use the Bearer token format.",
      });
    }

    // Verify token using Firebase Admin
    const decodedToken = await firebaseAdmin.verifyIdToken(token);

    // Attach authenticated user information to request
    req.user = decodedToken;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token.",
    });
  }
};

module.exports = verifyFirebaseToken;
