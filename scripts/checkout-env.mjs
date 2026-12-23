/** Gagalkan build produksi yang akan merilis checkout atau Pixel dalam keadaan mati. */
export function assertCheckoutEnv(env) {
  let gateway;
  try { gateway = new URL(env.VITE_GATEWAY_URL?.trim() ?? ""); } catch { /* Ditangani di bawah. */ }
  if (gateway?.protocol !== "https:") throw new Error("VITE_GATEWAY_URL kosong atau bukan URL https; checkout AI Plan akan mati. Isi di .env.cloudflare.");
  if (!/^\d+$/.test(env.VITE_META_PIXEL_ID ?? "")) throw new Error("VITE_META_PIXEL_ID kosong atau bukan angka; pembelian dari iklan tidak tercatat di Pixel. Isi di .env.cloudflare.");
}

export const requireCheckoutEnv = {
  name: "orvix-require-checkout-env",
  configResolved({ command, mode, env }) {
    if (command === "build" && (mode === "cloudflare" || process.env.VERCEL_ENV === "production")) assertCheckoutEnv(env);
  },
};
