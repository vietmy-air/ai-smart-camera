const express = require('express');
const router = express.Router();
const { uploadMiddleware, handleUpload } = require('../controllers/uploadController');

// Route POST /api/upload
router.post('/upload', uploadMiddleware, handleUpload);

module.exports = router;