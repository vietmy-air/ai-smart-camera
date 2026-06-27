
import { useState, useEffect, useRef, useCallback } from 'react';
import io from 'socket.io-client';
import { toast } from 'react-hot-toast';
import { ObjectCounter, Checklist } from './AIWidgets';

const Camera = () => {
  const videoRef = useRef(null);
  const hiddenCanvasRef = useRef(null);
  const overlayCanvasRef = useRef(null);
  
  const [stream, setStream] = useState(null);
  const [devices, setDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isStreamingToAI, setIsStreamingToAI] = useState(false);
  const [aiCounter, setAiCounter] = useState({});

  // Các State phục vụ tính năng vẽ Vùng Bảo Vệ (ROI)
  const [roi, setRoi] = useState(null); // Lưu tọa độ {x, y, width, height}
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });

  const socketRef = useRef(null);
  const streamIntervalRef = useRef(null);
  const audioRef = useRef(new Audio('/beep.mp3'));
  const latestObjectsRef = useRef([]); // Giữ danh sách vật thể mới nhất để vẽ đè liên tục

  // 1. Lấy danh sách camera
  useEffect(() => {
    const getDevices = async () => {
      try {
        const deviceInfos = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = deviceInfos.filter(device => device.kind === 'videoinput');
        setDevices(videoDevices);
        if (videoDevices.length > 0) setSelectedDeviceId(videoDevices[0].deviceId);
      } catch (err) {
        console.error(err);
      }
    };
    getDevices();
  }, []);

  // 2. Thiết lập Socket.io connection
  useEffect(() => {
    socketRef.current = io('http://localhost:5000');

    socketRef.current.on('detection_result', (data) => {
      latestObjectsRef.current = data.objects || [];
      // Vẽ đồng thời cả vật thể AI nhận diện và vùng ROI người dùng đang vẽ
      drawAll(latestObjectsRef.current, roi);

      if (data.counter) setAiCounter(data.counter);

      if (data.events && data.events.length > 0) {
        data.events.forEach(event => {
          if (event.type === 'PICKUP') {
            toast.error(`🚨 ALERT: ${event.message}`, {
              duration: 5000,
              style: { background: '#ef4444', color: '#fff', fontWeight: 'bold' }
            });
            audioRef.current.play().catch(e => console.warn("Audio autoplay blocked", e));
          }
        });
      }
    });

    return () => {
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, [roi]);

  // 3. Khởi động Camera
  const startCamera = async () => {
    setIsLoading(true);
    if (stream) stopCamera();

    const constraints = {
      video: selectedDeviceId ? { deviceId: { exact: selectedDeviceId } } : { width: 1280, height: 720 },
    };

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.onloadedmetadata = () => {
          const { videoWidth, videoHeight } = videoRef.current;
          if (hiddenCanvasRef.current) {
            hiddenCanvasRef.current.width = videoWidth;
            hiddenCanvasRef.current.height = videoHeight;
          }
          if (overlayCanvasRef.current) {
            overlayCanvasRef.current.width = videoWidth;
            overlayCanvasRef.current.height = videoHeight;
          }
        };
      }
    } catch (err) {
      console.error("Camera Error:", err);
      toast.error("Không thể kết nối tới Camera!");
    } finally {
      setIsLoading(false);
    }
  };

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    stopAIStream();
  }, [stream]);

  // 4. Đẩy khung hình lên Server liên tục
  const startAIStream = () => {
    if (!videoRef.current || !hiddenCanvasRef.current) return;
    setIsStreamingToAI(true);

    const FPS = 15;
    const interval = 1000 / FPS;

    streamIntervalRef.current = setInterval(() => {
      const video = videoRef.current;
      const canvas = hiddenCanvasRef.current;
      const context = canvas.getContext('2d');

      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const frameData = canvas.toDataURL('image/jpeg', 0.4);
      
      if (socketRef.current) {
        socketRef.current.emit('stream_frame', frameData);
      }
    }, interval);
    toast.success("🤖 Hệ thống AI Realtime đã kích hoạt!");
  };

  const stopAIStream = () => {
    setIsStreamingToAI(false);
    if (streamIntervalRef.current) clearInterval(streamIntervalRef.current);
    const canvas = overlayCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  // ➡️ XỬ LÝ TOÁN HỌC KÉO THẢ CHUỘT ĐỂ VẼ VÙNG BẢO VỆ (ROI)
  const getCanvasMousePos = (e) => {
    const canvas = overlayCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    
    // Ánh xạ tỷ lệ kích thước hiển thị CSS sang độ phân giải thực của Camera
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  };

  const handleMouseDown = (e) => {
    if (!isStreamingToAI) return;
    const pos = getCanvasMousePos(e);
    setIsDrawing(true);
    setStartPos(pos);
    setRoi({ x: pos.x, y: pos.y, width: 0, height: 0 });
  };

  const handleMouseMove = (e) => {
    if (!isDrawing || !roi) return;
    const pos = getCanvasMousePos(e);
    
    const currentRoi = {
      x: startPos.x,
      y: startPos.y,
      width: pos.x - startPos.x,
      height: pos.y - startPos.y
    };
    
    setRoi(currentRoi);
    drawAll(latestObjectsRef.current, currentRoi);
  };

  const handleMouseUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);

    if (roi && (Math.abs(roi.width) > 20 && Math.abs(roi.height) > 20)) {
      // Vì ảnh camera bị lật ngược (scaleX(-1)), ta phải lật ngược trục X của ROI trước khi gửi lên AI băm dữ liệu gốc
      const canvas = overlayCanvasRef.current;
      const normalizedX = roi.width > 0 ? roi.x : roi.x + roi.width;
      const normalizedWidth = Math.abs(roi.width);
      
      const rawRoiForAI = {
        x: canvas.width - normalizedX - normalizedWidth,
        y: roi.height > 0 ? roi.y : roi.y + roi.height,
        width: normalizedWidth,
        height: Math.abs(roi.height)
      };

      // Phát tín hiệu gửi tọa độ vàng lên server
      if (socketRef.current) {
        socketRef.current.emit('set_roi', rawRoiForAI);
        toast.success("🔒 Đã thiết lập và đồng bộ Vùng Bảo Vệ thành công!");
      }
    }
  };

  const clearROI = () => {
    setRoi(null);
    if (socketRef.current) {
      socketRef.current.emit('set_roi', null);
      toast.custom("🔓 Đã hủy bỏ vùng bảo vệ.");
    }
    drawAll(latestObjectsRef.current, null);
  };

  // 🎨 HÀM VẼ ĐỒNG THỜI CẢ AI BOUNDING BOX VÀ KHUNG ROI GƯƠNG
  const drawAll = (objects, currentRoi) => {
    const canvas = overlayCanvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;
    const ctx = canvas.getContext('2d');

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. Vẽ các vật thể AI tìm được
    objects.forEach(obj => {
      let [x, y, width, height] = obj.bbox;
      x = canvas.width - x - width; // Lật ngược X khớp hiệu ứng gương

      const isPerson = obj.name.toLowerCase() === 'person';
      const boxColor = isPerson ? '#3b82f6' : '#10b981';

      ctx.strokeStyle = boxColor;
      ctx.lineWidth = isPerson ? 2 : 4;
      ctx.strokeRect(x, y, width, height);

      const text = `${obj.name} ${Math.round(obj.confidence * 100)}%`;
      ctx.font = 'bold 18px Inter, sans-serif';
      const textWidth = ctx.measureText(text).width;
      
      ctx.fillStyle = boxColor;
      ctx.fillRect(x, y - 28, textWidth + 12, 28);

      ctx.fillStyle = '#ffffff';
      ctx.fillText(text, x + 6, y - 8);
    });

    // 2. Vẽ Vùng bảo vệ ROI nét đứt màu đỏ rực rỡ nếu có
    if (currentRoi) {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 4]); // Tạo nét đứt
      ctx.strokeRect(currentRoi.x, currentRoi.y, currentRoi.width, currentRoi.height);
      ctx.setLineDash([]); // Reset lại nét liền

      // Gắn nhãn cho vùng ROI
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(currentRoi.x, currentRoi.y, 140, 25);
      ctx.fillStyle = '#ffffff';
      ctx.font = '12px Inter, sans-serif';
      ctx.fillText("🛡️ VÙNG BẢO VỆ ROI", currentRoi.x + 5, currentRoi.y + 17);
    }
  };

  return (
    // Grid Layout rộng rãi chuẩn rạp phim
    <div className="flex flex-col lg:flex-row gap-4 w-full bg-slate-900 p-2 rounded-xl text-white">
      
      {/* KHU VỰC CAMERA KHỔ LỚN (Cột Trái - Tự động bung to theo chiều rộng) */}
      <div className="flex-[3] flex flex-col items-center bg-slate-950 p-2 rounded-lg border border-slate-800 justify-center">
        
        {/* KHUNG CHỨA THÔNG MINH: Bỏ aspect-video, tự động co giãn theo webcam */}
        <div className="relative w-full bg-black rounded-lg overflow-hidden border-2 border-slate-700 shadow-2xl flex items-center justify-center group">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className={`w-full h-auto block`} // Bung hết 100% chiều rộng, chiều cao tự động theo ảnh gốc
            style={{ transform: 'scaleX(-1)' }} // Lật gương cho bồ dễ nhìn
          />
          <canvas
            ref={overlayCanvasRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            className={`absolute top-0 left-0 w-full h-full z-10 ${isStreamingToAI ? 'cursor-crosshair' : 'cursor-default'}`}
            // Canvas phủ khít 100% lên video, giúp kéo thả chuột vẽ ROI chuẩn từng milimet
          />
          {!stream && (
            <div className="text-slate-500 text-center p-20">
              <p className="text-lg font-medium">Camera đang tắt</p>
              <p className="text-sm text-slate-600">Bấm nút Khởi Động phía bên phải để bắt đầu</p>
            </div>
          )}
        </div>
      </div>

      {/* TẬP HỢP WIDGETS & ĐIỀU KHIỂN BÊN PHẢI (Cột Phải - Giữ nguyên) */}
      <div className="flex-[1] min-w-[320px] flex flex-col gap-4 bg-slate-800 p-4 rounded-lg overflow-y-auto max-h-[85vh]">
        
        {/* Nhóm nút bấm điều khiển hệ thống */}
        <div className="bg-slate-700 p-3 rounded-lg flex flex-col gap-3 border border-slate-600">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">🎛️ Bảng Điều Khiển</h3>
          
          {!stream ? (
            <button onClick={startCamera} disabled={isLoading} className="w-full bg-blue-600 hover:bg-blue-700 transition text-white py-2.5 rounded-lg font-semibold shadow-lg">
              {isLoading ? 'Đang kết nối...' : '🔌 Bật Camera'}
            </button>
          ) : (
            <button onClick={stopCamera} className="w-full bg-red-600 hover:bg-red-700 transition text-white py-2.5 rounded-lg font-semibold">
              🛑 Tắt Camera
            </button>
          )}

          {stream && (
            <>
              {!isStreamingToAI ? (
                <button onClick={startAIStream} className="w-full bg-purple-600 hover:bg-purple-700 transition text-white py-2.5 rounded-lg font-semibold flex items-center justify-center gap-2 animate-pulse">
                  🚀 Kích Hoạt AI Mắt Thần
                </button>
              ) : (
                <button onClick={stopAIStream} className="w-full bg-orange-600 hover:bg-orange-700 transition text-white py-2.5 rounded-lg font-semibold">
                  ⏸️ Tạm Dừng Quét AI
                </button>
              )}
            </>
          )}

          {roi && (
            <button onClick={clearROI} className="w-full bg-slate-600 hover:bg-slate-500 text-red-400 py-1.5 rounded-md text-xs font-medium border border-red-900/30">
              🗑️ Xóa Vùng Bảo Vệ ROI
            </button>
          )}
        </div>

        {isStreamingToAI && !roi && (
          <div className="text-center text-xs text-amber-400 bg-amber-950/40 p-2 rounded border border-amber-800/30 animate-bounce">
            💡 Mẹo: Nhấn giữ chuột và kéo trực tiếp trên khung Camera để khoanh vùng bảo vệ đồ vật!
          </div>
        )}

        <ObjectCounter counter={aiCounter} />
        <Checklist counter={aiCounter} />
      </div>

      <canvas ref={hiddenCanvasRef} className="hidden" />
    </div>
  );
};

export default Camera;