import { useState } from 'react';
import { generateFilename } from '../utils/helpers';

const ImagePreview = ({ imageSrc, onRetake }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null); // { type: 'success' | 'error', message: string }

  const handleDownload = () => {
    const filename = generateFilename();
    const link = document.createElement('a');
    link.href = imageSrc;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleUpload = async () => {
    setIsUploading(true);
    setUploadStatus(null);
    const filename = generateFilename();

    try {
      // 1. Chuyển đổi Base64 (DataURL) thành Blob
      const response = await fetch(imageSrc);
      const blob = await response.blob();

      // 2. Tạo FormData
      const formData = new FormData();
      formData.append('photo', blob, filename);

      // 3. Gửi Fetch API lên Backend
      const apiRes = await fetch('http://localhost:5000/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await apiRes.json();

      if (data.success) {
        setUploadStatus({ type: 'success', message: `Upload thành công! Lưu tại: ${data.path}` });
      } else {
        throw new Error(data.message || 'Lỗi từ server');
      }
    } catch (error) {
      setUploadStatus({ type: 'error', message: `Lỗi upload: ${error.message}` });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex flex-col items-center w-full animate-fade-in">
      <h2 className="text-xl font-semibold mb-4 text-slate-200">Ảnh vừa chụp</h2>
      
      <div className="relative w-full max-w-[640px] bg-black rounded-lg overflow-hidden border border-slate-600 mb-6">
        <img src={imageSrc} alt="Captured" className="w-full h-auto block" />
      </div>

      {uploadStatus && (
        <div className={`w-full max-w-[640px] p-3 rounded mb-4 text-center ${
          uploadStatus.type === 'success' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500' : 'bg-red-500/20 text-red-400 border border-red-500'
        }`}>
          {uploadStatus.message}
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-4 w-full">
        <button 
          onClick={onRetake}
          className="bg-slate-600 hover:bg-slate-500 text-white px-6 py-2 rounded-lg font-medium transition-colors"
        >
          Chụp lại
        </button>
        
        <button 
          onClick={handleDownload}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
        >
          Tải ảnh xuống
        </button>
        
        <button 
          onClick={handleUpload}
          disabled={isUploading}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {isUploading ? (
            <>
              <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
              Đang Upload...
            </>
          ) : (
            'Upload lên Server'
          )}
        </button>
      </div>
    </div>
  );
};

export default ImagePreview;