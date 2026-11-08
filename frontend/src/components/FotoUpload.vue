<script setup>
import { ref, onBeforeUnmount } from 'vue';

const emit = defineEmits(['change']);
const preview = ref('');
const nama = ref('');
const input = ref(null);

function pilih(e) {
  const file = e.target.files[0];
  if (!file) return;
  if (preview.value) URL.revokeObjectURL(preview.value);
  preview.value = URL.createObjectURL(file);
  nama.value = file.name;
  emit('change', file);
}

function reset() {
  if (preview.value) URL.revokeObjectURL(preview.value);
  preview.value = '';
  nama.value = '';
  if (input.value) input.value.value = '';
  emit('change', null);
}

defineExpose({ reset });
onBeforeUnmount(() => preview.value && URL.revokeObjectURL(preview.value));
</script>

<template>
  <div class="field">
    <label class="label">Foto dipstick</label>
    <label class="drop" :class="{ filled: preview }">
      <img v-if="preview" :src="preview" alt="Pratinjau foto dipstick" />
      <div v-else class="drop-empty">
        <strong>Ketuk untuk ambil / pilih foto</strong>
        <span>Foto bagian dipstick yang berminyak, di tempat terang, latar putih lebih baik.</span>
      </div>
      <input ref="input" type="file" accept="image/*" capture="environment" @change="pilih" />
    </label>
    <p v-if="nama" class="hint">
      {{ nama }} ·
      <button type="button" class="link" @click="reset">ganti foto</button>
    </p>
  </div>
</template>
