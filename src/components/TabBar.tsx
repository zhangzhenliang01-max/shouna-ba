import { useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '../store'

const HomeIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 11.5 12 4l9 7.5" />
    <path d="M5.5 10v9.5a1 1 0 0 0 1 1H10v-5.5h4v5.5h3.5a1 1 0 0 0 1-1V10" />
  </svg>
)

const UserIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="4" />
    <path d="M4.5 20.5c0-3.6 3.3-6 7.5-6s7.5 2.4 7.5 6" />
  </svg>
)

/** 全局底部导航：只在「首页」和「个人」显示 */
export function TabBar() {
  const nav = useNavigate()
  const { pathname } = useLocation()
  const { rooms } = useStore()
  const [open, setOpen] = useState(false)

  if (pathname !== '/' && pathname !== '/me') return null

  const go = (path: string) => {
    setOpen(false)
    nav(path)
  }

  return (
    <>
      <div className="tabbar-wrap">
        <div className="tabbar">
          <NavLink to="/" end replace className={({ isActive }) => `tab ${isActive ? 'active' : ''}`}>
            <span className="tab-bubble">
              <HomeIcon />
            </span>
            <span className="tab-label">首页</span>
          </NavLink>
          <div className="tab-gap" />
          <NavLink to="/me" replace className={({ isActive }) => `tab ${isActive ? 'active' : ''}`}>
            <span className="tab-bubble">
              <UserIcon />
            </span>
            <span className="tab-label">个人</span>
          </NavLink>
        </div>
        <button className="plus-btn" onClick={() => setOpen(true)} aria-label="添加">
          <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </div>
      {open && (
        <div className="mask bottom" onClick={() => setOpen(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <button className="sheet-btn" onClick={() => go('/room/new')}>
              🚪 添加房间
            </button>
            {rooms.length > 0 && (
              <button className="sheet-btn" onClick={() => go('/item/new')}>
                📦 添加物品
              </button>
            )}
            <button className="sheet-btn cancel" onClick={() => setOpen(false)}>
              取消
            </button>
          </div>
        </div>
      )}
    </>
  )
}
