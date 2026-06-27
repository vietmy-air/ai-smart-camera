const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Lưu ý: Thay URI này bằng MongoDB Atlas hoặc Local của bạn trong file .env
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/camera_ai_db', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;