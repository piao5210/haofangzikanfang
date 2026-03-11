<template>
  <div class="fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur border-t border-slate-200">
    <div class="mx-auto max-w-md grid grid-cols-4 px-2 py-2 text-xs">
      <RouterLink class="nav" to="/" exact>首页</RouterLink>
      <RouterLink class="nav" :to="`/list/sale`" exact>二手房</RouterLink>
      <RouterLink class="nav" :to="`/list/rent`" exact>租房</RouterLink>
      <RouterLink class="nav" to="/messages" exact>留言</RouterLink>
    </div>
  </div>
</template>

<style scoped>
.nav {
  @apply flex items-center justify-center py-2 rounded-lg text-slate-700;
}
.router-link-active {
  @apply bg-orange-500 text-white;
}
</style>

