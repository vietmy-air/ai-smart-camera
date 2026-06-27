// backend/services/aiService.js

const History = require('../models/History');

class AITrackingService {
  constructor() {
    this.activeObjects = new Map();
    this.objectCounter = {};
  }

  async processFrame(frameData) {
    // Gọi Python AI Engine thật - Nhận diện toàn bộ bao gồm cả Person và Đồ vật
    const detectedObjects = await this.callYOLOModel(frameData);

    const currentTime = Date.now();
    const currentFrameIds = new Set();
    const events = [];

    // 1. Cập nhật trạng thái Tracking và Đếm số lượng
    detectedObjects.forEach(obj => {
      currentFrameIds.add(obj.id);

      if (!this.activeObjects.has(obj.id)) {
        // Vật thể mới xuất hiện
        this.activeObjects.set(obj.id, {
          ...obj,
          status: 'IDLE',
          lastSeen: currentTime,
          initialPosition: obj.bbox
        });

        // Tăng Object Counter
        this.objectCounter[obj.name] =
          (this.objectCounter[obj.name] || 0) + 1;

      } else {
        // Vật thể cũ -> cập nhật vị trí
        const existingObj = this.activeObjects.get(obj.id);

        existingObj.bbox = obj.bbox;
        existingObj.lastSeen = currentTime;

        const [oldX, oldY] = existingObj.initialPosition;
        const [newX, newY] = obj.bbox;

        const distance = Math.sqrt(
          Math.pow(newX - oldX, 2) +
          Math.pow(newY - oldY, 2)
        );

        if (distance > 50) {
          existingObj.status = 'MOVING';
        }
      }
    });

    // 2. Smart Pickup Detection
    for (const [id, obj] of this.activeObjects.entries()) {

      if (!currentFrameIds.has(id)) {

        const timeSinceLastSeen = currentTime - obj.lastSeen;

        if (timeSinceLastSeen > 1000) {

          if (obj.status === 'MOVING') {

            const eventMsg = `Vật thể ${obj.name} đã được lấy!`;

            events.push({
              type: 'PICKUP',
              message: eventMsg,
              objectData: obj
            });

            // ===== Lưu History vào MongoDB =====
            History.create({
              trackingId: id,
              objectName: obj.name,
              confidence: obj.confidence,
              status: 'picked_up',
              timeDetected: obj.lastSeen,
              timePickedUp: Date.now()
            }).catch(err =>
              console.error("Lỗi lưu History:", err)
            );
          }

          // Giảm Counter
          this.objectCounter[obj.name] = Math.max(
            0,
            this.objectCounter[obj.name] - 1
          );

          // Xóa khỏi bộ nhớ
          this.activeObjects.delete(id);
        }
      }
    }

    // Trả dữ liệu về Frontend
    return {
      activeObjects: Array.from(this.activeObjects.values()),
      counter: this.objectCounter,
      events
    };
  }

  // Gọi sang Python AI Engine (cổng 8000) để lấy kết quả YOLO thật
  async callYOLOModel(frameData) {
    try {
      const response = await fetch('http://127.0.0.1:8000/detect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: frameData })
      });

      const data = await response.json();
      return data.objects; // Mảng chứa các object do YOLO thật trả về
    } catch (error) {
      console.error("Lỗi khi kết nối với AI Python Engine:", error.message);
      return [];
    }
  }
}

module.exports = new AITrackingService();