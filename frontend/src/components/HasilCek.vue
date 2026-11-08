<script setup>
import { computed } from 'vue';

const props = defineProps({ hasil: { type: Object, required: true } });

const NAMA_WARNA = {
  kuning_kecoklatan: 'Kuning kecoklatan',
  coklat_muda: 'Coklat muda',
  hitam_pekat: 'Hitam pekat',
  putih_keruh: 'Putih / keruh',
};

const status = computed(() => {
  const k = (props.hasil.keputusan || '').toUpperCase();
  if (k.startsWith('FOTO')) return { tone: 'warn', judul: 'Foto kurang jelas' };
  if (k.startsWith('GANTI')) return { tone: 'bad', judul: props.hasil.keputusan };
  if (k.startsWith('TAMBAH')) return { tone: 'warn', judul: props.hasil.keputusan };
  return { tone: 'ok', judul: props.hasil.keputusan };
});

const saran = computed(() => {
  switch (status.value.tone) {
    case 'bad':
      return props.hasil.warna === 'putih_keruh'
        ? 'Oli tampak tercampur air. Segera ke bengkel dan periksa kemungkinan kebocoran.'
        : 'Oli sudah hitam pekat atau jarak tempuh sudah mencapai batas. Sebaiknya segera diganti.';
    case 'warn':
      return props.hasil.keputusan?.toUpperCase().startsWith('FOTO')
        ? 'Ulangi foto di tempat lebih terang, fokus pada bagian dipstick yang berminyak.'
        : 'Level oli rendah. Tambahkan oli sesuai spesifikasi mobil, lalu cek ulang.';
    default:
      return 'Kondisi oli masih baik. Tidak perlu diganti atau ditambah saat ini.';
  }
});

const persen = computed(() => Math.round((props.hasil.confidence ?? 0) * 100));
</script>

<template>
  <section class="hasil" :class="status.tone" aria-live="polite">
    <p class="eyebrow">Hasil pengecekan</p>
    <h2>{{ status.judul }}</h2>
    <p class="saran">{{ saran }}</p>

    <dl class="detail">
      <div>
        <dt>Warna terdeteksi</dt>
        <dd>{{ NAMA_WARNA[hasil.warna] || hasil.warna }}</dd>
      </div>
      <div>
        <dt>Keyakinan model</dt>
        <dd>
          {{ persen }}%
          <span class="meter"><i :style="{ width: persen + '%' }"></i></span>
        </dd>
      </div>
      <div>
        <dt>Posisi dipstick</dt>
        <dd class="cap">{{ hasil.level }}</dd>
      </div>
      <div>
        <dt>Jarak tempuh</dt>
        <dd>{{ Number(hasil.km).toLocaleString('id-ID') }} km</dd>
      </div>
    </dl>
  </section>
</template>
