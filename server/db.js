import Database from 'better-sqlite3'
import fs from 'node:fs'
import path from 'node:path'

const dataDir = path.join(process.cwd(), 'server', 'data')
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })

const dbPath = path.join(dataDir, 'app.sqlite')
export const db = new Database(dbPath)

db.pragma('journal_mode = WAL')

export function migrate() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS listings (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL CHECK(type IN ('sale','rent')),
      title TEXT NOT NULL,
      price INTEGER NOT NULL DEFAULT 0,
      unit TEXT NOT NULL DEFAULT '万',
      area_m2 REAL NOT NULL DEFAULT 0,
      community TEXT NOT NULL DEFAULT '',
      address TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      tags_json TEXT NOT NULL DEFAULT '[]',
      cover_url TEXT NOT NULL DEFAULT '',
      gallery_json TEXT NOT NULL DEFAULT '[]',
      vr_url TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      views INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    -- 检查是否存在 wechat_qr_url 字段
    PRAGMA table_info(listings);
    -- 如果不存在 wechat_qr_url 字段，则添加
    CREATE TABLE IF NOT EXISTS listings_backup AS SELECT * FROM listings;
    DROP TABLE IF EXISTS listings;
    CREATE TABLE listings (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL CHECK(type IN ('sale','rent')),
      title TEXT NOT NULL,
      price INTEGER NOT NULL DEFAULT 0,
      unit TEXT NOT NULL DEFAULT '万',
      area_m2 REAL NOT NULL DEFAULT 0,
      community TEXT NOT NULL DEFAULT '',
      address TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      tags_json TEXT NOT NULL DEFAULT '[]',
      cover_url TEXT NOT NULL DEFAULT '',
      gallery_json TEXT NOT NULL DEFAULT '[]',
      vr_url TEXT NOT NULL DEFAULT '',
      wechat_qr_url TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      views INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    INSERT INTO listings (id, type, title, price, unit, area_m2, community, address, phone, tags_json, cover_url, gallery_json, vr_url, wechat_qr_url, description, views, is_published, created_at, updated_at)
    SELECT id, type, title, price, unit, area_m2, community, address, phone, tags_json, cover_url, gallery_json, vr_url, '', description, views, is_published, created_at, updated_at
    FROM listings_backup;
    DROP TABLE IF EXISTS listings_backup;

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      content TEXT NOT NULL,
      ip TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL
    );
  `)
}

export function nowIso() {
  return new Date().toISOString()
}

