// File: backend/routes/uploadRoutes.js
const express = require('express');
const path = require('path');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

const router = express.Router();

// Determine storage type from environment
const storageType = process.env.STORAGE_TYPE || 'local';

let storage;

if (storageType === 'cloudinary') {
  // Cloudinary configuration (reads CLOUDINARY_URL from .env)
  cloudinary.config();
  storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
      folder: 'vocomart_products',
      allowedFormats: ['jpg', 'jpeg', 'png', 'webp', 'mp4', 'mov', 'webm'],
      resource_type: 'auto'
    },
  });
} else {
  // Local disk storage (fallback)
  storage = multer.diskStorage({
    destination(req, file, cb) {
      cb(null, 'uploads/');
    },
    filename(req, file, cb) {
      cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
    },
  });
}

// File filter (same for both)
const fileFilter = (req, file, cb) => {
  const filetypes = /jpg|jpeg|png|webp|mp4|mov|webm|avi|mkv/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);
  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Images and videos only! (jpg, jpeg, png, webp, mp4, mov, webm)'));
  }
};

const { protect, admin } = require('../middleware/authMiddleware');

const upload = multer({ storage, fileFilter });

router.post('/', protect, admin, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No image uploaded' });
  }

  // Return the appropriate URL
  const imageUrl = storageType === 'cloudinary' 
    ? req.file.path                     // Cloudinary secure URL
    : `/${req.file.path.replace(/\\/g, '/')}`;  // Local relative path

  res.json({ imageUrl });
});

router.post('/proof', protect, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No image uploaded' });
  }

  const imageUrl = storageType === 'cloudinary' 
    ? req.file.path                     
    : `/${req.file.path.replace(/\\/g, '/')}`;

  res.json({ imageUrl });
});

module.exports = router;