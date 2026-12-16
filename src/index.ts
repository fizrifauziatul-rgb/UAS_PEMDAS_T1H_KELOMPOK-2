// APLIKASI RESERVASI TIKET KONSER
// PROJECT UAS SEMESTER 1
import * as readline from 'readline';

// TIPE DATA  DAN KONSTANTA
type Kategori= "VIP" | "FESTIVAL" | "REGULER"

interface Reservasi {
  id: string;
  namaPemesan: string;
  namaKonser: string;
  kategoriTiket: Kategori;
  jumlahTiket: number;
  hargaSatuan: number;
  totalBayar: number;
  sudahDibayar: boolean;
}

interface Konser {
  nama: string;
  hargaVIP: number;
  hargaFestival: number;
  hargaReguler: number;
}

// Daftar konser beserta harga tiketnya (tambah konser baru cukup di sini)
const DAFTAR_KONSER: Konser[] = [
  { nama: "Cooltura", hargaVIP: 300000, hargaFestival: 200000, hargaReguler: 100000 },
  { nama: "Pestapora", hargaVIP: 500000, hargaFestival: 350000, hargaReguler: 200000 },
  { nama: "Dprfestival", hargaVIP: 400000, hargaFestival: 250000, hargaReguler: 150000 },
];
const BATAS_DISKON_ROMBONGAN = 5;
const PERSEN_DISKON = 10;
const daftarReservasi: Reservasi[] = [];
let nomorBerikutnya: number = 1;

// ----- Pembaca input dari terminal -----


const antreanInput: string[] = [];
let penungguInput: ((teks: string) => void) | null = null;
let inputSelesai: boolean = false;
const pembaca = readline.createInterface({ input: process.stdin });

pembaca.on("line", (baris: string): void => {
  if (penungguInput !== null) {
    const kirim = penungguInput;
    penungguInput = null;
    kirim(baris);
  } else {
    antreanInput.push(baris);
  }
});

pembaca.on("close", (): void => {
  inputSelesai = true;
  if (penungguInput !== null) {
    console.log("\nInput ditutup. Program dihentikan.");
    process.exit(0);
  }
});


function tanya(pertanyaan: string): Promise<string> {
  process.stdout.write(pertanyaan);
  return new Promise<string>((selesai: (teks: string) => void): void => {
    if (antreanInput.length > 0) {
      selesai(antreanInput.shift() as string);
    } else if (inputSelesai) {
      console.log("\nInput ditutup. Program dihentikan.");
      process.exit(0);
    } else {
      penungguInput = selesai;
    }
  });
}

// ----- Fungsi bantu dasar -----

function tampilkanGaris(): void {
  console.log("=".repeat(80));
}

function formatRupiah(angka: number): string {
  if (angka === 0) {
    return "Rp 0";
  }
  let sisa: number = Math.abs(angka); 
  let hasil: string = ""; 
  while (sisa > 0) {
    const tigaDigit: number = sisa % 1000; 
    sisa = Math.floor(sisa / 1000); 
    if (sisa > 0) {
      hasil = "." + String(tigaDigit).padStart(3, "0") + hasil;
    } else {
      hasil = String(tigaDigit) + hasil;
    }
  }
  return "Rp " + hasil;
}

// Cari harga tiket berdasarkan konser dan kategori menggunakan for loop
function hargaTiket(namaKonser: string, kategori: Kategori): number {
  for (let i = 0; i < DAFTAR_KONSER.length; i++) {
    const konser: Konser = DAFTAR_KONSER[i]!;
    if (konser.nama === namaKonser) {
      switch (kategori) {
        case "VIP":
          return konser.hargaVIP;
        case "FESTIVAL":
          return konser.hargaFestival;
        case "REGULER":
          return konser.hargaReguler;
      }
    }
  }
  return 0; // konser tidak ditemukan
}

