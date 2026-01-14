// File: backend/controllers/uploadRoutes.js
const express = require('express');
const path = require('path');
const router = express.Router();
const multer = require('multer');

// Define where to store the files
const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, 'uploads/'); // Files will be saved in an /uploads folder
    },
    filename(req, file, cb) {
        cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
    }
});

// Check file type (Only allow images)
function checkFileType(file, cb) {
    const filetypes = /jpg|jpeg|png/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);
    if (extname && mimetype) {
        return cb(null, true);
    } else {
        cb('Images only! (jpg, jpeg, png)');
    }
}

const upload = multer({
    storage,
    fileFilter: function (req, file, cb) {
        checkFileType(file, cb);
    }
});

router.post('/', upload.single('image'), (req, res) => {
    res.send(`/${req.file.path.replace(/\\/g, "/")}`);
});

module.exports = router;