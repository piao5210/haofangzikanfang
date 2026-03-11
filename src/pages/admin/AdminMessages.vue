<template>
  <div class="grid gap-4">
    <div class="rounded-2xl bg-white p-4 ring-1 ring-slate-100">
      <div class="flex items-center justify-between">
        <div class="text-base font-bold text-slate-900">留言管理</div>
        <button class="rounded-xl bg-slate-900 px-3 py-2 text-sm text-white" @click="load">刷新</button>
      </div>
      <div class="mt-1 text-xs text-slate-500">可查看来源IP、电话等（用于回访）。</div>
    </div>

    <div v-if="error" class="rounded-2xl bg-rose-50 p-4 text-sm text-rose-700 ring-1 ring-rose-100">{{ error }}</div>

    <div class="rounded-2xl bg-white p-4 ring-1 ring-slate-100">
      <div class="overflow-auto">
        <table class="w-full text-sm">
          <thead class="text-left text-slate-500">
            <tr>
              <th class="py-2">时间</th>
              <th class="py-2">姓名</th>
              <th class="py-2">电话</th>
              <th class="py-2">内容</th>
              <th class="py-2">IP</th>
              <th class="py-2">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="m in items" :key="m.id" class="border-t border-slate-100 align-top">
              <td class="py-2 whitespace-nowrap">{{ m.created_at }}</td>
              <td class="py-2 whitespace-nowrap">{{ m.name }}</td>
              <td class="py-2 whitespace-nowrap">{{ m.phone }}</td>
              <td class="py-2">{{ m.content }}</td>
              <td class="py-2 whitespace-nowrap">{{ m.ip }}</td>
              <td class="py-2 whitespace-nowrap">
                <button class="text-rose-600 underline" @click="del(m)">删除</button>
              </td>
            </tr>
          </tbody>
        </table>
        <div v-if="!loading && items.length === 0" class="py-6 text-center text-slate-500">暂无留言</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { api } from '../../api.js'

const items = ref([])
const loading = ref(false)
const error = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    const data = await api.adminMessages()
    items.value = data.items || []
  } catch (e) {
    error.value = e.message || '加载失败'
  } finally {
    loading.value = false
  }
}

async function del(m) {
  if (!confirm('确定删除该留言？')) return
  await api.adminDeleteMessage(m.id)
  await load()
}

onMounted(load)
</script>

