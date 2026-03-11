<template>
  <div class="mx-auto max-w-md px-4 pb-20 pt-4">
    <div class="flex items-center justify-between">
      <div class="text-lg font-extrabold text-slate-900">{{ typeLabel }}</div>
      <button class="rounded-xl bg-orange-500 px-3 py-2 text-sm text-white" @click="openWechatPopup">技术支持</button>
    </div>

    <div class="mt-4 flex gap-2">
      <input
        v-model="q"
        class="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-orange-500/20"
        placeholder="搜索：小区/标题/地址"
      />
      <button class="rounded-xl bg-orange-500 px-4 py-2 text-sm text-white" @click="refresh">搜索</button>
    </div>

    <div class="mt-4 grid gap-3">
      <ListingCard v-for="it in items" :key="it.id" :item="it" />
      <div v-if="!loading && items.length === 0" class="rounded-2xl bg-white p-6 text-center text-slate-500 ring-1 ring-slate-100">
        暂无房源
      </div>
    </div>

    <button
      v-if="items.length < total"
      class="mt-4 w-full rounded-xl bg-white px-3 py-3 text-sm text-slate-800 ring-1 ring-slate-200"
      :disabled="loading"
      @click="loadMore"
    >
      {{ loading ? '加载中...' : '加载更多' }}
    </button>
  </div>

  <MobileNav />
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import ListingCard from '../components/ListingCard.vue'
import MobileNav from '../components/MobileNav.vue'
import { api } from '../api.js'
import { openWechatPopup } from '../state.js'

const route = useRoute()
const type = computed(() => (route.params.type === 'rent' ? 'rent' : 'sale'))
const typeLabel = computed(() => (type.value === 'rent' ? '租房' : '二手房'))

const q = ref('')
const items = ref([])
const total = ref(0)
const loading = ref(false)
const offset = ref(0)
const limit = 20

async function refresh() {
  offset.value = 0
  items.value = []
  await loadMore()
}

async function loadMore() {
  loading.value = true
  try {
    const data = await api.listPublicListings({ type: type.value, q: q.value, limit, offset: offset.value })
    total.value = data.total || 0
    items.value = items.value.concat(data.items || [])
    offset.value += limit
  } finally {
    loading.value = false
  }
}

onMounted(refresh)

// 监听路由参数type的变化，当它变化时重新加载数据
watch(() => route.params.type, () => {
  refresh()
})
</script>

