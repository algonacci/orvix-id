export const KBLI_PATH = "/kbli";
export const KBLI_API_PATH = "/api-store/kbli-indonesia";
export const KBLI_BLOG_PATH = "/blog/perbedaan-kbli-2020-dan-2025";

export const kbliSeo = {
  title: "KBLI 2025: Cari Kode Usaha 5 Digit dari BPS | Orvix",
  description: "Cari kode KBLI 2025 dari nama kegiatan usaha. Ada daftar untuk apotek, konstruksi, restoran, hotel, klinik, dan bidang lain, langsung dari publikasi BPS.",
  keyword: "kbli 2025, daftar kbli 2025",
  image: "/og/banner_kbli.webp",
};

/** Codes per search topic; titles always come from the BPS snapshot. */
export const kbliTopics = [
  { id: "apotek", name: "Apotek", codes: ["47721", "47722"], module: ["simklinik", "SIMKlinik", "mencatat stok obat dan penagihan apotek klinik"] },
  { id: "konstruksi", name: "Konstruksi", codes: ["41011", "41012", "41013", "41014", "41019", "42101"], module: ["purchasing", "Purchasing", "mengurus permintaan barang sampai tagihan vendor"] },
  { id: "perdagangan-eceran", name: "Perdagangan eceran", codes: ["47111", "47112", "47191", "47192"], module: ["pos", "PoS", "mencatat transaksi kasir dan stok toko"] },
  { id: "perdagangan-besar", name: "Perdagangan besar", codes: ["46901", "46902", "46339", "46738"], module: ["inventory", "Inventory", "memantau stok di beberapa gudang"] },
  { id: "event-organizer", name: "Event organizer", codes: ["82300", "68124", "77291"], module: ["event-ticketing", "Event Ticketing", "mengelola tiket, registrasi, dan check-in peserta"] },
  { id: "restoran", name: "Restoran dan kafe", codes: ["56101", "56102", "56303", "56210"], module: ["pos", "PoS", "mencatat pesanan dan pembayaran di kasir"] },
  { id: "percetakan", name: "Percetakan", codes: ["18111", "18112", "18113", "18120"], module: ["sales", "Sales", "melacak penawaran sampai pesanan selesai"] },
  { id: "hotel", name: "Hotel", codes: ["55101", "55102", "55103", "55104", "55105", "55106"], module: ["booking-engine", "Booking Engine", "menerima dan mengelola reservasi"] },
  { id: "outsourcing", name: "Outsourcing", codes: ["78200", "78101", "78109"], module: ["hris", "HRIS", "menyimpan data karyawan, kehadiran, dan cuti"] },
  { id: "klinik", name: "Klinik", codes: ["86105", "86104", "86201", "86202", "86203"], module: ["simklinik", "SIMKlinik", "mengelola pasien, rekam medis, dan penagihan"] },
  { id: "pendidikan", name: "Pendidikan dan kursus", codes: ["85102", "85202", "85312", "85316", "85402", "85595"], module: ["lms", "LMS", "membuat kuis dan memantau kemajuan peserta"] },
  { id: "ekspedisi", name: "Ekspedisi dan kurir", codes: ["49231", "52311", "53200"], module: ["inventory", "Inventory", "melacak barang yang masuk dan keluar gudang"] },
];
