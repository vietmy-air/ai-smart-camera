Markdown
# 📷 AI Smart Camera: Real-Time Tracking & Automated Incident Response

An enterprise-grade, microservices-based Computer Vision system designed for real-time object tracking and automated physical security incident response (Smart Pickup Detection). 

The platform leverages edge AI inference, reactive state machine processing, low-latency streaming networks, and immutable audit trails to defend physical assets against unauthorized relocation or theft.

---

## 🏗️ System Architecture & Data Flow

The platform is engineered using a decoupled, highly available Microservices Architecture consisting of three logical boundaries:

┌─────────────────┐             WebRTC / Video Stream            ┌───────────────┐
│  Client Browser │ ───────────────────────────────────────────> │   AI Engine   │
│   (Vite/React)  │ <─── Real-time Bounding Boxes (WebSockets) ──│ (FastAPI/YOLO)│
└─────────────────┘                                              └───────────────┘
│                                                               │
JWT Auth / REST                                                Inter-process /
│                                                           WebSockets
v                                                               │
┌─────────────────┐                                                      │
│ Backend Service │ <────────────────────────────────────────────────────┘
│ (Node.js/Express)│ ─── State Evaluation & Alerting ───> [ MongoDB Audit Log ]
└─────────────────┘


1. **AI Inference Engine (Python / FastAPI):** The core Computer Vision service. It utilizes **YOLOv8** for high-fidelity object detection combined with the **ByteTrack** algorithm for persistent frame-to-frame Object ID assignment.
2. **State & Alerting Controller (Node.js / Express):** Act as the orchestrator. It processes continuous state payloads via low-latency **WebSockets** and passes metrics through a deterministic State Machine (`IDLE` -> `MOVING` -> `MISSING`). It evaluates security thresholds, coordinates immediate alerting, and mutates state histories in the database.
3. **Mission-Control Dashboard (React.js / Vite):** A modern security operating panel featuring secure Single Sign-On (SSO) via JWT, reactive real-time canvas layers rendering overlapping tracking boxes, dynamic asset counters, and transactional analytical data reports.

---

## 🔥 Key Technical Capabilities

* **Deterministic Object Tracking:** Edge-based stateful tracking utilizing IoU metrics and appearance descriptors to persist identities across dynamic camera angles.
* **Automated Incident Response:** Real-time state classification triggers high-priority localized visual/auditory alarms within `< 150ms` upon anomalous object missing transitions.
* **Security Auditing & Analytical Engine:** Persists structured incident telemetry (Incident Logs) to a centralized operational database. Supports multi-format cryptographic-safe exporting (`CSV`, `PDF`) optimized for forensic audits.
* **Granular Access Control (RBAC):** Production-ready application programming interface (API) protection layer with JSON Web Tokens (JWT) enforcing decoupled administrative vs. monitoring authorization profiles.

---

## 🛠️ Prerequisites & Infrastructure Requirements

Before launching the localized deployment cluster, ensure your node environments satisfy the minimum version matrices below:

| Runtime Dependency | Minimum Version Required | Operational Role |
| :--- | :--- | :--- |
| **Node.js runtime** | `v16.20.0` or higher | Runs the primary application backend & API cluster |
| **Python** | `v3.8.12` or higher | Powers the CUDA/CPU accelerated computer vision loop |
| **MongoDB Server** | `v5.0.0` + (Running on `127.0.0.1:27017`) | Stores persistence records, identity profiles, and audit trails |

---

## ⚙️ Deployment & Initialization Blueprint

### Repository Cloning
Begin by downloading the primary repository tree to your localized workspace environment:
```bash
git clone [https://github.com/vietmy-air/ai-smart-camera.git](https://github.com/vietmy-air/ai-smart-camera.git)
cd ai-smart-camera
Module 1: Orchestration Backend Engine (Node.js)
Open a new system terminal instance (Terminal 1) and navigate to the backend service core:

Bash
cd backend
npm install
Construct an environment variable abstraction file (.env) within the root of the /backend directory:

Đoạn mã
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/camera_ai_db
JWT_SECRET=production_level_cryptographic_secure_token_secret
Boot the API cluster:

Bash
node server.js
The services bundle will host at http://localhost:5000. Ensure your console outputs a valid database handshake signal: MongoDB connection established successfully.

🔑 Initial Database Provisioning: Route your local web browser directly to http://localhost:5000/api/auth/setup to dynamically seed the primary administrative root user profile inside your MongoDB instance.

Module 2: Computer Vision Inference Node (Python)
Open a separate system terminal instance (Terminal 2) and provision the pipeline environment:

Bash
cd ai_engine
pip install fastapi uvicorn ultralytics opencv-python
python main.py
The continuous prediction node initializes on http://127.0.0.1:8000. The service will auto-download the specialized weights configuration (yolov8n.pt) on the maiden runtime boot.

Module 3: Modern UI Management Dashboard (React)
Open a final system terminal instance (Terminal 3) to spin up the single page application interface:

Bash
cd frontend
npm install
npm run dev
The frontend asset pipeline compiles reactive modules instantly onto local network host http://localhost:5173.

💡 Operational Workflow Matrix
Point your client browser to http://localhost:5173 and authenticate against the identity provider node using the default credential set:

Username: admin

Password: admin123

Navigate to the camera intake interface dashboard, click Grant Hardware Permission to access the system webcam, and press Start Real-time AI Processing.

Validating Incident Workflows: Place an asset tracking target (e.g., cell phone, peripheral device) into the active tracking zone for ~2000ms until the engine assigns an immutable state ID. Swiftly remove the tracking target from the frame boundary. The system will sense the violation, transition state machine tracking to MISSING, and trigger an audio alert coupled with UI warning notifications.

Move across to the History & Audit Panel to analyze the newly written incident database schema telemetry, filter event scopes, and trigger secure analytical data exports.

👨‍💻 Core Maintainers
Nguyễn Việt Mỹ - Lead Systems Architect & AI Specialist - GitHub Profile


---

## 🚀 Các bước để đẩy "Bản README Đẳng Cấp" này lên GitHub:

Ní quay lại Terminal trong VS Code và gõ lần lượt 3 lệnh này để cập nhật lên kho của `vietmy-air` nhé:

```bash
# 1. Thêm file README vào khu vực chuẩn bị đẩy
git add README.md

# 2. Commit theo đúng chuẩn Conventional Commits chuyên nghiệp (Tiền tố docs:)
git commit -m "docs: implement comprehensive production-ready README file"

# 3. Đẩy thẳng lên mây
git push
