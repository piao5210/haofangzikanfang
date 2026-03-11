<template>
  <div class="mx-auto max-w-md px-4 pb-20 pt-4">
    <div class="flex items-center justify-between">
      <div class="text-lg font-extrabold text-slate-900">留言板</div>
      <button class="rounded-xl bg-orange-500 px-3 py-2 text-sm text-white" @click="openWechatPopup">技术支持</button>
    </div>

    <div class="mt-4 rounded-2xl bg-white p-4 ring-1 ring-slate-100">
      <div class="text-sm font-semibold text-slate-900">我要留言</div>
      <div class="mt-3 grid gap-2">
        <input v-model="form.name" class="rounded-xl border border-slate-200 px-3 py-2 text-sm" placeholder="姓名（必填）" />
        <input v-model="form.phone" class="rounded-xl border border-slate-200 px-3 py-2 text-sm" placeholder="电话（选填）" />
        <textarea v-model="form.content" class="min-h-24 rounded-xl border border-slate-200 px-3 py-2 text-sm" placeholder="留言内容（必填）"></textarea>
        <button class="rounded-xl bg-orange-500 px-3 py-3 text-sm text-white" :disabled="posting" @click="submit">
          {{ posting ? '提交中...' : '提交留言' }}
        </button>
        <div v-if="error" class="text-xs text-rose-600">{{ error }}</div>
      </div>
    </div>

    <div class="mt-5">
      <div class="flex items-center justify-between">
        <div class="text-sm font-semibold text-slate-900">最新留言</div>
        <button class="text-xs text-slate-500" @click="load">刷新</button>
      </div>

      <div class="mt-3 grid gap-3">
        <div v-for="m in items" :key="m.id" class="rounded-2xl bg-white p-4 ring-1 ring-slate-100">
          <div class="flex items-center justify-between">
            <div class="text-sm font-semibold text-slate-900">{{ m.name }}</div>
            <div class="text-xs text-slate-500">{{ fmt(m.created_at) }}</div>
          </div>
          <div class="mt-2 whitespace-pre-wrap text-sm text-slate-700">{{ m.content }}</div>
        </div>
        <div v-if="!loading && items.length === 0" class="rounded-2xl bg-white p-6 text-center text-slate-500 ring-1 ring-slate-100">
          暂无留言
        </div>
      </div>
    </div>
  </div>

  <MobileNav />
</template>

<script setup>
import { onMounted, ref } from 'vue'
import MobileNav from '../components/MobileNav.vue'
import { api } from '../api.js'
import { openWechatPopup } from '../state.js'

const items = ref([])
const loading = ref(false)
const posting = ref(false)
const error = ref('')
const form = ref({ name: '', phone: '', content: '' })

function fmt(iso) {
  try {
    const d = new Date(iso)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  } catch {
    return iso
  }
}

async function load() {
  loading.value = true
  try {
    const data = await api.listMessages(30)
    items.value = data.items || []
  } finally {
    loading.value = false
  }
}

async function submit() {
  error.value = ''
  if (!form.value.name.trim() || !form.value.content.trim()) {
    error.value = '请填写姓名和留言内容'
    return
  }
  posting.value = true
  try {
    await api.postMessage({ ...form.value })
    form.value = { name: '', phone: '', content: '' }
    await load()
  } catch (e) {
    error.value = e.message || '提交失败'
  } finally {
    posting.value = false
  }
}

onMounted(load)
</script>

