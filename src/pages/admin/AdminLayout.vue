<template>
  <div class="min-h-dvh bg-slate-50">
    <div class="border-b border-slate-200 bg-white">
      <div class="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
        <div class="font-extrabold text-slate-900">延吉好房子 · 管理后台</div>
        <div class="flex items-center gap-2 text-sm">
          <RouterLink class="tab" to="/admin/listings">房源</RouterLink>
          <RouterLink class="tab" to="/admin/settings">站点设置</RouterLink>
          <RouterLink class="tab" to="/admin/messages">留言</RouterLink>
          <button class="rounded-lg bg-slate-900 px-3 py-2 text-white" @click="logout">退出</button>
        </div>
      </div>
    </div>

    <div class="mx-auto max-w-4xl px-4 py-4">
      <router-view />
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()
function logout() {
  localStorage.removeItem('admin_token')
  router.replace('/admin/login')
}
</script>

<style scoped>
.tab {
  @apply rounded-lg px-3 py-2 text-slate-700 hover:bg-slate-100;
}
.router-link-active {
  @apply bg-slate-900 text-white hover:bg-slate-900;
}
</style>

