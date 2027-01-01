import { formatIdr } from "@/data/pricing";

export type SaveMode = "share" | "download" | "screenshot";

export function isPhone() {
  const { userAgent, maxTouchPoints } = navigator;
  return /Android|iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1);
}

export function qrSaveMode(): SaveMode {
  const { userAgent } = navigator;
  // Android in-app browsers (Instagram, Facebook) drop blob downloads without an error.
  if (/Android/.test(userAgent)) return /; wv\)|Instagram|FBAN|FBAV/.test(userAgent) ? "screenshot" : "download";
  // iOS downloads land in Files; payment apps read QR images from Photos, which only the share sheet reaches.
  return navigator.canShare?.({ files: [new File([""], "qris.png", { type: "image/png" })] }) ? "share" : "screenshot";
}

// The deadline is printed on the image because it stays in the gallery after the QR expires.
export async function qrisFile(qr: HTMLCanvasElement, amountIdr: number, expiresAt: string) {
  const size = qr.width;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = Math.round(size * 1.2);
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(qr, 0, 0);
  context.fillStyle = "#000";
  context.textAlign = "center";
  const time = new Date(expiresAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });
  context.font = `bold ${size * 0.055}px sans-serif`;
  context.fillText(`Orvix AI Plan, ${formatIdr(amountIdr)}`, size / 2, size * 1.05);
  context.font = `${size * 0.045}px sans-serif`;
  context.fillText(`Bayar sebelum ${time} WIB`, size / 2, size * 1.13);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  return blob && new File([blob], "qris-orvix-ai-plan.png", { type: "image/png" });
}

export function downloadFile(file: File) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}
