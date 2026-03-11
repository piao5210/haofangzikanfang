import 'dotenv/config'
import path from 'node:path'
import fs from 'node:fs'
import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import bcrypt from 'bcryptjs'
import multer from 'multer'
import { nanoid } from 'nanoid'
import { db, migrate, nowIso } from './db.js'
import { seedIfEmpty } from './seed.js'
import { signAdminToken, requireAdmin } from './auth.js'
import { listingUpsertSchema, messageCreateSchema, loginSchema } from './validators.js'

const PORT = Number(process.env.PORT || 5176)
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret'
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123'

migrate()
seedIfEmpty({ adminUsername: ADMIN_USERNAME, adminPassword: ADMIN_PASSWORD })

const app = express()
app.use(cors({ origin: true, credentials: true }))
app.use(express.json({ limit: '2mb' }))
app.use(cookieParser())

const uploadsDir = path.join(process.cwd(), 'uploads')
const placeholderDir = path.join(uploadsDir, 'placeholders')
fs.mkdirSync(placeholderDir, { recursive: true })

// 放一些占位图片文件名（你替换成真实图片即可）
for (const name of ['banner-1.jpg', 'banner-2.jpg', 'house-cover-1.jpg', 'house-1.jpg', 'house-2.jpg', 'rent-cover-1.jpg', 'rent-1.jpg', 'wechat-qr.png']) {
  const p = path.join(placeholderDir, name)
  if (!fs.existsSync(p)) fs.writeFileSync(p, '')
}

app.use('/uploads', express.static(uploadsDir, { maxAge: '1h' }))

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(uploadsDir, 'user')
    fs.mkdirSync(dir, { recursive: true })
    cb(null, dir)
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '') || '.bin'
    cb(null, `${Date.now()}-${nanoid(8)}${ext}`)
  }
})
const upload = multer({ storage })

function getSetting(key, fallback) {
  const row = db.prepare('SELECT value_json FROM site_settings WHERE key=?').get(key)
  if (!row) return fallback
  try {
    return JSON.parse(row.value_json)
  } catch {
    return fallback
  }
}
function setSetting(key, value) {
  db.prepare('INSERT INTO site_settings(key, value_json) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json')
    .run(key, JSON.stringify(value))
}

// 健康检查
app.get('/api/health', (req, res) => res.json({ ok: true }))

// 公共：站点设置（轮播/微信二维码等）
app.get('/api/public/settings', (req, res) => {
  res.json({
    carousel: getSetting('carousel', { items: [] }),
    wechat: getSetting('wechat', { qrUrl: '', wechatIdText: '', popupTitle: '' })
  })
})

// 公共：房源列表（支持 sale/rent）
app.get('/api/public/listings', (req, res) => {
  const type = req.query.type === 'rent' ? 'rent' : 'sale'
  const q = String(req.query.q || '').trim()
  const limit = Math.min(50, Math.max(1, Number(req.query.limit || 20)))
  const offset = Math.max(0, Number(req.query.offset || 0))

  const where = q
    ? `WHERE is_published=1 AND type=? AND (title LIKE ? OR community LIKE ? OR address LIKE ?)`
    : `WHERE is_published=1 AND type=?`
  const params = q ? [type, `%${q}%`, `%${q}%`, `%${q}%`] : [type]

  const total = db.prepare(`SELECT COUNT(1) as c FROM listings ${where}`).get(...params).c
  const rows = db.prepare(`
    SELECT id, type, title, price, unit, area_m2, community, address, phone, tags_json, cover_url, wechat_qr_url, views, created_at, updated_at
    FROM listings
    ${where}
    ORDER BY updated_at DESC
    LIMIT ? OFFSET ?
  `).all(...params, limit, offset)
  const items = rows.map((r) => ({ ...r, tags: JSON.parse(r.tags_json || '[]') }))
  res.json({ total, items })
})

// 公共：房源详情（含 VR / 图集），并累计浏览量
app.get('/api/public/listings/:id', (req, res) => {
  const id = req.params.id
  const row = db.prepare('SELECT * FROM listings WHERE id=? AND is_published=1').get(id)
  if (!row) return res.status(404).json({ error: 'NOT_FOUND' })
  db.prepare('UPDATE listings SET views=views+1 WHERE id=?').run(id)
  const full = { ...row, tags: JSON.parse(row.tags_json || '[]'), gallery: JSON.parse(row.gallery_json || '[]') }
  res.json(full)
})

// 公共：留言板
app.get('/api/public/messages', (req, res) => {
  const limit = Math.min(50, Math.max(1, Number(req.query.limit || 20)))
  const rows = db.prepare('SELECT id, name, content, created_at FROM messages ORDER BY created_at DESC LIMIT ?').all(limit)
  res.json({ items: rows })
})
app.post('/api/public/messages', (req, res) => {
  const parsed = messageCreateSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'BAD_REQUEST', details: parsed.error.flatten() })
  const id = nanoid()
  const ip = req.headers['x-forwarded-for']?.toString().split(',')[0]?.trim() || req.socket.remoteAddress || ''
  db.prepare('INSERT INTO messages(id, name, phone, content, ip, created_at) VALUES(?,?,?,?,?,?)')
    .run(id, parsed.data.name, parsed.data.phone, parsed.data.content, ip, nowIso())
  res.json({ ok: true, id })
})

// 管理员：登录
app.post('/api/admin/login', (req, res) => {
  const parsed = loginSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'BAD_REQUEST' })
  const row = db.prepare('SELECT id, username, password_hash FROM admins WHERE username=?').get(parsed.data.username)
  if (!row) return res.status(401).json({ error: 'INVALID_CREDENTIALS' })
  const ok = bcrypt.compareSync(parsed.data.password, row.password_hash)
  if (!ok) return res.status(401).json({ error: 'INVALID_CREDENTIALS' })
  const token = signAdminToken({ adminId: row.id, username: row.username }, JWT_SECRET)
  res.json({ token })
})

