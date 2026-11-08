<script setup>
import { ref, onMounted } from "vue";
import axios from "axios";

const pesan = ref("Memuat...");

onMounted(async () => {
  const res = await axios.get("http://localhost:3000/api/halo");
  pesan.value = res.data.pesan;
});
</script>

<template>
  <h1>{{ pesan }}</h1>
</template>
