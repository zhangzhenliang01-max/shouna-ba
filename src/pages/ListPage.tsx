import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../store'
import { Empty, ItemRow, Thumb, TopBar } from '../components/common'

const TITLES: Record<string, string> = {
  rooms: '我的房屋',
  items: '我的物品',
  favorites: '我的收藏',
  special: '特殊物品',
  expiring: '临期 / 过期提醒',
}

export default function ListPage() {
  const { kind = 'items' } = useParams()
  const nav = useNavigate()
  const { rooms, items, alertItems, profile } = useStore()
  const roomName = (id: string) => rooms.find((r) => r.id === id)?.name ?? ''

  let body
  if (kind === 'rooms') {
    body =
      rooms.length === 0 ? (
        <Empty text="还没有房间" />
      ) : (
        rooms.map((r) => (
          <div key={r.id} className="item-row" onClick={() => nav(`/room/${r.id}`)}>
            <Thumb src={r.image} kind="room" className="item-thumb" />
            <div className="item-main">
              <div className="item-name">{r.name}</div>
              <div className="item-sub">{items.filter((i) => i.roomId === r.id).length} 件物品</div>
            </div>
            <div className="item-arrow">›</div>
          </div>
        ))
      )
  } else {
    const list =
      kind === 'favorites'
        ? items.filter((i) => i.favorite)
        : kind === 'special'
          ? items.filter((i) => i.special)
          : kind === 'expiring'
            ? alertItems
            : items
    body =
      list.length === 0 ? (
        <Empty text={kind === 'expiring' ? '没有临期或过期的物品 🎉' : '这里还没有内容'} />
      ) : (
        list.map((i) => (
          <ItemRow key={i.id} item={i} roomName={roomName(i.roomId)} warnDays={profile.warnDays} onClick={() => nav(`/item/${i.id}`)} />
        ))
      )
  }

  return (
    <div className="page-wrap">
      <TopBar title={TITLES[kind] ?? '列表'} />
      <div className="page">{body}</div>
    </div>
  )
}
