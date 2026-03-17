const express = require("express");
const router = express.Router();
const multer = require("multer");
const { uploadFile, downloadFile } = require("../controller/fileController");

const upload = multer({ storage: multer.memoryStorage() });

router.post("/upload", upload.single("file"), uploadFile);
router.get("/download/:token", downloadFile);

module.exports = router;
