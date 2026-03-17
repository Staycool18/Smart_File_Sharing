const AWS = require("aws-sdk");
const crypto = require("crypto");
const File = require("../models/file");

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION,
});

exports.uploadFile = async (req, res) => {
  try {
    const token = crypto.randomBytes(6).toString("hex");
    const key = `uploads/${token}-${req.file.originalname}`;

    await s3.upload({
      Bucket: process.env.S3_BUCKET,
      Key: key,
      Body: req.file.buffer,
      ContentType: req.file.mimetype,
    }).promise();

    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

    await File.create({
      token,
      fileName: req.file.originalname,
      storagePath: key,
      expiresAt,
      mode: "cloud",
    });

    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.downloadFile = async (req, res) => {
  try {
    const file = await File.findOne({ token: req.params.token });
    if (!file || file.expiresAt < new Date())
      return res.status(404).json({ error: "File not found or expired" });

    const stream = s3.getObject({
      Bucket: process.env.S3_BUCKET,
      Key: file.storagePath,
    }).createReadStream();

    res.setHeader("Content-Disposition", `attachment; filename="${file.fileName}"`);
    stream.pipe(res);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
