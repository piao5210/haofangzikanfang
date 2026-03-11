<template>
  <RouterLink :to="`/detail/${item.id}`" class="block rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-100 active:scale-[0.99] transition">
    <div class="flex gap-3">
      <img :src="item.cover_url" class="h-20 w-28 rounded-xl bg-slate-200 object-cover" alt="cover" />
      <div class="min-w-0 flex-1">
        <div class="text-sm font-semibold text-slate-900 line-clamp-2">{{ item.title }}</div>
        <div class="mt-1 text-xs text-slate-600">{{ item.community }} {{ item.address }}</div>
        <div class="mt-2 flex items-center justify-between">
          <div class="text-sm font-bold text-orange-500">{{ item.price }}{{ item.unit }}</div>
          <div class="text-xs text-slate-500">{{ item.area_m2 }}㎡</div>
        </div>
      </div>
    </div>
    <div v-if="item.tags?.length" class="mt-2 flex flex-wrap gap-1">
      <span v-for="(t, idx) in item.tags" :key="idx" class="rounded-full bg-orange-100 px-2 py-0.5 text-[11px] text-orange-700">{{ t }}</span>
    </div>
  </RouterLink>
</template>

<script setup>
defineProps({
  item: { type: Object, required: true }
})
</script>

