<script setup>
import { ref, computed } from 'vue';
import FotoUpload from '../components/FotoUpload.vue';
import FormDipstick from '../components/FormDipstick.vue';
import HasilCek from '../components/HasilCek.vue';
import { cekOli, simpanRiwayat } from '../api/oli';

const foto = ref(null);
const level = ref('middle');
const km = ref('');
const hasil = ref(null);
const loading = ref(false);
const error = ref('');
const uploader = ref(null);

const siap = computed(() => foto.value && km.value !== '' && Number(km.value) >= 0);

async function kirim() {
  if (!siap.value || loading.value) return;
  loading.value = true;
  error.value = '';
  hasil.value = null;
  try {
    const data = await cekOli({ foto: foto.value, level: level.value, km: Number(km.value) });
    hasil.value = data;
    simpanRiwayat(data);
  } catch (e) {
    error.value =
      e.response?.data?.message ||
      (e.code === 'ECONNABORTED'
        ? 'Server terlalu lama merespons. Coba lagi.'
        : 'Tidak bisa terhubung ke server. Pastikan backend dan ML service sudah berjalan.');
  } finally {
    loading.value = false;
  }
}

function ulang() {
  hasil.value = null;
  error.value = '';
  km.value = '';
  level.value = 'middle';
  uploader.value?.reset();
}
</script>

<template>
  <div class="page">
    <h1>Cek kondisi oli</h1>
    <p class="lead">
      Foto dipstick, pilih posisi oli, dan masukkan jarak tempuh. Sistem menganalisis warna oli lalu
      memberi saran: ganti, tambah, atau biarkan.
    </p>

    <form class="card" @submit.prevent="kirim">
      <FotoUpload ref="uploader" @change="(f) => (foto = f)" />
      <FormDipstick v-model:level="level" v-model:km="km" />

      <p v-if="error" class="error" role="alert">{{ error }}</p>

      <button class="btn" type="submit" :disabled="!siap || loading">
        {{ loading ? 'Menganalisis…' : 'Cek oli' }}
      </button>
    </form>

    <HasilCek v-if="hasil" :hasil="hasil" />
    <button v-if="hasil" class="btn ghost" type="button" @click="ulang">Cek lagi</button>

    <details class="panduan">
      <summary>Panduan warna oli</summary>
      <ul>
        <li><i class="dot" style="background: #c98a1b"></i> Kuning kecoklatan: masih bagus.</li>
        <li><i class="dot" style="background: #a8652a"></i> Coklat muda: kualitas menurun, perhatikan level dan KM.</li>
        <li><i class="dot" style="background: #1b1b1b"></i> Hitam pekat: wajib diganti.</li>
        <li><i class="dot" style="background: #d9d4c7"></i> Putih / keruh: tercampur air, ganti segera.</li>
      </ul>
      <p class="hint">
        Level Lower perlu ditambah, Middle ideal, Upper berlebihan (berisiko masuk ruang bakar).
        Standar ganti oli umumnya setiap 5.000 km, namun ikuti rekomendasi pabrikan mobil Anda.
      </p>
    </details>
  </div>
</template>
