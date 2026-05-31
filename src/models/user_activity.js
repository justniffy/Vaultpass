const mongoose = require("mongoose");

const activity_log_schema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      enum: [
        "FAILED_LOGIN",
        "FORBIDDEN_ACCESS",
        "ACCOUNT_DELETED",
        "LOGIN_SUCCESS",
        "PROMOTION",
      ],
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    ip_address: {
      type: String,
      required: true,
    },

    user_agent: {
      type: String,  
      default: null,
    },

    meta_data: {
      type: Object,  
      default: {},
    },

    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    versionKey: false,
  }
);
const activity_log = mongoose.model("activity_log", activity_log_schema);

module.exports = activity_log;