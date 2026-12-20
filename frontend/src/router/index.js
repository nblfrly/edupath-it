import { createRouter, createWebHistory } from 'vue-router'
import MainLayout from '../layouts/MainLayout.vue'
import HomeView from '../views/HomeView.vue'
import PendingView from '../views/PendingView.vue'

const pendingRoute = (path, title) => ({ path, component: PendingView, meta: { title } })

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: (to, from, savedPosition) => savedPosition ?? { top: 0 },
  routes: [
    {
      path: '/',
      component: MainLayout,
      children: [
        { path: '', component: HomeView, meta: { title: 'Beranda' } },
        {
          path: 'program',
          component: () => import('../views/ProgramsView.vue'),
          meta: { title: 'Program' },
        },
        {
          path: 'program/:id',
          component: () => import('../views/ProgramDetailView.vue'),
          meta: { title: 'Detail program' },
        },
        {
          path: 'jalur',
          component: () => import('../views/PathwaysView.vue'),
          meta: { title: 'Jalur karier' },
        },
        {
          path: 'jalur/:slug',
          component: () => import('../views/PathwayDetailView.vue'),
          meta: { title: 'Detail jalur' },
        },
        pendingRoute('masuk', 'Masuk'),
        pendingRoute('daftar', 'Daftar'),
        pendingRoute('progres', 'Progres belajar'),
        pendingRoute('review-cv', 'Review CV AI'),
        pendingRoute('review-cv/:id', 'Hasil review'),
        pendingRoute('riwayat', 'Riwayat review'),
        pendingRoute('admin', 'Dashboard admin'),
        pendingRoute('admin/program', 'Kelola program'),
        {
          path: ':pathMatch(.*)*',
          component: () => import('../views/NotFoundView.vue'),
          meta: { title: 'Halaman tidak ditemukan' },
        },
      ],
    },
  ],
})

router.afterEach((to) => {
  document.title = to.meta.title + ' · EduPath IT'
})
export default router
