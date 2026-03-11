<template>
  <div v-if="state.wechatPopupOpen" class="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4" @click.self="closeWechatPopup">
    <div class="w-full max-w-md rounded-2xl bg-white p-4">
      <div class="flex items-center justify-between">
        <div class="text-base font-semibold text-slate-900">{{ title }}</div>
        <button class="px-2 py-1 text-slate-500" @click="closeWechatPopup">关闭</button>
      </div>
      <div class="mt-3 rounded-xl bg-slate-50 p-3">
        <div class="text-sm text-slate-700">提示：微信内可长按二维码识别；或复制微信号添加。</div>
        <div class="mt-3 flex items-center gap-3">
          <img v-if="qrUrl" :src="qrUrl" class="h-32 w-32 rounded-lg bg-white object-contain" alt="wechat-qr" />
          <div class="flex-1">
            <div class="text-xs text-slate-500">微信号</div>
            <div class="mt-1 text-sm font-mono text-slate-900 break-all">{{ wechatIdText }}</div>
            <button class="mt-2 w-full rounded-xl bg-slate-900 px-3 py-2 text-sm text-white" @click="copyWechatId">复制微信号</button>
          </div>
        </div>
      </div>
      <div class="mt-3 text-xs text-slate-500">如需替换二维码，请在后台“站点设置”上传并保存。</div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, watch } from 'vue'
import { closeWechatPopup, loadSettings, state } from '../state.js'

onMounted(async () => {
  if (!state.settings) await loadSettings()
})

watch(() => state.wechatPopupOpen, async (newValue) => {
  if (newValue && !state.settings) {
    await loadSettings()
  }
})

const qrUrl = computed(() => state.settings?.wechat?.qrUrl || '')
const wechatIdText = computed(() => state.settings?.wechat?.wechatIdText || '')
const title = computed(() => state.settings?.wechat?.popupTitle || '长按识别二维码添加微信')

async function copyWechatId() {
  const text = wechatIdText.value || ''
  if (!text) return
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const el = document.createElement('textarea')
    el.value = text
    document.body.appendChild(el)
    el.select()
    document.execCommand('copy')
    document.body.removeChild(el)
  }
}
</script>

