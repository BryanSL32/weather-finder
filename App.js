import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

// Mapping 13 kode cuaca WMO -> label & emoji
const WEATHER_CODES = {
  0: { label: 'Cerah', emoji: '☀️' },
  1: { label: 'Cerah Berawan', emoji: '🌤️' },
  2: { label: 'Berawan Sebagian', emoji: '⛅' },
  3: { label: 'Mendung', emoji: '☁️' },
  45: { label: 'Berkabut', emoji: '🌫️' },
  51: { label: 'Gerimis Ringan', emoji: '🌦️' },
  53: { label: 'Gerimis Sedang', emoji: '🌦️' },
  55: { label: 'Gerimis Lebat', emoji: '🌦️' },
  61: { label: 'Hujan Ringan', emoji: '🌧️' },
  63: { label: 'Hujan Sedang', emoji: '🌧️' },
  65: { label: 'Hujan Lebat', emoji: '🌧️' },
  80: { label: 'Hujan Lokal', emoji: '🌦️' },
  95: { label: 'Badai Petir', emoji: '⛈️' },
};

function getWeatherInfo(code) {
  return WEATHER_CODES[code] || { label: 'Tidak Diketahui', emoji: '❓' };
}

// FITUR LEVEL 2 (1): Konversi derajat angin (0-360) ke arah mata angin
function getWindDirection(deg) {
  const arah = ['U', 'TL', 'T', 'TG', 'S', 'BD', 'B', 'BL'];
  const index = Math.round(deg / 45) % 8;
  return arah[index];
}

// FITUR LEVEL 2 (5): Warna background dinamis berdasarkan cuaca & siang/malam
function getDynamicBackground(weatherData) {
  if (!weatherData) return '#0f2922'; // Default awal
  if (weatherData.isDay === 0) return '#0f172a'; // Malam (Biru gelap)
  
  const kode = weatherData.kode;
  if (kode === 0 || kode === 1) return '#0284c7'; // Cerah siang (Biru langit)
  if (kode === 2 || kode === 3 || kode === 45) return '#475569'; // Berawan/Mendung
  return '#1e293b'; // Hujan / Badai (Abu gelap)
}

