# ai_engine/main.py
from fastapi import FastAPI, Request
import uvicorn
import cv2
import numpy as np
import base64
from ultralytics import YOLO

app = FastAPI()
# Tự động tải mô hình yolov8n.pt (bản nhẹ nhất, nhận diện được 80 class gồm: người, laptop, chai nước...)
model = YOLO("yolov8s.pt")

@app.post("/detect")
async def detect(request: Request):
    data = await request.json()
    base64_img = data['image']
    
    # 1. Giải mã Base64 từ Node.js gửi qua thành ảnh OpenCV
    if "," in base64_img:
        base64_img = base64_img.split(',')[1]
    
    img_data = base64.b64decode(base64_img)
    np_arr = np.frombuffer(img_data, np.uint8)
    img = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

    # 2. Đưa ảnh vào YOLO để nhận diện và tracking (cấp ID)
    results = model.track(img, persist=True, verbose=False)
    
    objects = []
    if results[0].boxes is not None and results[0].boxes.id is not None:
        boxes = results[0].boxes.xyxy.cpu().numpy()       # Tọa độ [x1, y1, x2, y2]
        track_ids = results[0].boxes.id.int().cpu().tolist() # ID của vật thể
        confs = results[0].boxes.conf.cpu().numpy()       # Độ tự tin (%)
        class_ids = results[0].boxes.cls.cpu().numpy()    # Mã class (VD: 0 là người, 39 là chai nước)
        names = results[0].names

        # 3. Format lại dữ liệu chuẩn bị gửi về Node.js
        for box, track_id, conf, cls_id in zip(boxes, track_ids, confs, class_ids):
            x1, y1, x2, y2 = box
            objects.append({
                "id": f"track_{track_id}",
                "name": names[int(cls_id)].capitalize(),
                "confidence": float(conf),
                "bbox": [int(x1), int(y1), int(x2-x1), int(y2-y1)] # Format [x, y, width, height]
            })
            
    return {"objects": objects}

if __name__ == "__main__":
    # Chạy AI Engine ở cổng 8000
    uvicorn.run(app, host="127.0.0.1", port=8000)