const MAX_BYTES = 256 * 1024;
const MAX_DIMENSION = 512;
const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp"];

export function validateLogoFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return "지원하지 않는 파일 형식입니다.";
  }
  if (file.size > MAX_BYTES) {
    return "파일 크기는 256KB 이하여야 합니다.";
  }
  return null;
}

export async function toDataUrl(file: File): Promise<string> {
  const dataUrl = await readFile(file);
  const image = await loadImage(dataUrl);
  if (image.width <= MAX_DIMENSION && image.height <= MAX_DIMENSION) {
    return dataUrl;
  }

  const ratio = Math.min(MAX_DIMENSION / image.width, MAX_DIMENSION / image.height);
  const width = Math.round(image.width * ratio);
  const height = Math.round(image.height * ratio);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    return dataUrl;
  }
  context.drawImage(image, 0, 0, width, height);
  return canvas.toDataURL("image/webp", 0.9);
}

function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("파일 읽기 실패"));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("이미지 로드 실패"));
    image.src = src;
  });
}
