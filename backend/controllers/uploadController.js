const multer = require('multer');
const path = require('path');

// Cấu hình Multer để lưu trữ file
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    // Lấy tên file do frontend gửi lên, nếu không có thì tạo mới
    const ext = path.extname(file.originalname) || '.png';
    const filename = file.originalname || `uploaded_${Date.now()}${ext}`;
    cb(null, filename);
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // Giới hạn 10MB
});

const uploadMiddleware = upload.single('photo');

const handleUpload = (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Không tìm thấy file' });
    }

    res.status(200).json({
      success: true,
      filename: req.file.filename,
      path: `/uploads/${req.file.filename}`,
      message: 'Upload thành công!'
    });
  } catch (error) {
    console.error('Lỗi upload:', error);
    res.status(500).json({ success: false, message: 'Lỗi server khi upload file' });
  }
};

module.exports = { uploadMiddleware, handleUpload };