import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import { Empty, Thumb } from '../components/common'
import { SearchOverlay } from '../components/SearchOverlay'
import { TIPS } from '../tips'
import { expiryInfo } from '../lib/utils'

export default function Home() {
  const { rooms, items, alertItems, profile, ready } = useStore()
  const nav = useNavigate()
  const [searching, setSearching] = useState(false)
  const [tipIdx, setTipIdx] = useState(() => new Date().getDate() % TIPS.length)

  // 技巧轮播：每 4 秒切换一条
  useEffect(() => {
    const t = window.setInterval(() => setTipIdx((i) => (i + 1) % TIPS.length), 4000)
    return () => window.clearInterval(t)
  }, [])
  const tip = TIPS[tipIdx]

  const expiredCount = alertItems.filter((i) => expiryInfo(i, profile.warnDays).state === 'expired').length
  const soonCount = alertItems.length - expiredCount

  return (
    <div className="page-wrap">
      <div className="page with-tabbar">
        <div className="home-head">
          <h1>来收纳吧</h1>
          <p>快来收纳家里的物品吧，收纳起来，更方便寻找哦。</p>
        </div>

        <div className="search-fake" onClick={() => setSearching(true)}>
          <span>🔍</span>
          <span className="placeholder">搜索物品名称、位置、备注</span>
        </div>

        <div className="tip-card" onClick={() => nav('/tips')}>
          <div className="tip-head">
            <span className="tip-title">💡 收纳技巧</span>
            <span className="tip-more">更多技巧 ›</span>
          </div>
          <div className="tip-body" key={tipIdx}>
            <div className="tip-emoji">{tip.emoji}</div>
            <div>
              <div className="tip-name">{tip.title}</div>
              <div className="tip-text">{tip.content}</div>
            </div>
          </div>
        </div>

        {alertItems.length > 0 && (
          <div className="alert-bar" onClick={() => nav('/list/expiring')}>
            <span>⏰</span>
            <span className="alert-text">
              {expiredCount > 0 && <b>{expiredCount} 件已过期</b>}
              {expiredCount > 0 && soonCount > 0 && '，'}
              {soonCount > 0 && <b>{soonCount} 件 {profile.warnDays} 天内临期</b>}
            </span>
            <span>›</span>
          </div>
        )}

        <div className="section-title big">我的房间</div>
        {!ready ? (
          <Empty icon="⏳" text="加载中…" />
        ) : rooms.length === 0 ? (
          <Empty icon="🏠" text="还没有房间，先添加一个吧">
            <button className="btn primary" onClick={() => nav('/room/new')}>
              添加房间
            </button>
          </Empty>
        ) : (
          <div className="grid">
            {rooms.map((r) => {
              const list = items.filter((i) => i.roomId === r.id)
              const warn = alertItems.filter((i) => i.roomId === r.id).length
              return (
                <div key={r.id} className="room-card" onClick={() => nav(`/room/${r.id}`)}>
                  <Thumb src={r.image} kind="room" className="room-thumb" />
                  <div className="room-name">{r.name}</div>
                  <div className="room-sub">
                    {list.length} 件物品
                    {warn > 0 && <span className="dot-badge">{warn}</span>}
                  </div>
                </div>
              )
            })}
            <div className="room-card add" onClick={() => nav('/room/new')}>
              <div className="add-plus">+</div>
              <div className="room-name">添加房间</div>
            </div>
          </div>
        )}
      </div>
      {searching && <SearchOverlay onClose={() => setSearching(false)} />}
    </div>
  )
}
