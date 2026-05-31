const jwt = require("jsonwebtoken");
const User = require("../models/user_models");
const activity_log = require("../models/user_activity");

 
const generate_token = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "1h",
  });
};
 
const protect = async (req, res, next) => {
  try {
    const auth_head = req.headers.authorization;

    if (!auth_head || !auth_head.startsWith("Bearer")) {
      return res.status(401).json({
        message: "No token provided",
      });
    }

    const token = auth_head.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        message: "User not found",
      });
    }

    req.user = user;
    next();
  } catch (e) {
    return res.status(401).json({
      message: "Token invalid or expired",
    });
  }
};


const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: "You are not allowed to access this route",
      });
    }

    next();
  };
};

 
const log_activity = async (action, userId, req) => {
  try {
    await activity_log.create({
      action,
      user: userId || null,
      ip_address: req.ip,
      user_agent: req.headers["user-agent"] || null,
    });
  } catch (e) {
    console.log("Logging failed:", e.message);
  }
};

module.exports = {
  generate_token,
  protect,
  authorize,
  log_activity,
};