# 🌦️ WeatherFinder

Aplikasi pencarian informasi cuaca real-time berbasis **React Native + Expo (SDK 58)** yang memanfaatkan **Open-Meteo API** (tanpa API Key) serta menerapkan pola arsitektur modern seperti `useEffect`, *debouncing*, dan `AbortController`.

---

## ✨ Fitur Utama

### 🟢 Level 1 — Core Features
* **Pencarian Kota Real-Time:** Input terkontrol (*controlled component*) dengan `useState`.
* **Debounce 500ms:** Menggunakan `setTimeout` dan `clearTimeout` agar pemanggilan API hanya berjalan setelah pengguna berhenti mengetik (hemat kuota & mencegah layar berkedip).
* **Integrasi 2-Langkah Open-Meteo API:**
  1. **Geocoding API:** Mengonversi nama kota menjadi koordinat (`latitude` & `longitude`).
  2. **Forecast API:** Mengambil data cuaca terkini dan harian berdasarkan koordinat.
* **Anti Race-Condition:** Menggunakan `AbortController` di fungsi *cleanup* `useEffect` untuk membatalkan *request* lama jika input berubah cepat atau komponen di-*unmount*.
* **4 Kondisi UI Lengkap:** Tampilan *Empty State* (petunjuk awal), *Loading Spinner*, *Error Card* (jika kota tidak ditemukan), dan *Result Card*.
* **Mapping Kode Cuaca WMO:** Mengonversi 13 kode numerik cuaca menjadi label bahasa Indonesia dan emoji.

### 🟡 Level 2 — Fitur Pengembangan
1. **🧭 Arah & Kecepatan Angin:** Mengonversi nilai derajat `winddirection` (0°–360°) menjadi 8 arah mata angin (`U`, `TL`, `T`, `TG`, `S`, `BD`, `B`, `BL`) beserta kecepatan dalam `km/jam`.
2. **🌙 Indikator Siang/Malam:** Membaca parameter `is_day` (`1` = Siang, `0` = Malam) untuk menampilkan *badge* waktu lokal di kota tujuan.
3. **🌡️ Suhu Min/Maks Harian:** Menambahkan parameter `&daily=temperature_2m_max,temperature_2m_min&timezone=auto` untuk menampilkan rentang suhu terendah dan tertinggi hari ini.
4. **🕘 Riwayat Pencarian (5 Kota Terakhir):** Menyimpan maksimal 5 kota terakhir yang berhasil dicari dalam bentuk *chip* interaktif yang dapat di-tap untuk mencari ulang secara instan.
5. **🔄 Tombol Perbarui & 🎨 Background Dinamis:** Tombol **"Perbarui Cuaca"** untuk me-*refresh* data kota yang sama tanpa mengetik ulang, serta latar belakang layar yang berubah otomatis mengikuti kondisi cuaca dan waktu (cerah, berawan, hujan, atau malam hari).

---

## 🛠️ Konsep & Teknologi yang Digunakan

* **Framework:** React Native & Expo SDK 58
* **React Hooks:** `useState` (6 state) & `useEffect` (dengan dependency array `[searchInput, refreshTrigger]`)
* **Asynchronous JavaScript:** `fetch`, `async/await`, `try/catch/finally`, `AbortController`
* **API Eksternal:** [Open-Meteo Geocoding & Weather Forecast API](https://open-meteo.com/)

---

