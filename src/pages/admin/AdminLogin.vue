<template>
  <div class="min-h-dvh bg-slate-50 flex items-center justify-center p-4">
    <div class="w-full max-w-sm rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
      <div class="text-xl font-extrabold text-slate-900">后台登录</div>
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
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../../api.js'

const router = useRouter()
const username = ref('admin')
const password = ref('admin123')
const loading = ref(false)
const error = ref('')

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

