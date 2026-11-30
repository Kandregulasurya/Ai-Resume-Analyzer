const multer = require("multer");

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    const isPdfMime = file.mimetype === "application/pdf";
    const isPdfExtension = /\.pdf$/i.test(file.originalname || "");

    if (isPdfMime || isPdfExtension) {
      return cb(null, true);
    }

    const error = new Error("Only PDF files are supported.");
    error.code = "INVALID_FILE_TYPE";
    return cb(error);
  },
});

module.exports = upload;