function hitungTotalBayar(harga: number, jumlah: number): number {
  let total: number = harga * jumlah; 
  if (harga > 0 && jumlah >= BATAS_DISKON_ROMBONGAN) {
    let potongan: number = total; 
    potongan *= PERSEN_DISKON; 
    potongan /= 100; 
    total -= potongan;
  }
  return total;
}

function cariIndeksById(id: string): number {
  const idBersih: string = id.trim().toUpperCase(); // samakan huruf besar
  return daftarReservasi.findIndex((r: Reservasi): boolean => r.id === idBersih);
}


function buatIdUnik(): string {
  let id: string;
  do {
    id = "RSV-" + String(nomorBerikutnya).padStart(3, "0");
    nomorBerikutnya++;
  } while (cariIndeksById(id) !== -1);
  return id;
}

// DATA AWAL
function muatDataAwal(): void {
    // Setiap baris: [nama pemesan, nama konser, kategori, jumlah, sudah dibayar]
  const dataAwal: [string, string, Kategori, number, boolean][] = [
    ["Raykhan", "Cooltura", "VIP", 2, true],
    ["Sahid", "Cooltura", "FESTIVAL", 5, true],
    ["Fizri", "Pestapora", "REGULER", 3, false],
    ["Hafizh", "Pestapora", "VIP", 1, true],
    ["Nnael", "Dprfestival", "FESTIVAL", 6, false],
  ];

  for (const [nama, konser, kategori, jumlah, lunas] of dataAwal) {
    const harga: number = hargaTiket(konser, kategori);
    if (jumlah < 1 || harga === 0) {
      console.log("[!] Data awal untuk " + nama + " dilewati karena tidak valid.");
      continue;
}
daftarReservasi.push({
      id: buatIdUnik(),
      namaPemesan: nama,
      namaKonser: konser,
      kategoriTiket: kategori,
      jumlahTiket: jumlah,
      hargaSatuan: harga,
      totalBayar: hitungTotalBayar(harga, jumlah),
      sudahDibayar: lunas,
    });
  }
}

// ----- READ -----

function teksStatus(sudahDibayar: boolean): string {
  return sudahDibayar ? "Lunas" : "Belum bayar";
}

function tampilkanTabel(daftar: Reservasi[]): void {
  console.log(
    "ID".padEnd(9) +
      "Pemesan".padEnd(12) +
      "Konser".padEnd(14) +
      "Kategori".padEnd(11) +
      "Jml".padEnd(5) +
      "Total".padEnd(15) +
      "Status"
  );
  console.log("-".repeat(80));

  for (const r of daftar) {
    console.log(
      r.id.padEnd(9) +
        r.namaPemesan.padEnd(12) +
        r.namaKonser.padEnd(14) +
        r.kategoriTiket.padEnd(11) +
        String(r.jumlahTiket).padEnd(5) +
        formatRupiah(r.totalBayar).padEnd(15) +
        teksStatus(r.sudahDibayar)
    );
  }
}

function tampilkanSemuaReservasi(): void {
  console.log("\nDAFTAR RESERVASI");
  tampilkanGaris();

  if (daftarReservasi.length === 0) {
    console.log("Belum ada data reservasi.");
    tampilkanGaris();
    return;
  }

  console.log(
    "ID".padEnd(9) +
      "Pemesan".padEnd(12) +
      "Konser".padEnd(14) +
      "Kategori".padEnd(11) +
      "Jml".padEnd(5) +
      "Total".padEnd(15) +
      "Status"
  );
  console.log("-".repeat(80));

  for (const r of daftarReservasi) {
    console.log(
      r.id.padEnd(9) +
        r.namaPemesan.padEnd(12) +
        r.namaKonser.padEnd(14) +
        r.kategoriTiket.padEnd(11) +
        String(r.jumlahTiket).padEnd(5) +
        formatRupiah(r.totalBayar).padEnd(15) +
        teksStatus(r.sudahDibayar)
    );
  }

  tampilkanGaris();
  console.log("Total data: " + daftarReservasi.length + " reservasi");
}

