const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const aiTrackingService = require('./services/aiService');
const User = require('./models/User');
const History = require('./models/History');
const { protect } = require('./middlewares/authMiddleware');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

// =====================
// MIDDLEWARE
// =====================
app.use(cors());
app.use(express.json());

// =====================
// KẾT NỐI MONGODB
// =====================
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ai_tracking')
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB error:', err));

// =====================
// AUTH ROUTES
// =====================

// --- MOCK TÀI KHOẢN ADMIN ĐỂ TEST ---
app.get('/api/auth/setup', async (req, res) => {
  try {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);
    await User.create({ username: 'admin', password: hashedPassword, role: 'Admin' });
    res.send('Tạo tài khoản admin thành công');
  } catch (err) {
    res.status(500).json({ message: 'Lỗi khi tạo tài khoản', error: err.message });
  }
});

// --- API LOGIN ---
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });

    if (user && (await bcrypt.compare(password, user.password))) {
      const token = jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET || 'super_secret_key',
        { expiresIn: '1d' }
      );
      res.json({ _id: user._id, username: user.username, role: user.role, token });
    } else {
      res.status(401).json({ message: 'Sai tài khoản hoặc mật khẩu' });
    }
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
});

// =====================
// HISTORY ROUTES
// =====================

// --- API HISTORY (Có Search, yêu cầu đăng nhập) ---
app.get('/api/history', protect, async (req, res) => {
  const { search } = req.query;
  let query = {};

  if (search) {
    query.objectName = { $regex: search, $options: 'i' };
  }

  try {
    const histories = await History.find(query).sort({ createdAt: -1 });
    res.json(histories);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi khi lấy dữ liệu lịch sử' });
  }
});

// =====================
// SOCKET.IO — AI STREAM
// =====================
io.on('connection', (socket) => {
  console.log(`🔌 Client connected: ${socket.id}`);

  socket.on('stream_frame', async (frameData) => {
    try {
      // Thêm await vì processFrame giờ là async
      const result = await aiTrackingService.processFrame(frameData);

      socket.emit('detection_result', {
        objects: result.activeObjects,
        counter: result.counter,
        events: result.events,
        timestamp: Date.now()
      });

    } catch (error) {
      console.error('Lỗi khi xử lý frame:', error);
    }
  });

  socket.on('disconnect', () => {
    console.log(`❌ Client disconnected: ${socket.id}`);
  });
});

// =====================
// KHỞI ĐỘNG SERVER
// =====================
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
});