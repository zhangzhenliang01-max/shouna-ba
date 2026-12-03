# 收纳吧

家里物品收纳、搜索、临期提醒的手机端网页（可「添加到主屏幕」当 App 用）。

## 运行

```bash
npm install
npm run dev      # 开发，手机和电脑同一 WiFi 下访问终端里的 Network 地址
npm run build    # 打包到 dist/，可直接丢到任意静态托管（Vercel / Netlify / Cloudflare Pages / GitHub Pages）
```

## 线上地址与发布

- 线上地址：https://zhangzhenliang01-max.github.io/shouna-ba/ （手机/电脑任意网络都能打开，手机浏览器可「添加到主屏幕」）
- 改完代码后发布：`npm run deploy`（自动打包并推送到 `gh-pages` 分支，约 1 分钟生效）

## 数据保存与迁移（重点）

| 方式 | 说明 |
| --- | --- |
| 本机模式 | 未登录时，数据存在浏览器 IndexedDB，仅当前设备 |
| 云同步（推荐） | 登录后数据存 Supabase 云端，**换电脑/手机登录同一邮箱即可**，无需迁移 |
| JSON 备份 | 「我的 → 导出备份 / 导入备份」，兜底方案，含全部房间、物品、图片 |

### 开通云同步（一次性，约 5 分钟）

1. 到 https://supabase.com 注册并新建项目（免费额度足够个人使用）
2. 控制台 → SQL Editor，粘贴执行 `supabase/schema.sql`
3. 控制台 → Authentication → Providers → Email，**关闭 "Confirm email"**（这样注册后可直接登录）
4. 控制台 → Project Settings → API，复制 `Project URL` 和 `anon public key`
5. 打开 App →「我的」→ 点击登录 → 填入上面两项 → 保存并连接 → 注册/登录
6. 首次登录时，如果本机已有数据且云端为空，会提示是否上传到云端

> 也可以不在页面里填，改为复制 `.env.example` 为 `.env`，填入 `VITE_SUPABASE_URL` 和 `VITE_SUPABASE_ANON_KEY`。

## 换电脑

1. 拷贝整个项目文件夹（或从 git 拉取），`npm install`
2. 运行/部署后登录同一账号，数据自动出现
3. 保险起见，定期在「我的」里导出一份 JSON 备份

## 目录

- `src/lib/repo.ts` 本机存储；`src/lib/cloud.ts` 云端存储（两者同一接口，后续迁移小程序只需替换数据层）
- `src/pages/` 各页面；`src/store.tsx` 全局数据与登录状态
- `supabase/schema.sql` 云端建表与权限（每个用户只能访问自己的数据）
