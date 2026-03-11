import bcrypt from 'bcryptjs'
import { nanoid } from 'nanoid'
import { db, nowIso } from './db.js'

function upsertSetting(key, value) {
  const stmt = db.prepare('INSERT INTO site_settings(key, value_json) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json')
  stmt.run(key, JSON.stringify(value))
}

export function seedIfEmpty({ adminUsername, adminPassword }) {
  const adminCount = db.prepare('SELECT COUNT(1) as c FROM admins').get().c
  if (adminCount === 0) {
    const hash = bcrypt.hashSync(adminPassword, 10)
    db.prepare('INSERT INTO admins(username, password_hash, created_at) VALUES(?,?,?)').run(adminUsername, hash, nowIso())
  }

  const listingCount = db.prepare('SELECT COUNT(1) as c FROM listings').get().c
  if (listingCount === 0) {
    const insert = db.prepare(`
      INSERT INTO listings(
        id, type, title, price, unit, area_m2, community, address, phone, tags_json,
        cover_url, gallery_json, vr_url, wechat_qr_url, description, views, is_published, created_at, updated_at
      ) VALUES (
        @id, @type, @title, @price, @unit, @area_m2, @community, @address, @phone, @tags_json,
        @cover_url, @gallery_json, @vr_url, @wechat_qr_url, @description, 0, 1, @created_at, @updated_at
      )
    `)

    const now = nowIso()
    const samples = [
      {
        id: nanoid(),
        type: 'sale',
        title: '【示例】延吉市·学区房 两室一厅 精装',
        price: 68,
        unit: '万',
        area_m2: 78.5,
        community: '示例小区A',
        address: '延吉市某街道某路 88 号',
        phone: '13800000000',
        tags_json: JSON.stringify(['南北通透', '近学校', '地铁/公交']),
        cover_url: '/uploads/placeholders/house-cover-1.jpg',
        gallery_json: JSON.stringify([
          '/uploads/placeholders/house-1.jpg',
          '/uploads/placeholders/house-2.jpg'
        ]),
        vr_url: 'https://www.720yun.com/t/xxxxx',
        wechat_qr_url: '/uploads/placeholders/wechat-qr.png',
        description: '这里是示例房源描述。你可以在后台修改为真实内容，并粘贴 720云全景链接。',
        created_at: now,
        updated_at: now
      },
      {
        id: nanoid(),
        type: 'rent',
        title: '【示例】延吉市·拎包入住 一室一厅 近商圈',
        price: 1800,
        unit: '元/月',
        area_m2: 45,
        community: '示例小区B',
        address: '延吉市某区某街 66 号',
        phone: '13900000000',
        tags_json: JSON.stringify(['押一付三', '拎包入住']),
        cover_url: '/uploads/placeholders/rent-cover-1.jpg',
        gallery_json: JSON.stringify(['/uploads/placeholders/rent-1.jpg']),
        vr_url: '',
        wechat_qr_url: '/uploads/placeholders/wechat-qr.png',
        description: '这里是示例租房描述。',
        created_at: now,
        updated_at: now
      }
    ]
    const tx = db.transaction((rows) => rows.forEach((r) => insert.run(r)))
    tx(samples)
  }

  // 默认站点配置
  upsertSetting('wechat', {
    qrUrl: '/uploads/placeholders/wechat-qr.png',
    wechatIdText: '微信号示例：yanjihaofangzi',
    popupTitle: '长按识别二维码添加微信'
  })

  upsertSetting('carousel', {
    items: [
      {
        imgUrl: '/uploads/placeholders/banner-1.jpg',
        link: '/#/list/sale',
        title: '轮播图1（请替换图片）'
      },
      {
        imgUrl: '/uploads/placeholders/banner-2.jpg',
        link: '/#/list/rent',
        title: '轮播图2（请替换图片）'
      }
    ]
  })
}

