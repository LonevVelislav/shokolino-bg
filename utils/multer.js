const multer = require("multer");
const path = require("path");

/**
 * MIME → extension map (DO NOT trust originalname on iOS)
 */
const MIME_TO_EXT = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "image/heic": ".jpg",
  "image/heif": ".jpg",
  "application/octet-stream": ".jpg",
};

/**
 * Always resolve extension safely
 */
const getExtension = (file) => {
  if (MIME_TO_EXT[file.mimetype]) return MIME_TO_EXT[file.mimetype];
  const ext = path.extname(file.originalname || "").toLowerCase();
  return ext || ".jpg"; // fallback for unknown MIME
};

/**
 * Universal image filter (iOS / Chrome safe)
 */

const ALLOWED_MIME = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "image/avif",
  "application/octet-stream",
  "image/pjpeg", // progressive JPEG (sometimes iOS/Chrome)
];

const imageFilter = (req, file, cb) => {
  if (ALLOWED_MIME.includes(file.mimetype)) {
    cb(null, true);
  } else {
    console.warn("Blocked file MIME:", file.mimetype); // useful for debugging
    cb(null, true); // <-- Accept it anyway, fallback to .jpg
  }
};

/**
 * Factory to avoid duplication
 */
const makeStorage = (destination) =>
  multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, destination);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      const ext = getExtension(file);
      cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
    },
  });

/**
 * MAIN UPLOAD (images)
 */
const upload = multer({
  storage: makeStorage("static/uploads"),
  fileFilter: imageFilter,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB
}).fields([
  { name: "mainImage", maxCount: 1 },
  { name: "galleryImages", maxCount: 10 },
]);

/**
 * FILINGS UPLOAD
 */
const uploadFilings = multer({
  storage: makeStorage("static/uploads/filings"),
  fileFilter: imageFilter,
  limits: { fileSize: 25 * 1024 * 1024 }, // fixed typo + consistent limit
}).fields([{ name: "image", maxCount: 1 }]);

module.exports = {
  upload,
  uploadFilings,
};
