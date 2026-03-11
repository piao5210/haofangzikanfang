<template>
  <div class="mx-auto max-w-md px-4 pb-20 pt-4">
    <div class="flex items-center justify-between">
      <div>
        <div class="text-xl font-extrabold text-slate-900">好房子全景看房</div>
        <div class="text-xs text-slate-500">二手房 · 租房 · VR看房</div>
      </div>
      <div class="flex gap-2">
        <button class="rounded-xl bg-gray-200 px-3 py-2 text-sm text-slate-700" @click="openLoginModal">管理员登录</button>
        <button class="rounded-xl bg-orange-500 px-3 py-2 text-sm text-white" @click="openWechatPopup">技术支持</button>
      </div>
    </div>

    <div class="mt-4">
      <Carousel :items="carouselItems" />
      <div class="mt-2 text-xs text-slate-500">
             </div>
    </div>

    <div class="mt-5 grid grid-cols-2 gap-3">
      <RouterLink to="/list/sale" class="rounded-2xl bg-orange-500 p-4 shadow-sm ring-1 ring-orange-600">
        <div class="text-base font-bold text-white">二手房</div>
        <div class="mt-1 text-xs text-orange-100">精选房源 · 支持VR</div>
      </RouterLink>
      <RouterLink to="/list/rent" class="rounded-2xl bg-orange-500 p-4 shadow-sm ring-1 ring-orange-600">
        <div class="text-base font-bold text-white">租房</div>
        <div class="mt-1 text-xs text-orange-100">整租/合租 · 快速联系</div>
      </RouterLink>
    </div>



    <div class="mt-6">
      <div class="flex items-center justify-between">
        <div class="text-sm font-semibold text-slate-900">最新二手房</div>
        <RouterLink class="text-xs text-slate-500" to="/list/sale">查看更多</RouterLink>
      </div>
      <div class="mt-3 grid gap-3">
        <ListingCard v-for="it in latestSale" :key="it.id" :item="it" />
      </div>
    </div>

    <div class="mt-6">
      <div class="flex items-center justify-between">
        <div class="text-sm font-semibold text-slate-900">最新租房</div>
        <RouterLink class="text-xs text-slate-500" to="/list/rent">查看更多</RouterLink>
      </div>
      <div class="mt-3 grid gap-3">
        <ListingCard v-for="it in latestRent" :key="it.id" :item="it" />
      </div>
    </div>
  </div>

  <MobileNav />

  <!-- 登录模态框 -->
  <div v-if="loginModalVisible" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" @click.self="loginModalVisible = false">
    <div class="w-full max-w-sm rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
      <div class="flex items-center justify-between">
        <div class="text-xl font-extrabold text-slate-900">管理员登录</div>
        <button class="text-slate-400 hover:text-slate-600" @click="loginModalVisible = false">×</button>
      </div>
      <div class="mt-1 text-xs text-slate-500">默认账号密码见 `.env.example`</div>

      <div class="mt-4 grid gap-2">
        <input v-model="username" class="rounded-xl border border-slate-200 px-3 py-2 text-sm" placeholder="用户名" />
        <input v-model="password" type="password" class="rounded-xl border border-slate-200 px-3 py-2 text-sm" placeholder="密码" />
        <button class="rounded-xl bg-slate-900 px-3 py-3 text-sm text-white" :disabled="loading" @click="login">
          {{ loading ? '登录中...' : '登录' }}
        </button>
        <div v-if="error" class="text-xs text-rose-600">{{ error }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import Carousel from '../components/Carousel.vue'
import ListingCard from '../components/ListingCard.vue'
import MobileNav from '../components/MobileNav.vue'
import { api } from '../api.js'
import { loadSettings, openWechatPopup, state } from '../state.js'

const router = useRouter()
const latestSale = ref([])
const latestRent = ref([])

// 登录模态框相关
const loginModalVisible = ref(false)
const username = ref('admin')
const password = ref('admin123')
const loading = ref(false)
const error = ref('')

onMounted(async () => {
  await loadSettings()
  const sale = await api.listPublicListings({ type: 'sale', limit: 3, offset: 0 })
  const rent = await api.listPublicListings({ type: 'rent', limit: 3, offset: 0 })
  latestSale.value = sale.items || []
  latestRent.value = rent.items || []
})

const carouselItems = computed(() => state.settings?.carousel?.items || [])

async function shareToTimeline() {
  // 1) 优先调用 Web Share（非微信也可用）
  if (navigator.share) {
    try {
      await navigator.share({ title: '好房子全景看房', text: '二手房/租房/VR看房', url: location.href })
      return
    } catch {}
  }
  // 2) 微信朋友圈真正分享需接入 JSSDK（后端签名接口已预留）
  alert('如需“分享到朋友圈”，需要接入微信公众号 JSSDK（已预留接口 /api/wechat/jssdk-config）。')
}

function openLoginModal() {
  loginModalVisible.value = true
}

async function login() {
  error.value = ''
  loading.value = true
  try {
    const data = await api.adminLogin({ username: username.value, password: password.value })
    localStorage.setItem('admin_token', data.token)
    router.replace('/admin/listings')
  } catch (e) {
    error.value = '账号或密码错误'
  } finally {
    loading.value = false
  }
}
</script>

