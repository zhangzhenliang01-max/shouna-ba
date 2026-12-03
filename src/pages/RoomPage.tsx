import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../store'
import { Empty, ItemRow, TopBar } from '../components/common'
import { SearchOverlay } from '../components/SearchOverlay'
import { expiryInfo } from '../lib/utils'

const rank = (s: string) => (s === 'expired' ? 0 : s === 'soon' ? 1 : 2)

export default function RoomPage() {
  const { id } = useParams()
  const nav = useNavigate()
  const { rooms, items, profile } = useStore()
  const [searching, setSearching] = useState(false)
  const room = rooms.find((r) => r.id === id)

  const list = useMemo(
    () =>
      items
        .filter((i) => i.roomId === id)
        .sort((a, b) => {
          const ra = rank(expiryInfo(a, profile.warnDays).state)
          const rb = rank(expiryInfo(b, profile.warnDays).state)
          if (ra !== rb) return ra - rb
          if (a.special !== b.special) return a.special ? -1 : 1
          return 0
        }),
    [items, id, profile.warnDays],
  )

  if (!room) {
    return (
      <div className="page-wrap">
        <TopBar title="房间" onBack={() => nav('/', { replace: true })} />
        <Empty text="房间不存在或已删除" />
      </div>
    )
  }

  return (
    <div className="page-wrap">
      <TopBar
        title={room.name}
        onBack={() => nav('/')}
        right={
          <button className="link-btn" onClick={() => nav(`/room/${room.id}/edit`)}>
            编辑
          </button>
        }
      />
      <div className="page">
        <div className="search-fake" onClick={() => setSearching(true)}>
          <span>🔍</span>
          <span className="placeholder">在「{room.name}」里搜索</span>
        </div>
        {room.note && <div className="room-note">📝 {room.note}</div>}
        <div className="section-title">共 {list.length} 件物品</div>
        {list.length === 0 ? (
          <Empty icon="📦" text="这个房间还没有物品" />
        ) : (
          list.map((i) => <ItemRow key={i.id} item={i} warnDays={profile.warnDays} onClick={() => nav(`/item/${i.id}`)} />)
        )}
      </div>
      <div className="bottom-bar">
        <button className="btn primary block" onClick={() => nav(`/item/new?room=${room.id}`)}>
          + 添加物品
        </button>
      </div>
      {searching && <SearchOverlay roomId={room.id} onClose={() => setSearching(false)} />}
    </div>
  )
}
