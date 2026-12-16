"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
// APLIKASI RESERVASI TIKET KONSER
// PROJECT UAS SEMESTER 1
const readline = __importStar(require("readline"));
// Daftar konser beserta harga tiketnya (tambah konser baru cukup di sini)
const DAFTAR_KONSER = [
    { nama: "Cooltura", hargaVIP: 300000, hargaFestival: 200000, hargaReguler: 100000 },
    { nama: "Pestapora", hargaVIP: 500000, hargaFestival: 350000, hargaReguler: 200000 },
    { nama: "Dprfestival", hargaVIP: 400000, hargaFestival: 250000, hargaReguler: 150000 },
];
const BATAS_DISKON_ROMBONGAN = 5;
const PERSEN_DISKON = 10;
const daftarReservasi = [];
let nomorBerikutnya = 1;
// ----- Pembaca input dari terminal -----
const antreanInput = [];
let penungguInput = null;
let inputSelesai = false;
const pembaca = readline.createInterface({ input: process.stdin });
pembaca.on("line", (baris) => {
    if (penungguInput !== null) {
        const kirim = penungguInput;
        penungguInput = null;
        kirim(baris);
    }
    else {
        antreanInput.push(baris);
    }
});
pembaca.on("close", () => {
    inputSelesai = true;
    if (penungguInput !== null) {
        console.log("\nInput ditutup. Program dihentikan.");
        process.exit(0);
    }
});
function tanya(pertanyaan) {
    process.stdout.write(pertanyaan);
    return new Promise((selesai) => {
        if (antreanInput.length > 0) {
            selesai(antreanInput.shift());
        }
        else if (inputSelesai) {
            console.log("\nInput ditutup. Program dihentikan.");
            process.exit(0);
        }
        else {
            penungguInput = selesai;
        }
    });
}
// ----- Fungsi bantu dasar -----
function tampilkanGaris() {
    console.log("=".repeat(80));
}
function formatRupiah(angka) {
    if (angka === 0) {
        return "Rp 0";
    }
    let sisa = Math.abs(angka);
    let hasil = "";
    while (sisa > 0) {
        const tigaDigit = sisa % 1000;
        sisa = Math.floor(sisa / 1000);
        if (sisa > 0) {
            hasil = "." + String(tigaDigit).padStart(3, "0") + hasil;
        }
        else {
            hasil = String(tigaDigit) + hasil;
        }
    }
    return "Rp " + hasil;
}
// Cari harga tiket berdasarkan konser dan kategori menggunakan for loop
function hargaTiket(namaKonser, kategori) {
    for (let i = 0; i < DAFTAR_KONSER.length; i++) {
        const konser = DAFTAR_KONSER[i];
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
function hitungTotalBayar(harga, jumlah) {
    let total = harga * jumlah;
    if (harga > 0 && jumlah >= BATAS_DISKON_ROMBONGAN) {
        let potongan = total;
        potongan *= PERSEN_DISKON;
        potongan /= 100;
        total -= potongan;
    }
    return total;
}
function cariIndeksById(id) {
    const idBersih = id.trim().toUpperCase(); // samakan huruf besar
    return daftarReservasi.findIndex((r) => r.id === idBersih);
}
function buatIdUnik() {
    let id;
    do {
        id = "RSV-" + String(nomorBerikutnya).padStart(3, "0");
        nomorBerikutnya++;
    } while (cariIndeksById(id) !== -1);
    return id;
}
// DATA AWAL
function muatDataAwal() {
    // Setiap baris: [nama pemesan, nama konser, kategori, jumlah, sudah dibayar]
    const dataAwal = [
        ["Raykhan", "Cooltura", "VIP", 2, true],
        ["Sahid", "Cooltura", "FESTIVAL", 5, true],
        ["Fizri", "Pestapora", "REGULER", 3, false],
        ["Hafizh", "Pestapora", "VIP", 1, true],
        ["Nnael", "Dprfestival", "FESTIVAL", 6, false],
    ];
    for (const [nama, konser, kategori, jumlah, lunas] of dataAwal) {
        const harga = hargaTiket(konser, kategori);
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
function teksStatus(sudahDibayar) {
    return sudahDibayar ? "Lunas" : "Belum bayar";
}
function tampilkanTabel(daftar) {
    console.log("ID".padEnd(9) +
        "Pemesan".padEnd(12) +
        "Konser".padEnd(14) +
        "Kategori".padEnd(11) +
        "Jml".padEnd(5) +
        "Total".padEnd(15) +
        "Status");
    console.log("-".repeat(80));
    for (const r of daftar) {
        console.log(r.id.padEnd(9) +
            r.namaPemesan.padEnd(12) +
            r.namaKonser.padEnd(14) +
            r.kategoriTiket.padEnd(11) +
            String(r.jumlahTiket).padEnd(5) +
            formatRupiah(r.totalBayar).padEnd(15) +
            teksStatus(r.sudahDibayar));
    }
}
function tampilkanSemuaReservasi() {
    console.log("\nDAFTAR RESERVASI");
    tampilkanGaris();
    if (daftarReservasi.length === 0) {
        console.log("Belum ada data reservasi.");
        tampilkanGaris();
        return;
    }
    console.log("ID".padEnd(9) +
        "Pemesan".padEnd(12) +
        "Konser".padEnd(14) +
        "Kategori".padEnd(11) +
        "Jml".padEnd(5) +
        "Total".padEnd(15) +
        "Status");
    console.log("-".repeat(80));
    for (const r of daftarReservasi) {
        console.log(r.id.padEnd(9) +
            r.namaPemesan.padEnd(12) +
            r.namaKonser.padEnd(14) +
            r.kategoriTiket.padEnd(11) +
            String(r.jumlahTiket).padEnd(5) +
            formatRupiah(r.totalBayar).padEnd(15) +
            teksStatus(r.sudahDibayar));
    }
    tampilkanGaris();
    console.log("Total data: " + daftarReservasi.length + " reservasi");
}
async function lihatDetailReservasi() {
    const id = await tanya("Masukkan ID reservasi (contoh RSV-001): ");
    const indeks = cariIndeksById(id);
    if (indeks === -1) {
        console.log("[!] Reservasi dengan ID '" + id.trim() + "' tidak ditemukan.");
        return;
    }
    const r = daftarReservasi[indeks];
    const subtotal = r.hargaSatuan * r.jumlahTiket;
    const diskon = subtotal - r.totalBayar;
    const data = daftarReservasi[indeks];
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
async function hapusReservasi() {
    if (daftarReservasi.length === 0) {
        console.log("[!] Belum ada data reservasi untuk dihapus.");
        return;
    }
    const id = await tanya("Masukkan ID reservasi yang akan dihapus (contoh RSV-001): ");
    const indeks = cariIndeksById(id);
    if (indeks === -1) {
        console.log("[!] Reservasi dengan ID '" + id.trim() + "' tidak ditemukan.");
        return;
    }
    const r = daftarReservasi[indeks];
    console.log("\nData yang akan dihapus:");
    tampilkanGaris();
    console.log("ID           : " + r.id);
    console.log("Nama pemesan : " + r.namaPemesan);
    console.log("Konser       : " + r.namaKonser);
    console.log("Kategori     : " + r.kategoriTiket);
    console.log("Jumlah tiket : " + r.jumlahTiket);
    console.log("Total bayar  : " + formatRupiah(r.totalBayar));
    tampilkanGaris();
    const konfirmasi = (await tanya("Yakin ingin menghapus? (y/n): ")).trim().toLowerCase();
    if (konfirmasi === "y") {
        daftarReservasi.splice(indeks, 1);
        console.log("[v] Reservasi " + r.id + " berhasil dihapus.");
    }
    else {
        console.log("[i] Penghapusan dibatalkan.");
    }
}
function tampilkanMenu() {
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
async function jalankanMenu() {
    let selesai = false;
    while (!selesai) {
        tampilkanMenu();
        const pilihan = (await tanya("Pilih menu [0-6]: ")).trim();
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
function fiturBelumTersedia(namaFitur) {
    console.log("[i] Fitur " + namaFitur + " belum tersedia pada tahap ini.");
}
// ---- FITUR CREATE ----
function hanyaHuruf(teks) {
    for (const karakter of teks) {
        const huruf = (karakter >= "A" && karakter <= "Z") ||
            (karakter >= "a" && karakter <= "z") ||
            karakter === " ";
        if (!huruf) {
            return false;
        }
    }
    return true;
}
async function inputHuruf(label) {
    while (true) {
        const jawaban = (await tanya(label)).trim();
        if (jawaban === "") {
            console.log("[!] Input tidak boleh kosong. Silakan ulangi.");
        }
        else if (!hanyaHuruf(jawaban)) {
            console.log("[!] Input hanya boleh berisi huruf dan spasi. Silakan ulangi.");
        }
        else {
            return jawaban;
        }
    }
}
async function inputTeks(label) {
    while (true) {
        const jawaban = (await tanya(label)).trim();
        if (jawaban === "") {
            console.log("[!] Input tidak boleh kosong. Silakan ulangi.");
        }
        else {
            return jawaban;
        }
    }
}
async function inputAngkaMinimal(label, minimal) {
    while (true) {
        const teks = (await tanya(label)).trim();
        const angka = Number(teks);
        if (teks === "" || Number.isNaN(angka) || !Number.isInteger(angka) || angka < minimal) {
            console.log("[!] Masukkan bilangan bulat minimal " + minimal + ".");
        }
        else {
            return angka;
        }
    }
}
async function inputYaTidak(label) {
    while (true) {
        const jawaban = (await tanya(label)).trim().toUpperCase();
        if (jawaban === "Y") {
            return true;
        }
        if (jawaban === "N") {
            return false;
        }
        console.log("[!] Jawab dengan Y atau N.");
    }
}
async function pilihKategori() {
    console.log("Kategori tiket: 1. VIP  2. Festival  3. Reguler");
    let hasil = null;
    while (hasil === null) {
        const pilihan = (await tanya("Pilih kategori [1-3]: ")).trim();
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
function tampilkanDaftarKonser() {
    for (let i = 0; i < DAFTAR_KONSER.length; i++) {
        const k = DAFTAR_KONSER[i];
        console.log("   " + (i + 1) + ". " + k.nama.padEnd(13) +
            "VIP " + formatRupiah(k.hargaVIP) +
            " | Festival " + formatRupiah(k.hargaFestival) +
            " | Reguler " + formatRupiah(k.hargaReguler));
    }
}
async function pilihKonser() {
    console.log("Pilihan konser:");
    tampilkanDaftarKonser();
    while (true) {
        const nomor = await inputAngkaMinimal("Pilih konser [1-" + DAFTAR_KONSER.length + "]: ", 1);
        if (nomor <= DAFTAR_KONSER.length) {
            return DAFTAR_KONSER[nomor - 1].nama;
        }
        console.log("[!] Nomor konser tidak tersedia.");
    }
}
async function konserOpsional(lama) {
    console.log("Pilihan konser:");
    tampilkanDaftarKonser();
    while (true) {
        const teks = (await tanya("Konser baru [" + lama + "], Enter=tetap: ")).trim();
        if (teks === "") {
            return lama;
        }
        for (let i = 0; i < DAFTAR_KONSER.length; i++) {
            if (teks === String(i + 1)) {
                return DAFTAR_KONSER[i].nama;
            }
        }
        console.log("[!] Pilih nomor konser yang tersedia, atau Enter untuk melewati.");
    }
}
async function tambahReservasi() {
    console.log("\nTAMBAH RESERVASI BARU");
    const nama = await inputHuruf("Nama pemesan : ");
    const konser = await pilihKonser();
    const kategori = await pilihKategori();
    const jumlah = await inputAngkaMinimal("Jumlah tiket : ", 1);
    const lunas = await inputYaTidak("Sudah dibayar? (Y/N): ");
    const harga = hargaTiket(konser, kategori);
    const total = hitungTotalBayar(harga, jumlah);
    const baru = {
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
async function inputAngkaOpsional(label, lama) {
    while (true) {
        const teks = (await tanya(label)).trim();
        if (teks === "") {
            return lama;
        }
        const angka = Number(teks);
        if (Number.isNaN(angka) || !Number.isInteger(angka) || angka < 1) {
            console.log("[!] Masukkan bilangan bulat minimal 1, atau Enter untuk melewati.");
        }
        else {
            return angka;
        }
    }
}
async function kategoriOpsional(lama) {
    while (true) {
        const pilihan = (await tanya("Kategori baru (1 VIP, 2 Festival, 3 Reguler, Enter=tetap): ")).trim();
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
async function ubahReservasi() {
    if (daftarReservasi.length === 0) {
        console.log("\nBelum ada data reservasi.");
        return;
    }
    tampilkanSemuaReservasi(); // bantu pengguna melihat ID yang tersedia
    const id = await inputTeks("\nMasukkan ID yang akan diubah: ");
    const indeks = cariIndeksById(id);
    if (indeks === -1) {
        console.log("[!] Reservasi dengan ID " + id + " tidak ditemukan.");
        return;
    }
    const data = daftarReservasi[indeks];
    console.log("\nData saat ini:");
    console.log("Kosongkan jawaban (tekan Enter) jika tidak ingin mengubah.\n");
    const namaBaru = (await tanya("Nama pemesan [" + data.namaPemesan + "]: ")).trim();
    if (namaBaru !== "") {
        data.namaPemesan = namaBaru;
    }
    data.namaKonser = await konserOpsional(data.namaKonser);
    data.kategoriTiket = await kategoriOpsional(data.kategoriTiket);
    data.jumlahTiket = await inputAngkaOpsional("Jumlah tiket [" + data.jumlahTiket + "]: ", data.jumlahTiket);
    const ubahStatus = (await tanya("Status bayar saat ini " + (data.sudahDibayar ? "Lunas" : "Belum") + ". Ubah? (Y/N): "))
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
async function cariReservasi() {
    if (daftarReservasi.length === 0) {
        console.log("\nBelum ada data reservasi.");
        return;
    }
    console.log("\nCARI RESERVASI");
    // Ubah kata kunci ke huruf kecil agar pencarian tidak sensitif huruf
    const kataKunci = (await inputTeks("Kata kunci (nama pemesan/konser): ")).toLowerCase();
    console.log("Filter tambahan: 1. Kategori  2. Status bayar  3. Rentang total  0. Tanpa filter");
    const pilihanFilter = (await tanya("Pilih filter [0-3]: ")).trim();
    // Tahap 1: saring berdasarkan kata kunci pada nama pemesan atau nama konser
    let hasil = daftarReservasi.filter((r) => r.namaPemesan.toLowerCase().includes(kataKunci) ||
        r.namaKonser.toLowerCase().includes(kataKunci));
    // Tahap 2: saring lagi sesuai filter tambahan yang dipilih pengguna
    switch (pilihanFilter) {
        case "1": {
            const kategori = await pilihKategori();
            hasil = hasil.filter((r) => r.kategoriTiket === kategori);
            break;
        }
        case "2": {
            const lunas = await inputYaTidak("Tampilkan yang sudah dibayar? (Y/N): ");
            hasil = hasil.filter((r) => r.sudahDibayar === lunas);
            break;
        }
        case "3": {
            const batasBawah = await inputAngkaMinimal("Total minimum (Rp): ", 0);
            const batasAtas = await inputAngkaMinimal("Total maksimum (Rp): ", batasBawah);
            hasil = hasil.filter((r) => r.totalBayar >= batasBawah && r.totalBayar <= batasAtas);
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
    }
    else {
        console.log("\nDitemukan " + hasil.length + " reservasi:");
        tampilkanTabel(hasil);
    }
}
muatDataAwal();
jalankanMenu();
//# sourceMappingURL=index.js.map