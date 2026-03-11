import { createRouter, createWebHashHistory } from 'vue-router'
import Home from './pages/Home.vue'
import Listings from './pages/Listings.vue'
import ListingDetail from './pages/ListingDetail.vue'
import MessageBoard from './pages/MessageBoard.vue'
import AdminLogin from './pages/admin/AdminLogin.vue'
import AdminLayout from './pages/admin/AdminLayout.vue'
import AdminListings from './pages/admin/AdminListings.vue'
import AdminSettings from './pages/admin/AdminSettings.vue'
import AdminMessages from './pages/admin/AdminMessages.vue'

function isAuthed() {
  return !!localStorage.getItem('admin_token')
}

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: Home },
    { path: '/list/:type', component: Listings },
    { path: '/detail/:id', component: ListingDetail },
    { path: '/messages', component: MessageBoard },
    { path: '/admin/login', component: AdminLogin },
    {
      path: '/admin',
      component: AdminLayout,
      children: [
        { path: 'listings', component: AdminListings },
        { path: 'settings', component: AdminSettings },
        { path: 'messages', component: AdminMessages }
      ]
    }
  ]
})

router.beforeEach((to) => {
  if (to.path.startsWith('/admin') && to.path !== '/admin/login') {
    if (!isAuthed()) return '/admin/login'
  }
})

