<script setup>
import { ref } from 'vue';
import { ambilRiwayat, hapusRiwayat } from '../api/oli';

const NAMA_WARNA = {
  kuning_kecoklatan: 'Kuning kecoklatan',
  coklat_muda: 'Coklat muda',
  hitam_pekat: 'Hitam pekat',
  putih_keruh: 'Putih / keruh',
};

const daftar = ref(ambilRiwayat());

function tone(k = '') {
  const u = k.toUpperCase();
  if (u.startsWith('GANTI')) return 'bad';
  if (u.startsWith('TAMBAH') || u.startsWith('FOTO')) return 'warn';
  return 'ok';
}

function tanggal(iso) {
  return new Date(iso).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
}

function kosongkan() {
  if (confirm('Hapus semua riwayat di perangkat ini?')) {
    hapusRiwayat();
    daftar.value = [];
  }
}
</script>

<template>
  <div class="page">
    <h1>Riwayat pengecekan</h1>
    <p class="lead">Disimpan di browser perangkat ini (maksimal 50 data terakhir).</p>

    <p v-if="!daftar.length" class="empty">Belum ada riwayat. Lakukan pengecekan pertama Anda.</p>

    <ul v-else class="riwayat">
      <li v-for="(r, i) in daftar" :key="i" :class="tone(r.keputusan)">
        <div>
          <strong>{{ r.keputusan }}</strong>
          <span>{{ NAMA_WARNA[r.warna] || r.warna }} · {{ r.level }} · {{ Number(r.km).toLocaleString('id-ID') }} km</span>
        </div>
        <time>{{ tanggal(r.waktu) }}</time>
      </li>
    </ul>

    <button v-if="daftar.length" class="btn ghost" type="button" @click="kosongkan">Hapus riwayat</button>
  </div>
</template>
