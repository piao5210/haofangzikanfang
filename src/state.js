import { reactive } from 'vue'
import { api } from './api.js'

export const state = reactive({
  settings: null,
  wechatPopupOpen: false
})

export async function loadSettings() {
  state.settings = await api.publicSettings()
}

export function openWechatPopup() {
  state.wechatPopupOpen = true
}

export function closeWechatPopup() {
  state.wechatPopupOpen = false
}

