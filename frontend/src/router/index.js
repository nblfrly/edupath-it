import { createRouter, createWebHistory } from 'vue-router'
import MainLayout from '../layouts/MainLayout.vue'
import HomeView from '../views/HomeView.vue'
import { user, isAdmin } from '../services/session'

const auth = () => import('../views/AuthView.vue')
const history = () => import('../views/HistoryView.vue')
const admin = () => import('../views/AdminView.vue')
const page = (path, title, component, access = 'public') => ({
  path,
  component,
  meta: { title, access },
})

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash === '#jalur')
      return {
        el: to.hash,
        top: document.querySelector('header').offsetHeight,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      }
    return { top: 0 }
  },
  routes: [
    {
      path: '/',
      component: MainLayout,
      children: [
        page('', 'Beranda', HomeView),
        page('program', 'Program', () => import('../views/ProgramsView.vue')),
        page('program/:id', 'Detail program', () => import('../views/ProgramDetailView.vue')),
        page('jalur', 'Jalur karier', () => import('../views/PathwaysView.vue')),
        page('jalur/:slug', 'Detail jalur', () => import('../views/PathwayDetailView.vue')),
        page('masuk', 'Masuk', auth, 'guest'),
        page('daftar', 'Daftar', auth, 'guest'),
        page('kata-sandi', 'Ganti kata sandi', () => import('../views/PasswordView.vue'), 'user'),
        page('progres', 'Progres belajar', () => import('../views/ProgressView.vue'), 'user'),
        page('review-cv', 'Review CV', () => import('../views/ReviewView.vue'), 'user'),
        page('review-cv/:id', 'Hasil review', history, 'user'),
        page('riwayat', 'Riwayat review', history, 'user'),
        page('admin', 'Dashboard admin', () => import('../views/DashboardView.vue'), 'admin'),
        page('admin/pengguna', 'Kelola pengguna', () => import('../views/UsersView.vue'), 'super_admin'),
        page('admin/program', 'Kelola program', admin, 'admin'),
        page('admin/program/baru', 'Tambah program', admin, 'admin'),
        page('admin/program/:id', 'Edit program', admin, 'admin'),
        page(
          ':pathMatch(.*)*',
          'Halaman tidak ditemukan',
          () => import('../views/NotFoundView.vue'),
        ),
      ],
    },
  ],
})

router.beforeEach((to) => {
  const access = to.meta.access
  if (access === 'guest' && user.value) return '/'
  if (['user', 'admin', 'super_admin'].includes(access) && !user.value) {
    return { path: '/masuk', query: { next: to.fullPath } }
  }
  if (access === 'super_admin' && user.value.role !== 'super_admin') return '/'
  if (access === 'admin' && !isAdmin.value) return '/'
})

router.afterEach((to) => {
  document.title = to.meta.title + ' · EduPath IT'
})
export default router
