<template>
  <div class="grid gap-4">
    <div class="rounded-2xl bg-white p-4 ring-1 ring-slate-100">
      <div class="text-base font-bold text-slate-900">站点设置</div>
      <div class="mt-1 text-xs text-slate-500">配置首页轮播图、微信二维码弹窗文案等。</div>
    </div>

    <div v-if="error" class="rounded-2xl bg-rose-50 p-4 text-sm text-rose-700 ring-1 ring-rose-100">{{ error }}</div>

    <div class="rounded-2xl bg-white p-4 ring-1 ring-slate-100">
      <div class="text-sm font-semibold text-slate-900">微信二维码</div>
      <div class="mt-3 grid gap-2">
        <label class="grid gap-1 text-sm">
          <span class="text-slate-600">弹窗标题</span>
          <input v-model="wechat.popupTitle" class="rounded-xl border border-slate-200 px-3 py-2" />
        </label>
        <label class="grid gap-1 text-sm">
          <span class="text-slate-600">微信号文本（可复制）</span>
          <input v-model="wechat.wechatIdText" class="rounded-xl border border-slate-200 px-3 py-2" />
        </label>
        <label class="grid gap-1 text-sm">
          <span class="text-slate-600">二维码图片 URL</span>
          <div class="flex items-center gap-2">
            <input v-model="wechat.qrUrl" class="flex-1 rounded-xl border border-slate-200 px-3 py-2" />
            <input type="file" accept="image/*" @change="uploadQr" />
          </div>
        </label>
        <div v-if="wechat.qrUrl" class="mt-1">
          <img :src="wechat.qrUrl" class="h-40 w-40 rounded-xl bg-slate-100 object-contain" alt="qr" />
        </div>
      </div>
    </div>

    <div class="rounded-2xl bg-white p-4 ring-1 ring-slate-100">
      <div class="flex items-center justify-between">
        <div class="text-sm font-semibold text-slate-900">首页轮播图</div>
        <button class="rounded-xl bg-emerald-600 px-3 py-2 text-sm text-white" @click="addBanner">新增轮播</button>
      </div>
      <div class="mt-3 grid gap-3">
        <div v-for="(it, idx) in carousel.items" :key="idx" class="rounded-2xl bg-slate-50 p-3">
          <div class="grid gap-2 md:grid-cols-3">
            <label class="grid gap-1 text-sm">
              <span class="text-slate-600">图片 URL</span>
              <div class="flex items-center gap-2">
                <input v-model="it.imgUrl" class="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2" />
                <input type="file" accept="image/*" @change="(e) => uploadBanner(e, idx)" />
              </div>
            </label>
            <label class="grid gap-1 text-sm">
              <span class="text-slate-600">跳转链接</span>
              <input v-model="it.link" class="rounded-xl border border-slate-200 bg-white px-3 py-2" placeholder="/#/list/sale" />
            </label>
            <label class="grid gap-1 text-sm">
              <span class="text-slate-600">标题</span>
              <input v-model="it.title" class="rounded-xl border border-slate-200 bg-white px-3 py-2" />
            </label>
          </div>
          <div class="mt-2 flex items-center justify-between">
            <img v-if="it.imgUrl" :src="it.imgUrl" class="h-20 w-48 rounded-xl bg-white object-cover" alt="banner" />
            <button class="text-rose-600 underline" @click="removeBanner(idx)">删除</button>
          </div>
        </div>
        <div v-if="carousel.items.length === 0" class="text-sm text-slate-500">暂无轮播项</div>
      </div>
    </div>

    <div class="flex items-center justify-end gap-2">
      <button class="rounded-xl bg-slate-900 px-4 py-2 text-sm text-white" :disabled="saving" @click="save">
        {{ saving ? '保存中...' : '保存设置' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { api } from '../../api.js'
import { state, loadSettings } from '../../state.js'

const error = ref('')
const saving = ref(false)

const wechat = reactive({ qrUrl: '', wechatIdText: '', popupTitle: '' })
const carousel = reactive({ items: [] })

async function load() {
  error.value = ''
  try {
    const data = await api.adminSettings()
    Object.assign(wechat, data.wechat || {})
    carousel.items = (data.carousel?.items || []).map((x) => ({ ...x }))
  } catch (e) {
    error.value = e.message || '加载设置失败'
  }
}

function addBanner() {
  carousel.items.push({ imgUrl: '', link: '/#/list/sale', title: '' })
}

function removeBanner(idx) {
  carousel.items.splice(idx, 1)
}

async function uploadQr(e) {
  const f = e.target.files?.[0]
  if (!f) return
  try {
    const up = await api.adminUpload(f)
    wechat.qrUrl = up.url
  } catch (e) {
    error.value = e.message || '上传失败'
  }
}

async function uploadBanner(e, idx) {
  const f = e.target.files?.[0]
  if (!f) return
  try {
    const up = await api.adminUpload(f)
    carousel.items[idx].imgUrl = up.url
  } catch (e) {
    error.value = e.message || '上传失败'
  }
}

async function save() {
  saving.value = true
  try {
    // 确保传递的是正确的数据结构
    const settingsData = {
      wechat: {
        qrUrl: wechat.qrUrl,
        wechatIdText: wechat.wechatIdText,
        popupTitle: wechat.popupTitle
      },
      carousel: {
        items: carousel.items.map(item => ({
          imgUrl: item.imgUrl,
          link: item.link,
          title: item.title
        }))
      }
    }
    await api.adminUpdateSettings(settingsData)
    // 保存成功后，重新加载设置以更新前端状态
    await loadSettings()
    alert('已保存')
  } catch (e) {
    error.value = e.message || '保存失败'
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

