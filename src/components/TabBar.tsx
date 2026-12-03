import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useStore } from '../store'

export function TabBar() {
  const nav = useNavigate()
  const { rooms } = useStore()
  const [open, setOpen] = useState(false)

  const go = (path: string) => {
    setOpen(false)
    nav(path)
  }

  return (
    <>
      <div className="tabbar">
        <NavLink to="/" end className={({ isActive }) => `tab ${isActive ? 'active' : ''}`}>
          <span className="tab-icon">🏠</span>
          <span>首页</span>
        </NavLink>
        <div className="tab plus-wrap">
          <button className="plus-btn" onClick={() => setOpen(true)} aria-label="添加">
            +
          </button>
        </div>
        <NavLink to="/me" className={({ isActive }) => `tab ${isActive ? 'active' : ''}`}>
          <span className="tab-icon">👤</span>
          <span>我的</span>
        </NavLink>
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
