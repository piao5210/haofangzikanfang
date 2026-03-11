<template>
  <div class="min-h-dvh">
    <router-view />
    <WechatPopup />
  </div>
</template>

<script setup>
import WechatPopup from './components/WechatPopup.vue'
</script>