async function lihatDetailReservasi(): Promise<void> {
  const id: string = await tanya("Masukkan ID reservasi (contoh RSV-001): ");
  const indeks: number = cariIndeksById(id);

  if (indeks === -1) {
    console.log("[!] Reservasi dengan ID '" + id.trim() + "' tidak ditemukan.");
    return;
  }

  const r: Reservasi = daftarReservasi[indeks]!;
  const subtotal: number = r.hargaSatuan * r.jumlahTiket;
  const diskon: number = subtotal - r.totalBayar;
  const data: Reservasi = daftarReservasi[indeks]!;

  console.log("\nDETAIL RESERVASI");
  tampilkanGaris();
  console.log("\nData saat ini:");
  console.log("ID             : " + r.id);
  console.log("Nama pemesan   : " + r.namaPemesan);
  console.log("Konser         : " + r.namaKonser);
  console.log("Kategori tiket : " + r.kategoriTiket);
  console.log("Harga satuan   : " + formatRupiah(r.hargaSatuan));
  console.log("Jumlah tiket   : " + r.jumlahTiket);
  console.log("Subtotal       : " + formatRupiah(subtotal));
  console.log("Diskon         : " + formatRupiah(diskon));
  console.log("Total bayar    : " + formatRupiah(r.totalBayar));
  console.log("Status         : " + teksStatus(r.sudahDibayar));
}

  // ----- DELETE -----

async function hapusReservasi(): Promise<void> {
  if (daftarReservasi.length === 0) {
    console.log("[!] Belum ada data reservasi untuk dihapus.");
    return;
  }

  const id: string = await tanya("Masukkan ID reservasi yang akan dihapus (contoh RSV-001): ");
  const indeks: number = cariIndeksById(id);

  if (indeks === -1) {
    console.log("[!] Reservasi dengan ID '" + id.trim() + "' tidak ditemukan.");
    return;
  }

  const r: Reservasi = daftarReservasi[indeks]!;

  console.log("\nData yang akan dihapus:");
  tampilkanGaris();
  console.log("ID           : " + r.id);
  console.log("Nama pemesan : " + r.namaPemesan);
  console.log("Konser       : " + r.namaKonser);
  console.log("Kategori     : " + r.kategoriTiket);
  console.log("Jumlah tiket : " + r.jumlahTiket);
  console.log("Total bayar  : " + formatRupiah(r.totalBayar));
  tampilkanGaris();

  const konfirmasi: string = (await tanya("Yakin ingin menghapus? (y/n): ")).trim().toLowerCase();

  if (konfirmasi === "y") {
    daftarReservasi.splice(indeks, 1);
    console.log("[v] Reservasi " + r.id + " berhasil dihapus.");
  } else {
    console.log("[i] Penghapusan dibatalkan.");
  }
}

function tampilkanMenu(): void {
  console.log("\n");
  tampilkanGaris();
  console.log("   RESERVASI TIKET KONSER");
  tampilkanGaris();
  console.log("   1. Tambah reservasi");
  console.log("   2. Tampilkan semua reservasi");
  console.log("   3. Lihat detail reservasi (berdasarkan ID)");
  console.log("   4. Ubah reservasi");
  console.log("   5. Hapus reservasi");
  console.log("   6. Cari reservasi");
  console.log("   0. Keluar");
  tampilkanGaris();
  
  console.log("Daftar konser dan harga tiket:");
  tampilkanDaftarKonser();
  console.log("Diskon rombongan " + PERSEN_DISKON + "% untuk pembelian " + BATAS_DISKON_ROMBONGAN + " tiket atau lebih.");
}


