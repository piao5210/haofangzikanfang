<template>
  <div class="relative overflow-hidden rounded-2xl bg-slate-200">
    <a v-if="current" :href="current.link || '#'" class="block">
      <img :src="current.imgUrl" class="h-44 w-full object-cover" :alt="current.title || 'banner'" />
    </a>
    <div v-else class="h-44 w-full flex items-center justify-center text-slate-600">暂无轮播图</div>

    <div v-if="items.length > 1" class="absolute bottom-2 left-0 right-0 flex items-center justify-center gap-1">
      <button
        v-for="(it, idx) in items"
        :key="idx"
        class="h-1.5 w-4 rounded-full"
        :class="idx === index ? 'bg-white' : 'bg-white/50'"
        @click.prevent="index = idx"
        aria-label="switch"
      />
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'

const props = defineProps({
  items: { type: Array, default: () => [] }
})

const index = ref(0)
const current = computed(() => props.items[index.value])
let t = null

onMounted(() => {
  if (props.items.length <= 1) return
  t = setInterval(() => {
    index.value = (index.value + 1) % props.items.length
  }, 3500)
})

onUnmounted(() => {
  if (t) clearInterval(t)
})
</script>

