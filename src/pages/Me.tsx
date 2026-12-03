import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import { useUI } from '../components/ui'
import { Thumb } from '../components/common'
import { zhError } from '../lib/utils'

export default function Me() {
  const nav = useNavigate()
  const { user, profile, rooms, items, alertItems, signOut, exportJson, importJson, saveProfile, cloudEnabled, syncing } = useStore()
  const { toast, confirm } = useUI()
  const file = useRef<HTMLInputElement>(null)

  const rows = [
    { icon: '🏠', label: '我的房间', count: rooms.length, to: '/list/rooms' },
    { icon: '📦', label: '我的物品', count: items.length, to: '/list/items' },
    { icon: '💛', label: '心爱物品', count: items.filter((i) => i.favorite).length, to: '/list/favorites' },
    { icon: '⭐', label: '特殊关注', count: items.filter((i) => i.special).length, to: '/list/special' },
    { icon: '⏰', label: '临期过期物品', count: alertItems.length, to: '/list/expiring' },
  ]

  const doImport = async (f?: File) => {
    if (!f) return
    const ok = await confirm({
      title: '导入备份？',
      content: '导入会覆盖当前账号/本机的全部数据，建议先导出一份备份。',
      okText: '覆盖导入',
      danger: true,
    })
    if (!ok) return
    try {
      await importJson(await f.text())
      toast('导入成功')
    } catch (e) {
      toast(`导入失败：${zhError(e)}`)
    }
  }

  const logout = async () => {
    if (await confirm({ title: '退出登录？', content: '退出后将显示本机数据，云端数据不会丢失。', okText: '退出' })) {
      await signOut()
      toast('已退出')
    }
  }

  return (
    <div className="page-wrap">
      <div className="page with-tabbar">
        {user ? (
          <div className="profile-card">
            <Thumb src={profile.avatar} kind="avatar" className="avatar" />
            <div className="profile-info">
              <div className="profile-name">
                {profile.nickname}
                {profile.gender && <small>{profile.gender}</small>}
              </div>
              <div className="profile-bio">{profile.bio || '这个人很懒，什么都没写~'}</div>
              <div className="profile-mail">{user.email}</div>
            </div>
            <button className="link-btn" onClick={() => nav('/me/edit')}>
              编辑
            </button>
          </div>
        ) : (
          <div className="profile-card login" onClick={() => nav('/login')}>
            <Thumb kind="avatar" className="avatar" />
            <div className="profile-info">
              <div className="profile-name">点击登录</div>
              <div className="profile-bio">登录后数据云端同步，换设备也不丢</div>
            </div>
            <span className="item-arrow">›</span>
          </div>
        )}
        {syncing && <div className="hint">正在同步…</div>}

        <div className="menu">
          {rows.map((r) => (
            <div key={r.label} className="menu-row" onClick={() => nav(r.to)}>
              <span className="menu-label">
                <span className="menu-icon">{r.icon}</span>
                {r.label}
              </span>
              <span className="menu-right">
                {r.count > 0 && <em>{r.count}</em>}›
              </span>
            </div>
          ))}
        </div>

        <div className="section-title">设置与数据</div>
        <div className="menu">
          <div className="menu-row">
            <span className="menu-label"><span className="menu-icon">⏳</span>临期提醒天数</span>
            <select
              value={profile.warnDays}
              onChange={(e) => saveProfile({ ...profile, warnDays: Number(e.target.value) })}
            >
              {[3, 7, 15, 30, 60].map((d) => (
                <option key={d} value={d}>
                  {d} 天内
                </option>
              ))}
            </select>
          </div>
          <div className="menu-row" onClick={exportJson}>
            <span className="menu-label"><span className="menu-icon">💾</span>导出备份（JSON）</span>
            <span className="menu-right">›</span>
          </div>
          <div className="menu-row" onClick={() => file.current?.click()}>
            <span className="menu-label"><span className="menu-icon">📥</span>导入备份</span>
            <span className="menu-right">›</span>
          </div>
          <div className="menu-row" onClick={() => !user && nav('/login')}>
            <span className="menu-label"><span className="menu-icon">☁️</span>云同步</span>
            <span className="menu-right">{user ? '已开启' : cloudEnabled ? '未登录' : '未配置'}</span>
          </div>
        </div>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { doImport(e.target.files?.[0]); e.target.value = '' }} />

        {user && (
          <button className="btn danger-ghost block" style={{ marginTop: 16 }} onClick={logout}>
            退出登录
          </button>
        )}
      </div>
    </div>
  )
}