async function jalankanMenu(): Promise<void> {
  let selesai: boolean = false; 
  while (!selesai) {
    tampilkanMenu();
    const pilihan: string = (await tanya("Pilih menu [0-6]: ")).trim();
    
    switch (pilihan) {
      case "1":
        await tambahReservasi();
        break;
      case "2":
        tampilkanSemuaReservasi();
        break;
      case "3":
        await lihatDetailReservasi();
        break;
      case "4":
        await ubahReservasi();
        break;
      case "5":
        await hapusReservasi();
        break;
      case "6":
        await cariReservasi();
        break;
      case "0":
        selesai = true; 
        console.log("\nTerima kasih telah menggunakan aplikasi ini.");
        break;
      default:
        console.log("[!] Pilihan tidak valid. Masukkan angka 0 sampai 6.");
        break;
    }
  }
  pembaca.close(); 
}

function fiturBelumTersedia(namaFitur: string): void {
  console.log("[i] Fitur " + namaFitur + " belum tersedia pada tahap ini.");
}




// ---- FITUR CREATE ----


function hanyaHuruf(teks: string): boolean {
  for (const karakter of teks) {
    const huruf: boolean =
      (karakter >= "A" && karakter <= "Z") ||
      (karakter >= "a" && karakter <= "z") ||
      karakter === " ";
    if (!huruf) {
      return false;
    }
  }
  return true;
}

async function inputHuruf(label: string): Promise<string> {
  while (true) {
    const jawaban: string = (await tanya(label)).trim();
    if (jawaban === "") {
      console.log("[!] Input tidak boleh kosong. Silakan ulangi.");
    } else if (!hanyaHuruf(jawaban)) {
      console.log("[!] Input hanya boleh berisi huruf dan spasi. Silakan ulangi.");
    } else {
      return jawaban;
    }
  }
}

async function inputTeks(label: string): Promise<string> {
  while (true) {
    const jawaban: string = (await tanya(label)).trim();
    if (jawaban === "") {
      console.log("[!] Input tidak boleh kosong. Silakan ulangi.");
    } else {
      return jawaban;
    }
  }
}

async function inputAngkaMinimal(label: string, minimal: number): Promise<number> {
  while (true) {
    const teks: string = (await tanya(label)).trim();
    const angka: number = Number(teks); 
    
    if (teks === "" || Number.isNaN(angka) || !Number.isInteger(angka) || angka < minimal) {
      console.log("[!] Masukkan bilangan bulat minimal " + minimal + ".");
    } else {
      return angka;
    }
  }
}


async function inputYaTidak(label: string): Promise<boolean> {
  while (true) {
    const jawaban: string = (await tanya(label)).trim().toUpperCase();
    if (jawaban === "Y") {
      return true;
    }
    if (jawaban === "N") {
      return false;
    }
    console.log("[!] Jawab dengan Y atau N.");
  }
}


 
async function pilihKategori(): Promise<Kategori> {
  console.log("Kategori tiket: 1. VIP  2. Festival  3. Reguler");
  let hasil: Kategori | null = null; 
  while (hasil === null) {
    const pilihan: string = (await tanya("Pilih kategori [1-3]: ")).trim();
    switch (pilihan) {
      case "1": 
        hasil = "VIP";
        break;
      case "2":
        hasil = "FESTIVAL";
        break;
      case "3":
        hasil = "REGULER";
        break;
      default:
        console.log("[!] Pilihan kategori harus 1, 2, atau 3.");
        break;
    }
  }
  return hasil;
}

function tampilkanDaftarKonser(): void {
  for (let i = 0; i < DAFTAR_KONSER.length; i++) {
    const k: Konser = DAFTAR_KONSER[i]!;
    console.log(
      "   " + (i + 1) + ". " + k.nama.padEnd(13) +
        "VIP " + formatRupiah(k.hargaVIP) +
        " | Festival " + formatRupiah(k.hargaFestival) +
        " | Reguler " + formatRupiah(k.hargaReguler)
    );
  }
}

