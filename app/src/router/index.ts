import { createRouter, createWebHistory } from 'vue-router';
import DirectoryPage from '../pages/DirectoryPage.vue';
export default createRouter({ history: createWebHistory(), routes: [{ path: '/', redirect: '/directories/organizations' }, { path: '/directories/:type', component: DirectoryPage }] });
