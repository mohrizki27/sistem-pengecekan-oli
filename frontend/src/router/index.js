import { createRouter, createWebHistory } from 'vue-router';
import CekOliView from '../views/CekOliView.vue';
import RiwayatView from '../views/RiwayatView.vue';

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'cek', component: CekOliView },
    { path: '/riwayat', name: 'riwayat', component: RiwayatView },
  ],
});
