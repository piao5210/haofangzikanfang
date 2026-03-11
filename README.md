# 好房子全景看房

好房子全景看房是一个二手房/租房H5应用，支持VR看房、房源管理、留言板等功能。

## 技术栈

- **前端**：Vue 3 + Vite + Tailwind CSS
- **后端**：Express + SQLite
- **其他**：JWT认证、文件上传

## 功能特性

- 📱 响应式H5界面，适配移动端
- 🏠 二手房/租房房源展示
- 🎥 VR看房（720云）
- 💬 留言板功能
- 🎨 橙色主题风格
- 🔧 管理后台（房源管理、留言管理、站点设置）
- 📷 图片上传（封面、图集、微信二维码）
- 👤 每套房屋独立的微信二维码

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 启动开发服务器

```bash
npm run dev
```

- 前端：http://localhost:5173
- 后端：http://localhost:5175

### 3. 构建生产版本

```bash
npm run build
```

### 4. 启动生产服务器

```bash
npm start
```

## 项目结构

```
├── dist/            # 构建输出目录
├── server/          # 后端代码
│   ├── data/        # SQLite数据库
│   ├── auth.js      # 认证相关
│   ├── db.js        # 数据库配置
│   ├── index.js     # 后端入口
│   ├── seed.js      # 数据种子
│   └── validators.js # 数据验证
├── src/             # 前端代码
│   ├── components/  # 组件
│   ├── pages/       # 页面
│   ├── api.js       # API请求
│   ├── main.js      # 前端入口
│   ├── router.js    # 路由配置
│   └── state.js     # 状态管理
├── uploads/         # 上传文件
└── package.json     # 项目配置
```

## API接口测试（使用Postman）

### 准备工作

