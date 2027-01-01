import { useEffect, useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Download } from "lucide-react";
import type { Checkout } from "@/lib/aiCheckout";
import { downloadFile, qrisFile, qrSaveMode } from "@/lib/qrisImage";

const firstStep = {
  share: "Tekan Simpan QR, lalu pilih Simpan Gambar.",
  download: "Tekan Simpan QR. Gambarnya masuk ke folder Download.",
  screenshot: "Screenshot halaman ini. Pastikan seluruh QR terlihat.",
};

export default function QrisPhonePay({ checkout, buttonClass }: { checkout: Checkout; buttonClass: string }) {
  const { qrisPayload, amountIdr, expiresAt } = checkout;
  const qr = useRef<HTMLCanvasElement>(null);
  const [supported] = useState(qrSaveMode);
  const [file, setFile] = useState<File | null>(null);
  const [failed, setFailed] = useState(false);
  const [saved, setSaved] = useState(false);
  const mode = failed ? "screenshot" : supported;

  useEffect(() => {
    if (!qr.current || supported === "screenshot") return;
    let disposed = false;
    setSaved(false);
    qrisFile(qr.current, amountIdr, expiresAt).then((next) => {
      if (disposed) return;
      setFile(next); setFailed(!next);
    }, () => { if (!disposed) setFailed(true); });
    return () => { disposed = true; };
  }, [supported, qrisPayload, amountIdr, expiresAt]);

  async function save() {
    if (!file) return;
    try {
      if (mode === "share") await navigator.share({ files: [file] });
      else { downloadFile(file); setSaved(true); }
    } catch (error) {
      if ((error as DOMException).name !== "AbortError") setFailed(true);
    }
  }

  return <div className="mt-5">
    <QRCodeCanvas ref={qr} value={qrisPayload} size={720} marginSize={4} hidden />
    {mode !== "screenshot" && <button type="button" onClick={save} disabled={!file} className={buttonClass}><Download className="mr-2 inline" size={18} aria-hidden="true" />Simpan QR</button>}
    {saved && <p role="status" className="mt-3 text-sm text-primary">QR sudah disimpan. Lanjut ke aplikasi pembayaran.</p>}
    <ol className="mt-5 list-decimal space-y-2 pl-5 text-left text-sm leading-6 text-text-secondary marker:font-bold marker:text-primary">
      <li>{firstStep[mode]}</li>
      <li>Buka e-wallet atau m-banking, pilih bayar QRIS, lalu ambil QR dari galeri.</li>
      <li>Setelah membayar, kembali ke halaman ini. Statusnya berubah sendiri.</li>
    </ol>
  </div>;
}
