<script setup>
const level = defineModel('level', { default: 'middle' });
const km = defineModel('km', { default: '' });

const opsiLevel = [
  { v: 'lower', label: 'Lower', ket: 'Bawah' },
  { v: 'middle', label: 'Middle', ket: 'Tengah' },
  { v: 'upper', label: 'Upper', ket: 'Atas' },
];
</script>

<template>
  <div class="field">
    <span class="label">Posisi oli di dipstick</span>
    <div class="seg" role="radiogroup" aria-label="Posisi oli di dipstick">
      <label v-for="o in opsiLevel" :key="o.v" :class="{ on: level === o.v }">
        <input type="radio" name="level" :value="o.v" v-model="level" />
        <b>{{ o.label }}</b>
        <small>{{ o.ket }}</small>
      </label>
    </div>
  </div>

  <div class="field">
    <label class="label" for="km">KM sejak ganti oli terakhir</label>
    <input
      id="km"
      class="input"
      type="number"
      inputmode="numeric"
      min="0"
      step="1"
      placeholder="contoh: 4200"
      v-model="km"
    />
  </div>
</template>
