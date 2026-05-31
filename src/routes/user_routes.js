const express = require("express");

const {
  registeration,
  sign_in,
  get_profile,
  get_reports,
  delete_users,
  promote_user,
  public_message,
} = require("../controllers/user_control");

const { protect, authorize } = require("../utils/is_authen");

const router = express.Router();
 
router.get("/public/message", public_message);
router.post("/auth/register", registeration);
router.post("/auth/login", sign_in);
router.get("/user/profile", protect, get_profile);
 
router.get(
  "/moderator/reports",
  protect,
  authorize("moderator", "admin"),
  get_reports
);
 
router.delete( "/admin/user/:id",
  protect,
  authorize("admin"),
  delete_users
);

router.post("/admin/promote/:id",
  protect,
  authorize("admin"),
  promote_user
);

module.exports = router;