1. 下载并安装 [Postman](https://www.postman.com/downloads/)
2. 启动开发服务器：`npm run dev`
3. 导入以下接口到Postman

### 1. 公共接口

#### 1.1 健康检查

- **请求**：GET http://localhost:5175/api/health
- **响应**：
  ```json
  { "ok": true }
  ```

#### 1.2 站点设置

- **请求**：GET http://localhost:5175/api/public/settings
- **响应**：
  ```json
  {
    "carousel": { "items": [] },
    "wechat": { "qrUrl": "", "wechatIdText": "", "popupTitle": "" }
  }
  ```

#### 1.3 房源列表

- **请求**：GET http://localhost:5175/api/public/listings?type=sale&limit=20&offset=0
- **参数**：
  - `type`：sale（二手房）或 rent（租房）
  - `q`：搜索关键词（可选）
  - `limit`：每页数量（默认20）
  - `offset`：偏移量（默认0）
- **响应**：
  ```json
  {
    "total": 10,
    "items": [
      {
        "id": "...",
        "type": "sale",
        "title": "...",
        "price": 88,
        "unit": "万",
        "area_m2": 120,
        "community": "...",
        "address": "...",
        "phone": "...",
        "tags": [...],
        "cover_url": "...",
        "wechat_qr_url": "...",
        "views": 10,
        "created_at": "...",
        "updated_at": "..."
      }
    ]
  }
  ```

#### 1.4 房源详情

- **请求**：GET http://localhost:5175/api/public/listings/{id}
- **响应**：
  ```json
  {
    "id": "...",
    "type": "sale",
    "title": "...",
    "price": 88,
    "unit": "万",
    "area_m2": 120,
    "community": "...",
    "address": "...",
    "phone": "...",
    "tags": [...],
    "cover_url": "...",
    "gallery": [...],
    "vr_url": "...",
    "wechat_qr_url": "...",
    "description": "...",
    "views": 11,
    "is_published": 1,
    "created_at": "...",
    "updated_at": "..."
  }
  ```

#### 1.5 留言板

- **获取留言**：GET http://localhost:5175/api/public/messages?limit=30
- **响应**：
  ```json
  {
    "items": [
      {
        "id": "...",
        "name": "...",
        "content": "...",
        "created_at": "..."
      }
    ]
  }
  ```

- **提交留言**：POST http://localhost:5175/api/public/messages
- **请求体**：
  ```json
  {
    "name": "张三",
    "phone": "13800138000",
    "content": "房子不错，请问还在吗？"
  }
  ```
- **响应**：
  ```json
  { "ok": true, "id": "..." }
  ```

### 2. 管理员接口

#### 2.1 登录

- **请求**：POST http://localhost:5175/api/admin/login
- **请求体**：
  ```json
  {
    "username": "admin",
    "password": "admin123"
  }
  ```
- **响应**：
  ```json
  { "token": "..." }
  ```

#### 2.2 房源管理

- **获取所有房源**：GET http://localhost:5175/api/admin/listings
- **请求头**：`Authorization: Bearer {token}`
- **响应**：
  ```json
  {
    "items": [
      {
        "id": "...",
        "type": "sale",
        "title": "...",
        "price": 88,
        "unit": "万",
        "area_m2": 120,
        "community": "...",
        "address": "...",
        "phone": "...",
        "tags": [...],
        "cover_url": "...",
        "gallery": [...],
        "vr_url": "...",
        "wechat_qr_url": "...",
        "description": "...",
        "is_published": true,
        "created_at": "...",
        "updated_at": "..."
      }
    ]
  }
  ```

- **创建房源**：POST http://localhost:5175/api/admin/listings
- **请求头**：`Authorization: Bearer {token}`
- **请求体**：
  ```json
  {
    "type": "sale",
    "title": "精装修三居室",
    "price": 88,
    "unit": "万",
    "area_m2": 120,
    "community": "阳光小区",
    "address": "延吉市朝阳区",
    "phone": "13800138000",
    "tags": ["南北通透", "近学校", "精装修"],
    "cover_url": "/uploads/user/xxx.jpg",
    "gallery": ["/uploads/user/a.jpg", "/uploads/user/b.jpg"],
    "vr_url": "https://www.720yun.com/t/...",
    "wechat_qr_url": "/uploads/user/qr.jpg",
    "description": "房子采光好，交通便利",
    "is_published": true
  }
  ```
- **响应**：
  ```json
  { "ok": true, "id": "..." }
  ```

- **更新房源**：PUT http://localhost:5175/api/admin/listings/{id}
- **请求头**：`Authorization: Bearer {token}`
- **请求体**：与创建房源相同
- **响应**：
  ```json
  { "ok": true }
  ```

- **删除房源**：DELETE http://localhost:5175/api/admin/listings/{id}
- **请求头**：`Authorization: Bearer {token}`
- **响应**：
  ```json
  { "ok": true }
  ```

#### 2.3 留言管理

- **获取所有留言**：GET http://localhost:5175/api/admin/messages
- **请求头**：`Authorization: Bearer {token}`
- **响应**：
  ```json
  {
    "items": [
      {
        "id": "...",
        "name": "...",
        "phone": "...",
        "content": "...",
        "ip": "...",
        "created_at": "..."
      }
    ]
  }
  ```

- **删除留言**：DELETE http://localhost:5175/api/admin/messages/{id}
- **请求头**：`Authorization: Bearer {token}`
- **响应**：
  ```json
  { "ok": true }
  ```

#### 2.4 站点设置

- **获取设置**：GET http://localhost:5175/api/admin/settings
- **请求头**：`Authorization: Bearer {token}`
- **响应**：
  ```json
  {
    "carousel": { "items": [] },
    "wechat": { "qrUrl": "", "wechatIdText": "", "popupTitle": "" }
  }
  ```

- **更新设置**：PUT http://localhost:5175/api/admin/settings
- **请求头**：`Authorization: Bearer {token}`
- **请求体**：
  ```json
  {
    "carousel": {
      "items": [
        { "imageUrl": "/uploads/user/banner1.jpg", "link": "" },
        { "imageUrl": "/uploads/user/banner2.jpg", "link": "" }
      ]
    },
    "wechat": {
      "qrUrl": "/uploads/user/wechat-qr.png",
      "wechatIdText": "微信号：haofangzi",
      "popupTitle": "添加微信了解更多"
    }
  }
  ```
- **响应**：
  ```json
  { "ok": true }
  ```

#### 2.5 文件上传

- **请求**：POST http://localhost:5175/api/admin/upload
- **请求头**：`Authorization: Bearer {token}`
- **Form Data**：
  - `file`：选择要上传的图片文件
- **响应**：
  ```json
  { "ok": true, "url": "/uploads/user/xxx.jpg" }
  ```

## Postman测试步骤

### 1. 创建测试集合

1. 打开Postman
2. 点击左上角「New」→「Collection」
3. 命名为「好房子全景看房 API测试」
4. 点击「Create」

### 2. 创建环境变量

1. 点击右上角「Environment」→「Add」
2. 命名为「好房子全景看房」
3. 添加变量：
   - `base_url`：http://localhost:5175
   - `token`：留空，后续会自动设置
4. 点击「Save」
5. 在环境选择器中选择「好房子全景看房」

### 3. 测试登录接口

1. 在集合下点击「Add Request」
2. 命名为「管理员登录」
3. 方法选择「POST」
4. URL输入：`{{base_url}}/api/admin/login`
5. 在「Body」选项卡中选择「raw」→「JSON」
6. 输入请求体：
   ```json
   {
     "username": "admin",
     "password": "admin123"
   }
   ```
7. 点击「Send」
8. 复制响应中的token值
9. 回到环境变量编辑页面，将token变量的值设置为复制的值
10. 点击「Save」

### 4. 测试其他管理员接口

对于需要认证的接口，在请求头中添加：

1. 在请求编辑页面，点击「Headers」选项卡
2. 添加键值对：
   - Key：`Authorization`
   - Value：`Bearer {{token}}`

### 5. 测试文件上传接口

1. 创建新请求，命名为「文件上传」
2. 方法选择「POST」
3. URL输入：`{{base_url}}/api/admin/upload`
4. 添加Authorization请求头
5. 在「Body」选项卡中选择「form-data」
6. 添加键值对：
   - Key：`file`（选择「File」类型）
   - Value：点击「Select Files」选择要上传的图片
7. 点击「Send」

### 6. 测试公共接口

公共接口不需要认证，可以直接测试：

1. 创建新请求，命名为「获取房源列表」
2. 方法选择「GET」
3. URL输入：`{{base_url}}/api/public/listings?type=sale`
4. 点击「Send」

## 默认账号

- **用户名**：admin
- **密码**：admin123

## 注意事项

1. 首次启动时，系统会自动创建数据库和默认管理员账号
2. 上传的图片会保存在 `uploads/user/` 目录下
3. 占位图片在 `uploads/placeholders/` 目录下，可替换为真实图片
4. VR看房功能需要填写720云的链接
5. 每套房屋可以上传独立的微信二维码
6. 生产环境建议设置环境变量：
   - `PORT`：服务器端口
   - `JWT_SECRET`：JWT密钥
   - `ADMIN_USERNAME`：管理员用户名
   - `ADMIN_PASSWORD`：管理员密码

## 项目部署

1. 构建前端：`npm run build`
2. 启动服务器：`npm start`
3. 可使用PM2等进程管理工具保持服务运行

## 许可证

MIT License