async function pilihKonser(): Promise<string> {
  console.log("Pilihan konser:");
  tampilkanDaftarKonser();
  while (true) {
    const nomor: number = await inputAngkaMinimal("Pilih konser [1-" + DAFTAR_KONSER.length + "]: ", 1);
    if (nomor <= DAFTAR_KONSER.length) {
      return DAFTAR_KONSER[nomor - 1]!.nama;
    }
    console.log("[!] Nomor konser tidak tersedia.");
  }
}

async function konserOpsional(lama: string): Promise<string> {
  console.log("Pilihan konser:");
  tampilkanDaftarKonser();
  while (true) {
    const teks: string = (await tanya("Konser baru [" + lama + "], Enter=tetap: ")).trim();
    if (teks === "") {
      return lama;
    }
    for (let i = 0; i < DAFTAR_KONSER.length; i++) {
      if (teks === String(i + 1)) {
        return DAFTAR_KONSER[i]!.nama;
      }
    }
    console.log("[!] Pilih nomor konser yang tersedia, atau Enter untuk melewati.");
  }
}

async function tambahReservasi(): Promise<void> {
  console.log("\nTAMBAH RESERVASI BARU");
  const nama: string = await inputHuruf("Nama pemesan : ");
  const konser: string = await pilihKonser();
  const kategori: Kategori = await pilihKategori();
  const jumlah: number = await inputAngkaMinimal("Jumlah tiket : ", 1);
  const lunas: boolean = await inputYaTidak("Sudah dibayar? (Y/N): ");

  const harga: number = hargaTiket(konser, kategori);
  const total: number = hitungTotalBayar(harga, jumlah);

  const baru: Reservasi = {
    id: buatIdUnik(),
    namaPemesan: nama,
    namaKonser: konser,
    kategoriTiket: kategori,
    jumlahTiket: jumlah,
    hargaSatuan: harga,
    totalBayar: total,
    sudahDibayar: lunas,
  };
  daftarReservasi.push(baru); 

  console.log("\n[OK] Reservasi berhasil ditambahkan dengan ID " + baru.id);
 
  if (jumlah >= BATAS_DISKON_ROMBONGAN) {
    console.log("     Selamat, Anda mendapat diskon rombongan " + PERSEN_DISKON + "%.");
  }
  console.log("     Total bayar: " + formatRupiah(total));
}

// ---- FITUR UPDATE ----



async function inputAngkaOpsional(label: string, lama: number): Promise<number> {
  while (true) {
    const teks: string = (await tanya(label)).trim();
    if (teks === "") {
      return lama;
    }
    const angka: number = Number(teks);
    if (Number.isNaN(angka) || !Number.isInteger(angka) || angka < 1) {
      console.log("[!] Masukkan bilangan bulat minimal 1, atau Enter untuk melewati.");
    } else {
      return angka;
    }
  }
}

async function kategoriOpsional(lama: Kategori): Promise<Kategori> {
  while (true) {
    const pilihan: string = (
      await tanya("Kategori baru (1 VIP, 2 Festival, 3 Reguler, Enter=tetap): ")
    ).trim();
    if (pilihan === "") {
      return lama;
    }
    if (pilihan === "1") {
      return "VIP";
    }
    if (pilihan === "2") {
      return "FESTIVAL";
    }
    if (pilihan === "3") {
      return "REGULER";
    }
    console.log("[!] Pilih 1, 2, 3, atau Enter untuk melewati.");
  }
}