export default function App() {
  // State Wajib (Level 1)
  const [searchInput, setSearchInput] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // State Tambahan (Level 2)
  const [history, setHistory] = useState([]); // Simpan maks 5 kota terakhir
  const [refreshTrigger, setRefreshTrigger] = useState(0); // Pemicu tombol refresh

  // useEffect berjalan saat searchInput berubah ATAU tombol refresh ditekan
  useEffect(() => {
    if (!searchInput.trim()) {
      setWeatherData(null);
      setError(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    // Debounce 500ms
    const timeoutId = setTimeout(async () => {
      setLoading(true);
      setError(null);

      try {
        // STEP 1: Geocoding API
        const geoUrl =
          `https://geocoding-api.open-meteo.com/v1/search` +
          `?name=${encodeURIComponent(searchInput.trim())}&count=1&language=id`;
        const geoRes = await fetch(geoUrl, { signal: controller.signal });
        const geoJson = await geoRes.json();

        if (!geoJson.results || geoJson.results.length === 0) {
          throw new Error(`Kota "${searchInput}" tidak ditemukan`);
        }

        const lokasi = geoJson.results[0];

        // STEP 2: Forecast API (ditambah parameter daily min/max & timezone=auto)
        const cuacaUrl =
          `https://api.open-meteo.com/v1/forecast` +
          `?latitude=${lokasi.latitude}&longitude=${lokasi.longitude}` +
          `&current_weather=true` +
          `&daily=temperature_2m_max,temperature_2m_min` +
          `&timezone=auto`;
        const cuacaRes = await fetch(cuacaUrl, { signal: controller.signal });
        const cuacaJson = await cuacaRes.json();

        const current = cuacaJson.current_weather;
        const daily = cuacaJson.daily;

        setWeatherData({
          kota: lokasi.name,
          negara: lokasi.country,
          suhu: current.temperature,
          angin: current.windspeed,
          arahAngin: current.winddirection,
          kode: current.weathercode,
          isDay: current.is_day, // 1 = Siang, 0 = Malam
          suhuMax: daily.temperature_2m_max[0],
          suhuMin: daily.temperature_2m_min[0],
        });

        // FITUR LEVEL 2 (4): Simpan ke riwayat pencarian (maks 5 kota unik)
        setHistory((prev) => {
          const filtered = prev.filter(
            (item) => item.toLowerCase() !== lokasi.name.toLowerCase()
          );
          return [lokasi.name, ...filtered].slice(0, 5);
        });
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message);
          setWeatherData(null);
        }
      } finally {
        setLoading(false);
      }
    }, 500);

    // Cleanup function
    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [searchInput, refreshTrigger]);

  const info = weatherData ? getWeatherInfo(weatherData.kode) : null;
  const dynamicBg = getDynamicBackground(weatherData);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: dynamicBg }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>🌦️ WeatherFinder</Text>
      <Text style={styles.subtitle}>Pantau cuaca real-time & detail harian</Text>

      {/* Input Pencarian */}
      <TextInput
        style={styles.input}
        placeholder="Ketik nama kota (cth: Medan, Tokyo)"
        placeholderTextColor="#888"
        value={searchInput}
        onChangeText={setSearchInput}
        autoCorrect={false}
      />

      {/* FITUR LEVEL 2 (4): Riwayat Pencarian (Chip yang bisa di-tap) */}
      {history.length > 0 && (
        <View style={styles.historyContainer}>
          <Text style={styles.historyTitle}>Terakhir dicari:</Text>
          <View style={styles.chipRow}>
            {history.map((kota, index) => (
              <TouchableOpacity
                key={index}
                style={styles.chip}
                onPress={() => setSearchInput(kota)}
              >
                <Text style={styles.chipText}>🕘 {kota}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Kondisi 1: Loading */}
      {loading && (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#34d399" />
          <Text style={styles.loadingText}>Mengambil data satelit...</Text>
        </View>
      )}

      {/* Kondisi 2: Error */}
      {error && !loading && (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>❌ {error}</Text>
        </View>
      )}

      {/* Kondisi 3: Sukses */}
      {weatherData && !loading && !error && (
        <View style={styles.resultCard}>
          {/* FITUR LEVEL 2 (2): Indikator Siang / Malam */}
          <View
            style={[
              styles.dayBadge,
              { backgroundColor: weatherData.isDay === 1 ? '#fef3c7' : '#e2e8f0' },
            ]}
          >
            <Text style={styles.dayBadgeText}>
              {weatherData.isDay === 1 ? '☀️ Siang Hari' : '🌙 Malam Hari'}
            </Text>
          </View>

          <Text style={styles.cityName}>{weatherData.kota}</Text>
          <Text style={styles.country}>{weatherData.negara}</Text>

          <Text style={styles.emoji}>{info.emoji}</Text>
          <Text style={styles.temp}>{weatherData.suhu}°C</Text>
          <Text style={styles.weatherLabel}>{info.label}</Text>

          {/* FITUR LEVEL 2 (3): Suhu Min / Maks Harian */}
          <View style={styles.minMaxBox}>
            <Text style={styles.minMaxText}>
              ⬇️ Min: {weatherData.suhuMin}°C   |   ⬆️ Maks: {weatherData.suhuMax}°C
            </Text>
          </View>

          <View style={styles.divider} />

          {/* FITUR LEVEL 2 (1): Kecepatan & Arah Mata Angin */}
          <Text style={styles.windText}>
            💨 Angin: {weatherData.angin} km/jam ({getWindDirection(weatherData.arahAngin)} · {weatherData.arahAngin}°)
          </Text>

          {/* FITUR LEVEL 2 (5): Tombol Refresh / Cari Ulang */}
          <TouchableOpacity
            style={styles.refreshBtn}
            onPress={() => setRefreshTrigger((prev) => prev + 1)}
          >
            <Text style={styles.refreshBtnText}>🔄 Perbarui Cuaca</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Kondisi 4: Kosong */}
      {!searchInput && !loading && (
        <View style={styles.center}>
          <Text style={styles.hint}>🔍 Mulai ketik nama kota di atas</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 24, paddingTop: 60, paddingBottom: 40, minHeight: '100%' },
  title: { fontSize: 30, fontWeight: '700', color: '#ffffff', textAlign: 'center' },
  subtitle: { fontSize: 13, color: '#cbd5e1', textAlign: 'center', marginTop: 4 },
  input: {
    borderWidth: 2,
    borderColor: '#34d399',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    backgroundColor: '#ffffff',
    color: '#0f172a',
    marginTop: 20,
  },
  historyContainer: { marginTop: 14 },
  historyTitle: { color: '#cbd5e1', fontSize: 12, marginBottom: 6 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  chipText: { color: '#ffffff', fontSize: 13 },
  center: { alignItems: 'center', marginTop: 48 },
  loadingText: { color: '#e2e8f0', marginTop: 12, fontSize: 14 },
  hint: { color: '#cbd5e1', fontSize: 15 },
  errorCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    marginTop: 28,
    borderLeftWidth: 5,
    borderLeftColor: '#ef4444',
  },
  errorText: { color: '#dc2626', fontSize: 15, fontWeight: '600' },
  resultCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    marginTop: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5,
  },
  dayBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 10,
  },
  dayBadgeText: { fontSize: 12, fontWeight: '700', color: '#1e293b' },
  cityName: { fontSize: 28, fontWeight: '700', color: '#0f172a' },
  country: { fontSize: 14, color: '#64748b', marginTop: 2 },
  emoji: { fontSize: 64, marginVertical: 10 },
  temp: { fontSize: 50, fontWeight: '800', color: '#059669' },
  weatherLabel: { fontSize: 18, fontWeight: '600', color: '#334155', marginTop: 2 },
  minMaxBox: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    marginTop: 14,
  },
  minMaxText: { fontSize: 13, fontWeight: '600', color: '#334155' },
  divider: { height: 1, backgroundColor: '#e2e8f0', alignSelf: 'stretch', marginVertical: 16 },
  windText: { fontSize: 14, color: '#475569', fontWeight: '500' },
  refreshBtn: {
    marginTop: 18,
    backgroundColor: '#059669',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  refreshBtnText: { color: '#ffffff', fontWeight: '700', fontSize: 14 },
});