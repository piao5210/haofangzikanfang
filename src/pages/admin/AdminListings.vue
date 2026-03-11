<template>
  <div class="grid gap-4">
    <div class="rounded-2xl bg-white p-4 ring-1 ring-slate-100">
      <div class="flex items-center justify-between">
        <div class="text-base font-bold text-slate-900">房源管理</div>
        <button class="rounded-xl bg-emerald-600 px-3 py-2 text-sm text-white" @click="newItem">新增房源</button>
      </div>
      <div class="mt-3 text-xs text-slate-500">支持：二手房/租房、VR链接（720云）、封面/图集上传、上下架。</div>
    </div>

    <div v-if="error" class="rounded-2xl bg-rose-50 p-4 text-sm text-rose-700 ring-1 ring-rose-100">{{ error }}</div>

    <div class="rounded-2xl bg-white p-4 ring-1 ring-slate-100">
      <div class="flex items-center gap-2">
        <input v-model="filter" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" placeholder="筛选：标题/小区/地址" />
        <button class="rounded-xl bg-slate-900 px-4 py-2 text-sm text-white" @click="load">刷新</button>
      </div>

      <div class="mt-4 overflow-auto">
        <table class="w-full text-sm">
          <thead class="text-left text-slate-500">
            <tr>
              <th class="py-2">类型</th>
              <th class="py-2">标题</th>
              <th class="py-2">价格</th>
              <th class="py-2">面积</th>
              <th class="py-2">上下架</th>
              <th class="py-2">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="it in filtered" :key="it.id" class="border-t border-slate-100">
              <td class="py-2">{{ it.type === 'rent' ? '租房' : '二手房' }}</td>
              <td class="py-2 max-w-[420px] truncate" :title="it.title">{{ it.title }}</td>
              <td class="py-2">{{ it.price }}{{ it.unit }}</td>
              <td class="py-2">{{ it.area_m2 }}㎡</td>
              <td class="py-2">
                <span :class="it.is_published ? 'text-emerald-600' : 'text-slate-400'">{{ it.is_published ? '上架' : '下架' }}</span>
              </td>
              <td class="py-2">
                <button class="mr-2 text-slate-900 underline" @click="edit(it)">编辑</button>
                <button class="text-rose-600 underline" @click="del(it)">删除</button>
              </td>
            </tr>
          </tbody>
        </table>
        <div v-if="!loading && items.length === 0" class="py-6 text-center text-slate-500">暂无数据</div>
      </div>
    </div>

    <div v-if="drawerOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3" @click.self="drawerOpen = false">
      <div class="w-full max-w-4xl rounded-2xl bg-white p-6 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between">
          <div class="text-base font-bold text-slate-900">{{ form.id ? '编辑房源' : '新增房源' }}</div>
          <button class="px-2 py-1 text-slate-500" @click="drawerOpen = false">关闭</button>
        </div>

        <div class="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
          <label class="grid gap-1 text-sm">
            <span class="text-slate-600">类型</span>
            <select v-model="form.type" class="rounded-xl border border-slate-200 px-3 py-2" @change="handleTypeChange">
              <option value="sale">二手房</option>
              <option value="rent">租房</option>
            </select>
          </label>
          <label class="grid gap-1 text-sm">
            <span class="text-slate-600">标题</span>
            <input v-model="form.title" class="rounded-xl border border-slate-200 px-3 py-2" />
          </label>
          <label class="grid gap-1 text-sm">
            <span class="text-slate-600">价格</span>
            <input v-model.number="form.price" type="number" class="rounded-xl border border-slate-200 px-3 py-2" @input="calculateUnitPrice" />
          </label>
          <label class="grid gap-1 text-sm">
            <span class="text-slate-600">单位</span>
            <input v-model="form.unit" class="rounded-xl border border-slate-200 px-3 py-2" placeholder="万 / 元/月" />
          </label>
          <label class="grid gap-1 text-sm">
            <span class="text-slate-600">面积(㎡)</span>
            <input v-model.number="form.area_m2" type="number" class="rounded-xl border border-slate-200 px-3 py-2" @input="calculateUnitPrice" />
          </label>
          <label v-if="form.type === 'sale'" class="grid gap-1 text-sm">
            <span class="text-slate-600">单价(元/㎡)</span>
            <input v-model.number="form.unit_price" type="number" class="rounded-xl border border-slate-200 px-3 py-2" disabled />
          </label>
          <label class="grid gap-1 text-sm">
            <span class="text-slate-600">联系电话</span>
            <input v-model="form.phone" class="rounded-xl border border-slate-200 px-3 py-2" />
          </label>
          <label class="grid gap-1 text-sm">
            <span class="text-slate-600">小区</span>
            <input v-model="form.community" class="rounded-xl border border-slate-200 px-3 py-2" />
          </label>
          <label class="grid gap-1 text-sm">
            <span class="text-slate-600">地址</span>
            <input v-model="form.address" class="rounded-xl border border-slate-200 px-3 py-2" />
          </label>
        </div>

        <div class="mt-3 grid gap-3">
          <label class="grid gap-1 text-sm">
            <span class="text-slate-600">标签（用逗号分隔）</span>
            <input v-model="tagsText" class="rounded-xl border border-slate-200 px-3 py-2" placeholder="南北通透, 近学校, ..." />
          </label>

          <label class="grid gap-1 text-sm">
            <span class="text-slate-600">720云VR链接（可空）</span>
            <input v-model="form.vr_url" class="rounded-xl border border-slate-200 px-3 py-2" placeholder="https://www.720yun.com/t/..." />
          </label>

          <label class="grid gap-1 text-sm">
            <span class="text-slate-600">微信二维码 URL</span>
            <div class="flex gap-2">
              <input v-model="form.wechat_qr_url" class="flex-1 rounded-xl border border-slate-200 px-3 py-2" placeholder="/uploads/user/xxx.jpg" />
              <input type="file" accept="image/*" @change="uploadWechatQr" />
            </div>
          </label>

          <label class="grid gap-1 text-sm">
            <span class="text-slate-600">封面图 URL</span>
            <div class="flex gap-2">
              <input v-model="form.cover_url" class="flex-1 rounded-xl border border-slate-200 px-3 py-2" placeholder="/uploads/user/xxx.jpg" />
              <input type="file" accept="image/*" @change="uploadCover" />
            </div>
          </label>

          <label class="grid gap-1 text-sm">
            <span class="text-slate-600">图集 URL（每行一个）</span>
            <textarea v-model="galleryText" class="min-h-24 rounded-xl border border-slate-200 px-3 py-2 font-mono text-xs" placeholder="/uploads/user/a.jpg&#10;/uploads/user/b.jpg"></textarea>
            <div class="flex items-center gap-2">
              <input type="file" accept="image/*" multiple @change="uploadGallery" />
              <span class="text-xs text-slate-500">可多选上传，自动追加到图集</span>
            </div>
          </label>

          <label class="grid gap-1 text-sm">
            <span class="text-slate-600">描述</span>
            <textarea v-model="form.description" class="min-h-24 rounded-xl border border-slate-200 px-3 py-2"></textarea>
          </label>

          <label class="flex items-center gap-2 text-sm">
            <input type="checkbox" v-model="form.is_published" />
            <span class="text-slate-700">上架展示</span>
          </label>
        </div>

        <div class="mt-4 flex items-center justify-end gap-2">
          <button class="rounded-xl bg-white px-4 py-2 text-sm text-slate-900 ring-1 ring-slate-200" @click="drawerOpen = false">取消</button>
          <button class="rounded-xl bg-slate-900 px-4 py-2 text-sm text-white" :disabled="saving" @click="save">
            {{ saving ? '保存中...' : '保存' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { api } from '../../api.js'

const items = ref([])
const loading = ref(false)
const error = ref('')
const filter = ref('')

const drawerOpen = ref(false)
const saving = ref(false)
const form = ref(resetForm())
const tagsText = ref('')
const galleryText = ref('')

function resetForm() {
  return {
    id: '',
    type: 'sale',
    title: '',
    price: 0,
    unit: '万',
    area_m2: 0,
    unit_price: 0,
    community: '',
    address: '',
    phone: '',
    tags: [],
    cover_url: '',
    gallery: [],
    vr_url: '',
    wechat_qr_url: '',
    description: '',
    is_published: true
  }
}

function calculateUnitPrice() {
  if (form.value.type === 'sale' && form.value.price > 0 && form.value.area_m2 > 0) {
    form.value.unit_price = Math.round(form.value.price * 10000 / form.value.area_m2)
  } else {
    form.value.unit_price = 0
  }
}

function handleTypeChange() {
  if (form.value.type === 'rent') {
    form.value.unit = '元/月'
  } else {
    form.value.unit = '万'
  }
  calculateUnitPrice()
}

const filtered = computed(() => {
  const q = filter.value.trim()
  if (!q) return items.value
  return items.value.filter((x) => (x.title + x.community + x.address).includes(q))
})

async function load() {
  error.value = ''
  loading.value = true
  try {
    const data = await api.adminListings()
    items.value = data.items || []
  } catch (e) {
    error.value = e.message || '加载失败'
  } finally {
    loading.value = false
  }
}

function newItem() {
  form.value = resetForm()
  tagsText.value = ''
  galleryText.value = ''
  drawerOpen.value = true
}

function edit(it) {
  form.value = JSON.parse(JSON.stringify(it))
  tagsText.value = (it.tags || []).join(', ')
  galleryText.value = (it.gallery || []).join('\n')
  drawerOpen.value = true
}

async function del(it) {
  if (!confirm('确定删除该房源？')) return
  await api.adminDeleteListing(it.id)
  await load()
}

function normalizeForm() {
  form.value.tags = tagsText.value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  form.value.gallery = galleryText.value
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)
}

async function save() {
  normalizeForm()
  saving.value = true
  try {
    if (form.value.id) {
      await api.adminUpdateListing(form.value.id, form.value)
    } else {
      await api.adminCreateListing(form.value)
    }
    drawerOpen.value = false
    await load()
  } catch (e) {
    error.value = e.message || '保存失败'
  } finally {
    saving.value = false
  }
}

async function uploadCover(e) {
  const f = e.target.files?.[0]
  if (!f) return
  try {
    const up = await api.adminUpload(f)
    form.value.cover_url = up.url
  } catch (e) {
    error.value = e.message || '上传失败'
  }
}

async function uploadWechatQr(e) {
  const f = e.target.files?.[0]
  if (!f) return
  try {
    const up = await api.adminUpload(f)
    form.value.wechat_qr_url = up.url
  } catch (e) {
    error.value = e.message || '上传失败'
  }
}

async function uploadGallery(e) {
  const files = Array.from(e.target.files || [])
  try {
    for (const f of files) {
      const up = await api.adminUpload(f)
      galleryText.value = (galleryText.value ? galleryText.value + '\n' : '') + up.url
    }
  } catch (e) {
    error.value = e.message || '上传失败'
  }
}

onMounted(load)
</script>