async function ubahReservasi(): Promise<void> {
  if (daftarReservasi.length === 0) {
    console.log("\nBelum ada data reservasi.");
    return;
  }
  tampilkanSemuaReservasi(); // bantu pengguna melihat ID yang tersedia
  const id: string = await inputTeks("\nMasukkan ID yang akan diubah: ");
  const indeks: number = cariIndeksById(id);
  if (indeks === -1) {
    console.log("[!] Reservasi dengan ID " + id + " tidak ditemukan.");
    return;
  }

  const data: Reservasi = daftarReservasi[indeks]!; 
  console.log("\nData saat ini:");
 
  console.log("Kosongkan jawaban (tekan Enter) jika tidak ingin mengubah.\n");

  
  const namaBaru: string = (await tanya("Nama pemesan [" + data.namaPemesan + "]: ")).trim();
  if (namaBaru !== "") {
    data.namaPemesan = namaBaru;
  }
  
  data.namaKonser = await konserOpsional(data.namaKonser);

  data.kategoriTiket = await kategoriOpsional(data.kategoriTiket);
  data.jumlahTiket = await inputAngkaOpsional(
    "Jumlah tiket [" + data.jumlahTiket + "]: ",
    data.jumlahTiket
  );
  const ubahStatus: string = (
    await tanya("Status bayar saat ini " + (data.sudahDibayar ? "Lunas" : "Belum") + ". Ubah? (Y/N): ")
  )
    .trim()
    .toUpperCase();
  if (ubahStatus === "Y") {
    data.sudahDibayar = !data.sudahDibayar; 
  }

  
  data.hargaSatuan = hargaPerKategori(data.kategoriTiket);
  data.totalBayar = hitungTotalBayar(data.hargaSatuan, data.jumlahTiket);
  console.log("\n[OK] Data reservasi " + data.id + " berhasil diubah.");
  console.log("     Total bayar baru: " + formatRupiah(data.totalBayar));
}

// Fitur Search

async function cariReservasi(): Promise<void> {
  if (daftarReservasi.length === 0) {
    console.log("\nBelum ada data reservasi.");
    return;
  }
  console.log("\nCARI RESERVASI");
  // Ubah kata kunci ke huruf kecil agar pencarian tidak sensitif huruf
  const kataKunci: string = (await inputTeks("Kata kunci (nama pemesan/konser): ")).toLowerCase();
  console.log("Filter tambahan: 1. Kategori  2. Status bayar  3. Rentang total  0. Tanpa filter");
  const pilihanFilter: string = (await tanya("Pilih filter [0-3]: ")).trim();

  // Tahap 1: saring berdasarkan kata kunci pada nama pemesan atau nama konser
  let hasil: Reservasi[] = daftarReservasi.filter(
    (r: Reservasi): boolean =>
      r.namaPemesan.toLowerCase().includes(kataKunci) ||
      r.namaKonser.toLowerCase().includes(kataKunci)
  );

  // Tahap 2: saring lagi sesuai filter tambahan yang dipilih pengguna
  switch (pilihanFilter) {
    case "1": {
      const kategori: Kategori = await pilihKategori();
      hasil = hasil.filter((r: Reservasi): boolean => r.kategoriTiket === kategori);
      break;
    }
    case "2": {
      const lunas: boolean = await inputYaTidak("Tampilkan yang sudah dibayar? (Y/N): ");
      hasil = hasil.filter((r: Reservasi): boolean => r.sudahDibayar === lunas);
      break;
    }
    case "3": {
      const batasBawah: number = await inputAngkaMinimal("Total minimum (Rp): ", 0);
      const batasAtas: number = await inputAngkaMinimal("Total maksimum (Rp): ", batasBawah);
      hasil = hasil.filter(
        (r: Reservasi): boolean => r.totalBayar >= batasBawah && r.totalBayar <= batasAtas
      );
      break;
    }
    case "0":
      break; // tanpa filter tambahan
    default:
      console.log("[!] Pilihan filter tidak valid, pencarian dilakukan tanpa filter.");
      break;
  }

  // Tampilkan hasil beserta jumlahnya, atau pesan jika kosong
  if (hasil.length === 0) {
    console.log("\nData tidak ditemukan.");
  } else {
    console.log("\nDitemukan " + hasil.length + " reservasi:");
    tampilkanTabel(hasil);
  }
}

muatDataAwal(); 
jalankanMenu(); 
