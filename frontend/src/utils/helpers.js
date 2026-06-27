// Hàm tạo tên file theo định dạng: photo_yyyyMMdd_HHmmss.png
export const generateFilename = () => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const MM = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const HH = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  
  return `photo_${yyyy}${MM}${dd}_${HH}${mm}${ss}.png`;
};

// Hàm định dạng thời gian cho Watermark
export const getWatermarkTime = () => {
  const now = new Date();
  return now.toLocaleString('vi-VN');
};