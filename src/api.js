async function request(path, { method = 'GET', body, auth = false, isForm = false } = {}) {
  const headers = {}
  if (!isForm) headers['Content-Type'] = 'application/json'
  if (auth) {
    const token = localStorage.getItem('admin_token')
    if (token) headers.Authorization = `Bearer ${token}`
  }
  const res = await fetch(path, {
    method,
    headers,
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const msg = data?.error || `HTTP_${res.status}`
    throw new Error(msg)
  }
  return data
}

export const api = {
  health: () => request('/api/health'),
  publicSettings: () => request('/api/public/settings'),
  listPublicListings: ({ type, q, limit, offset }) =>
    request(`/api/public/listings?type=${encodeURIComponent(type)}&q=${encodeURIComponent(q || '')}&limit=${limit || 20}&offset=${offset || 0}`),
  publicListingDetail: (id) => request(`/api/public/listings/${encodeURIComponent(id)}`),
  listMessages: (limit = 30) => request(`/api/public/messages?limit=${limit}`),
  postMessage: (payload) => request('/api/public/messages', { method: 'POST', body: payload }),

  adminLogin: (payload) => request('/api/admin/login', { method: 'POST', body: payload }),
  adminListings: () => request('/api/admin/listings', { auth: true }),
  adminCreateListing: (payload) => request('/api/admin/listings', { method: 'POST', body: payload, auth: true }),
  adminUpdateListing: (id, payload) => request(`/api/admin/listings/${encodeURIComponent(id)}`, { method: 'PUT', body: payload, auth: true }),
  adminDeleteListing: (id) => request(`/api/admin/listings/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true }),
  adminMessages: () => request('/api/admin/messages', { auth: true }),
  adminDeleteMessage: (id) => request(`/api/admin/messages/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true }),
  adminSettings: () => request('/api/admin/settings', { auth: true }),
  adminUpdateSettings: (payload) => request('/api/admin/settings', { method: 'PUT', body: payload, auth: true }),
  adminUpload: (file) => {
    const form = new FormData()
    form.append('file', file)
    return request('/api/admin/upload', { method: 'POST', body: form, auth: true, isForm: true })
  },

  wechatJssdkConfig: (url) => request(`/api/wechat/jssdk-config?url=${encodeURIComponent(url || '')}`)
}

