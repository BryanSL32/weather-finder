# WeatherFinder 🌦️
Aplikasi pemantau cuaca *real-time* yang dibangun menggunakan **React Native** dan **Expo**. Aplikasi ini memanfaatkan **Open-Meteo Geocoding & Forecast API** dengan fitur *debounce*, pembatalan request (`AbortController`), warna latar dinamis, riwayat pencarian, serta detail cuaca harian lengkap.

## Identitas Pembuat
- Nama : Bryan Stevenson Leonardo
- Nim : 253303620006
- Program Studi : Sistem Informasi

## Fitur Utama
- **Pencarian Kota Real-Time (Geocoding & Forecast API):** Mengubah nama kota menjadi koordinat menggunakan Open-Meteo Geocoding API lalu mengambil data cuaca terkini dari Forecast API.
- **Debounce & AbortController:** Menunda request selama `500ms` saat pengguna mengetik dan membatalkan request sebelumnya secara otomatis untuk menghemat kuota jaringan serta mencegah *race condition*.
- **Latar Belakang Dinamis (`getDynamicBackground`):** Warna latar aplikasi berubah secara otomatis menyesuaikan kondisi cuaca dan waktu siang/malam (biru langit saat cerah siang, abu-abu saat mendung/berawan, dan biru gelap saat malam hari).
- **Indikator Siang / Malam:** Menampilkan *badge* khusus (`☀️ Siang Hari` / `🌙 Malam Hari`) berdasarkan properti `is_day` dari API.
- **Mapping Kode Cuaca WMO:** Mengonversi 13 kode cuaca standar WMO menjadi label bahasa Indonesia dan emoji yang relevan (`Cerah`, `Berawan Sebagian`, `Mendung`, `Berkabut`, `Gerimis`, `Hujan`, hingga `Badai Petir`).
- **Suhu Min / Maks Harian & Arah Mata Angin:** Menampilkan rentang suhu harian (`temperature_2m_min` & `temperature_2m_max`) serta konversi derajat angin (`0°–360°`) ke arah mata angin (`U`, `TL`, `T`, `TG`, `S`, `BD`, `B`, `BL`).
- **Riwayat Pencarian (Maks. 5 Kota):** Menyimpan hingga 5 kota terakhir yang berhasil dicari dalam bentuk *chip* yang dapat diketuk ulang untuk melihat cuacanya secara instan.
- **Tombol Perbarui Cuaca & Penanganan State Lengkap:** Mendukung *manual refresh* (`refreshTrigger`) serta menangani 4 kondisi UI secara rapi: *Loading*, *Error*, *Sukses*, dan *Kosong*.

## Teknologi yang Digunakan
- [React Native](https://reactnative.dev/)
- [Expo](https://expo.dev/)
- [Open-Meteo API](https://open-meteo.com/) (Geocoding & Weather Forecast API)
- JavaScript

## Struktur Folder
```text
weather-finder/
├── .expo/
├── assets/
├── node_modules/
├── .gitignore
├── AGENTS.md
├── App.js
├── app.json
├── index.js
├── LICENSE
├── package-lock.json
└── package.json
```

## Cara Menjalankan Proyek
1. **Clone repositori ini**
   ```bash
   git clone [https://github.com/BryanSL32/weather-finder.git]
   ```

2. **Masuk ke direktori proyek**
   ```bash
   cd weather-finder
   ```

3. **Instal dependensi**
   ```bash
   npm install
   ```

4. **Jalankan server Expo**
   ```bash
   npx expo start
   ```

5. **Buka aplikasi**
   - Pindai kode QR menggunakan aplikasi **Expo Go** di perangkat Android atau iOS.
   - Atau tekan `a` untuk membuka di emulator Android, `i` untuk simulator iOS, dan `w` untuk menjalankan di browser web.

## Challenges & Solutions
- **Tantangan 1: Spam request API setiap kali pengguna mengetik satu huruf**
  - **Solusi:** Menerapkan teknik *debounce* `500ms` menggunakan `setTimeout` di dalam `useEffect` dan membersihkannya lewat fungsi *cleanup* (`clearTimeout`).

- **Tantangan 2: Data cuaca dari pencarian lama menimpa hasil pencarian terbaru (*race condition*)**
  - **Solusi:** Menggunakan `AbortController` (`signal: controller.signal`) dan memanggil `controller.abort()` di *cleanup function* setiap kali input berubah, serta mengabaikan error bertipe `AbortError`.

- **Tantangan 3: Riwayat pencarian menampilkan duplikat kota**
  - **Solusi:** Memfilter array `history` secara *case-insensitive* sebelum menambahkan kota baru di urutan paling depan, lalu membatasinya maksimal 5 item menggunakan `.slice(0, 5)`.

## Screenshot dari Handphone
<img width="280" alt="tp20 1" src="https://github.com/user-attachments/assets/c7f66666-e9d0-40c2-9c78-7370f99e3088" />
<img width="280" alt="tp20" src="https://github.com/user-attachments/assets/40d716f0-b0d1-472e-a0a0-3e2d812e57b3" />
