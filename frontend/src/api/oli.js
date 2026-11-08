import axios from 'axios';

const http = axios.create({ baseURL: '/api', timeout: 30000 });

// Kirim foto + level dipstick + KM ke backend. Backend memanggil ML service.
export async function cekOli({ foto, level, km }) {
  const form = new FormData();
  form.append('foto', foto);
  form.append('level', level);
  form.append('km', km);
  const { data } = await http.post('/cek-oli', form);
  return data;
}

// Riwayat disimpan di browser (localStorage) selama backend belum punya database.
const KEY = 'kahe-garasi-riwayat';

export function ambilRiwayat() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

export function simpanRiwayat(item) {
  const list = [{ ...item, waktu: new Date().toISOString() }, ...ambilRiwayat()].slice(0, 50);
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* penyimpanan penuh / diblokir: abaikan */
  }
}

export function hapusRiwayat() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* abaikan */
  }
}