// 管理员：房源 CRUD
app.get('/api/admin/listings', requireAdmin(JWT_SECRET), (req, res) => {
  const rows = db.prepare('SELECT * FROM listings ORDER BY updated_at DESC LIMIT 200').all()
  res.json({
    items: rows.map((r) => ({
      ...r,
      tags: JSON.parse(r.tags_json || '[]'),
      gallery: JSON.parse(r.gallery_json || '[]'),
      is_published: !!r.is_published
    }))
  })
})

app.post('/api/admin/listings', requireAdmin(JWT_SECRET), (req, res) => {
  const parsed = listingUpsertSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'BAD_REQUEST', details: parsed.error.flatten() })
  const id = nanoid()
  const now = nowIso()
  db.prepare(`
    INSERT INTO listings(
      id, type, title, price, unit, area_m2, community, address, phone, tags_json,
      cover_url, gallery_json, vr_url, wechat_qr_url, description, views, is_published, created_at, updated_at
    ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `).run(
    id,
    parsed.data.type,
    parsed.data.title,
    parsed.data.price,
    parsed.data.unit,
    parsed.data.area_m2,
    parsed.data.community,
    parsed.data.address,
    parsed.data.phone,
    JSON.stringify(parsed.data.tags),
    parsed.data.cover_url,
    JSON.stringify(parsed.data.gallery),
    parsed.data.vr_url,
    parsed.data.wechat_qr_url || '',
    parsed.data.description,
    0,
    parsed.data.is_published ? 1 : 0,
    now,
    now
  )
  res.json({ ok: true, id })
})

app.put('/api/admin/listings/:id', requireAdmin(JWT_SECRET), (req, res) => {
  const id = req.params.id
  const parsed = listingUpsertSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'BAD_REQUEST', details: parsed.error.flatten() })
  const now = nowIso()
  const exists = db.prepare('SELECT id FROM listings WHERE id=?').get(id)
  if (!exists) return res.status(404).json({ error: 'NOT_FOUND' })
  db.prepare(`
    UPDATE listings SET
      type=?,
      title=?,
      price=?,
      unit=?,
      area_m2=?,
      community=?,
      address=?,
      phone=?,
      tags_json=?,
      cover_url=?,
      gallery_json=?,
      vr_url=?,
      wechat_qr_url=?,
      description=?,
      is_published=?,
      updated_at=?
    WHERE id=?
  `).run(
    parsed.data.type,
    parsed.data.title,
    parsed.data.price,
    parsed.data.unit,
    parsed.data.area_m2,
    parsed.data.community,
    parsed.data.address,
    parsed.data.phone,
    JSON.stringify(parsed.data.tags),
    parsed.data.cover_url,
    JSON.stringify(parsed.data.gallery),
    parsed.data.vr_url,
    parsed.data.wechat_qr_url || '',
    parsed.data.description,
    parsed.data.is_published ? 1 : 0,
    now,
    id
  )
  res.json({ ok: true })
})

app.delete('/api/admin/listings/:id', requireAdmin(JWT_SECRET), (req, res) => {
  db.prepare('DELETE FROM listings WHERE id=?').run(req.params.id)
  res.json({ ok: true })
})

// 管理员：留言管理
app.get('/api/admin/messages', requireAdmin(JWT_SECRET), (req, res) => {
  const rows = db.prepare('SELECT * FROM messages ORDER BY created_at DESC LIMIT 200').all()
  res.json({ items: rows })
})
app.delete('/api/admin/messages/:id', requireAdmin(JWT_SECRET), (req, res) => {
  db.prepare('DELETE FROM messages WHERE id=?').run(req.params.id)
  res.json({ ok: true })
})

// 管理员：上传（房源图/轮播图/二维码）
app.post('/api/admin/upload', requireAdmin(JWT_SECRET), upload.single('file'), (req, res) => {
  const url = `/uploads/user/${req.file.filename}`
  res.json({ ok: true, url })
})

// 管理员：站点设置
app.get('/api/admin/settings', requireAdmin(JWT_SECRET), (req, res) => {
  res.json({
    carousel: getSetting('carousel', { items: [] }),
    wechat: getSetting('wechat', { qrUrl: '', wechatIdText: '', popupTitle: '' })
  })
})
app.put('/api/admin/settings', requireAdmin(JWT_SECRET), (req, res) => {
  const { carousel, wechat } = req.body || {}
  if (carousel) setSetting('carousel', carousel)
  if (wechat) setSetting('wechat', wechat)
  res.json({ ok: true })
})

// WeChat JSSDK：朋友圈分享签名（占位）
// 真正可用需要：公众号 appid/appsecret + 获取 access_token / jsapi_ticket 缓存 + 对当前URL签名
app.get('/api/wechat/jssdk-config', (req, res) => {
  res.json({
    enabled: false,
    reason: '需要配置 WECHAT_APPID / WECHAT_APPSECRET 并实现 jsapi_ticket 获取与签名',
    appId: process.env.WECHAT_APPID || ''
  })
})

// 生产环境：服务前端静态文件
const distDir = path.join(process.cwd(), 'dist')
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir, { maxAge: '1h' }))
  app.get('*', (req, res) => {
    res.sendFile(path.join(distDir, 'index.html'))
  })
}

app.listen(PORT, () => {
  console.log(`[server] http://localhost:${PORT}`)
})

