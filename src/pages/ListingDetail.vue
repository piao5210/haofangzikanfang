<template>
  <div class="mx-auto max-w-md px-4 pb-24 pt-4">
    <div class="flex items-center justify-between">
      <button class="text-sm text-slate-600" @click="$router.back()">返回</button>
      <button class="rounded-xl bg-orange-500 px-3 py-2 text-sm text-white" @click="openWechatPopup">技术支持</button>
    </div>

    <div v-if="loading" class="mt-4 rounded-2xl bg-white p-6 text-center text-slate-500 ring-1 ring-slate-100">加载中...</div>
    <div v-else-if="!item" class="mt-4 rounded-2xl bg-white p-6 text-center text-slate-500 ring-1 ring-slate-100">房源不存在</div>

    <div v-else class="mt-4">
      <div class="relative">
        <img :src="item.cover_url" class="h-52 w-full rounded-2xl bg-slate-200 object-cover" alt="cover" />
        <button v-if="item.vr_url" class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-medium text-white shadow-lg" @click="showVrModal = true">进入VR看房</button>
      </div>
      <div class="mt-3">
        <div class="text-lg font-extrabold text-slate-900">{{ item.title }}</div>
        <div class="mt-1 text-sm text-slate-600">{{ item.community }} · {{ item.address }}</div>
        <div class="mt-2 flex items-end justify-between">
          <div class="text-2xl font-extrabold text-orange-500">{{ item.price }}{{ item.unit }}</div>
          <div class="text-sm text-slate-600">{{ item.area_m2 }}㎡ · 浏览 {{ item.views + 1 }}</div>
        </div>
        <div v-if="item.type === 'sale' && item.price && item.area_m2" class="mt-1 text-sm text-slate-600">
          单价：{{ Math.round(item.price * 10000 / item.area_m2) }}元/㎡
        </div>
        <div v-if="item.tags?.length" class="mt-3 flex flex-wrap gap-2">
          <span v-for="(t, idx) in item.tags" :key="idx" class="rounded-full bg-orange-100 px-2.5 py-1 text-xs text-orange-700">{{ t }}</span>
        </div>
      </div>

      <div v-if="item.gallery?.length" class="mt-5">
        <div class="text-sm font-semibold text-slate-900">更多图片</div>
        <div class="mt-2 relative">
          <div class="h-64 w-full rounded-xl bg-slate-200 overflow-hidden">
            <img :src="currentImage" class="h-full w-full object-cover transition-opacity duration-300" alt="gallery" />
          </div>
          <div class="flex justify-between mt-2">
            <button class="rounded-full bg-orange-500 px-3 py-1 text-sm text-white" @click="prevImage" :disabled="currentIndex === 0">上一张</button>
            <div class="text-sm text-slate-500">{{ currentIndex + 1 }} / {{ item.gallery.length }}</div>
            <button class="rounded-full bg-orange-500 px-3 py-1 text-sm text-white" @click="nextImage" :disabled="currentIndex === item.gallery.length - 1">下一张</button>
          </div>
        </div>
      </div>

      <div class="mt-5 rounded-2xl bg-white p-4 ring-1 ring-slate-100">
        <div class="text-sm font-semibold text-slate-900">房源描述</div>
        <div class="mt-2 whitespace-pre-wrap text-sm text-slate-700">{{ item.description || '暂无描述' }}</div>
      </div>
    </div>
  </div>

  <div v-if="item" class="fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur border-t border-slate-200">
    <div class="mx-auto max-w-md grid grid-cols-3 gap-2 px-4 py-3">
      <button class="rounded-xl bg-orange-500 px-3 py-3 text-sm text-white" @click="handleWechatConsult">微信咨询</button>
      <a class="rounded-xl bg-orange-500 px-3 py-3 text-center text-sm text-white" :href="`tel:${item.phone || '13800000000'}`">拨打电话</a>
      <button class="rounded-xl bg-white px-3 py-3 text-sm text-slate-900 ring-1 ring-slate-200" @click="share">分享</button>
    </div>
  </div>

  <!-- 微信二维码模态框 -->
  <div v-if="showWechatQrModal && item?.wechat_qr_url" class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
    <div class="w-full max-w-sm rounded-2xl bg-white p-6">
      <div class="flex items-center justify-between mb-4">
        <div class="text-lg font-semibold text-slate-900">微信二维码</div>
        <button class="text-slate-500 hover:text-slate-900" @click="showWechatQrModal = false">关闭</button>
      </div>
      <div class="flex justify-center">
        <img :src="item.wechat_qr_url" class="max-h-64 max-w-full" alt="微信二维码" />
      </div>
      <div class="mt-4 text-center text-sm text-slate-600">扫码添加微信咨询</div>
    </div>
  </div>

  <!-- VR看房模态框 -->
  <div v-if="showVrModal && item?.vr_url" class="fixed inset-0 z-50 flex flex-col bg-black p-0">
    <div class="flex items-center justify-between p-4 bg-black text-white">
      <div class="text-lg font-semibold">VR看房</div>
      <button class="text-white hover:text-orange-300 text-xl font-bold" @click="showVrModal = false">退出</button>
    </div>
    <div class="flex-1 w-full">
      <iframe :src="item.vr_url" class="w-full h-full" frameborder="0" allowfullscreen></iframe>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { api } from '../api.js'
import { openWechatPopup } from '../state.js'

const route = useRoute()
const item = ref(null)
const loading = ref(true)
const showVrModal = ref(false)
const showWechatQrModal = ref(false)
const currentIndex = ref(0)

const currentImage = computed(() => {
  if (!item.value?.gallery?.length) return ''
  return item.value.gallery[currentIndex.value]
})

onMounted(async () => {
  try {
    item.value = await api.publicListingDetail(route.params.id)
  } finally {
    loading.value = false
  }
})

async function share() {
  const url = location.href
  const title = item.value?.title || '好房子全景看房'
  if (navigator.share) {
    try {
      await navigator.share({ title, text: '房源详情', url })
      return
    } catch {}
  }
  alert('如需分享到朋友圈，请接入公众号 JSSDK（已预留后端接口）。')
}

function handleWechatConsult() {
  if (item.value?.wechat_qr_url) {
    showWechatQrModal.value = true
  } else {
    openWechatPopup()
  }
}

function prevImage() {
  if (currentIndex.value > 0) {
    currentIndex.value--
  }
}

function nextImage() {
  if (item.value?.gallery && currentIndex.value < item.value.gallery.length - 1) {
    currentIndex.value++
  }
}
</script>

