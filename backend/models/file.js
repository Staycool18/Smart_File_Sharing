const mongoose = require("mongoose");

const fileSchema = new mongoose.Schema({
  token: { type: String, required: true },
  fileName: String,
  storagePath: String, // S3 or Firebase URL
  expiresAt: Date,
  mode: String, // "webrtc" or "cloud"
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("File", fileSchema);