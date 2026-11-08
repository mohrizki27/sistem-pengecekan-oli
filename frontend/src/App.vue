<script setup>
import { RouterLink, RouterView } from 'vue-router';
</script>

<template>
  <header class="topbar">
    <div class="wrap bar">
      <RouterLink to="/" class="brand">
        <span class="brand-mark">K</span>
        <span>Kahe Garasi <small>Cek Oli</small></span>
      </RouterLink>
      <nav>
        <RouterLink to="/">Cek</RouterLink>
        <RouterLink to="/riwayat">Riwayat</RouterLink>
      </nav>
    </div>
  </header>
  <main class="wrap">
    <RouterView />
  </main>
</template>
