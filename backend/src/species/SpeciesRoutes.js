const express = require("express");
const router = express.Router();
const SpeciesController = require('./SpeciesController');
const { ClerkExpressRequireAuth } = require("@clerk/clerk-sdk-node");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const uploadDir = path.join(__dirname, "..", "..", "images");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const timestamp = Date.now();
    const sanitizedOriginal = file.originalname.replace(
      /[^a-zA-Z0-9_.-]/g,
      "_"
    );
    cb(null, `${timestamp}-${sanitizedOriginal}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = ["image/jpeg", "image/png", "image/gif", "image/webp"];
  if (allowed.includes(file.mimetype)) cb(null, true);
  else cb(new Error("Invalid file type"));
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024, files: 10 },
});


// Get all species
router.get("/", ClerkExpressRequireAuth(), SpeciesController.getAll);
router.get('/with-diet-specs', ClerkExpressRequireAuth(), SpeciesController.getAllWithDietSpecs);


// Get species by ID
router.get("/:id", ClerkExpressRequireAuth(), SpeciesController.getById);

// Create new species
router.post(
  "/",
  ClerkExpressRequireAuth(),
  upload.array("images", 10),
  SpeciesController.create
);

// Update species
router.put("/:id", ClerkExpressRequireAuth(), SpeciesController.update);

// Delete species
router.delete("/:id", ClerkExpressRequireAuth(), SpeciesController.delete);

module.exports = router;
