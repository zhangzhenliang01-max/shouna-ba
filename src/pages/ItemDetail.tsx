import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../store'
import { useUI } from '../components/ui'
import { Empty, Thumb, TopBar } from '../components/common'
import { expiryInfo } from '../lib/utils'

export default function ItemDetail() {
  const { id } = useParams()
  const nav = useNavigate()
  const { items, rooms, profile, updateItem, deleteItem, ready } = useStore()
  const { toast, confirm } = useUI()
  const item = items.find((i) => i.id === id)
  const room = rooms.find((r) => r.id === item?.roomId)
  const info = expiryInfo(item ?? {}, profile.warnDays)

  if (!ready) return <div className="page-wrap"><Empty icon="⏳" text="加载中…" /></div>
  if (!item) {
    return (
      <div className="page-wrap">
        <TopBar title="物品详情" />
        <Empty text="物品不存在或已删除" />
      </div>
    )
  }

  const remove = async () => {
    const ok = await confirm({ title: `删除「${item.name}」？`, content: '删除后无法恢复。', okText: '删除', danger: true })
    if (!ok) return
    await deleteItem(item.id)
    toast('已删除')
    nav(-1)
  }

  return (
    <div className="page-wrap">
      <TopBar
        title="物品详情"
        right={
          <button className="link-btn" onClick={() => nav(`/item/${item.id}/edit`)}>
            编辑
          </button>
        }
      />
      <div className="page">
        <Thumb src={item.image} kind="item" className="detail-img" />
        <div className="detail-card">
          <div className="kv name">
            <span>名称</span>
            <b>
              {item.name}
              {item.special && <em className="mini-tag special">特殊关注</em>}
              {item.favorite && <em className="mini-tag love">心爱物品</em>}
            </b>
          </div>
          <div className="kv">
            <span>位置</span>
            <b>
              {room?.name ?? '未知房间'} · {item.location || '未填写'}
            </b>
          </div>
          <div className="kv">
            <span>备注</span>
            <b>{item.note || '无'}</b>
          </div>
        </div>

        <div className={`expiry-card ${info.state}`}>
          <div className="expiry-left">
            <div className="expiry-label">⏳ 有效期</div>
            <div className="expiry-date">{item.expiry ?? '未设置'}</div>
          </div>
          {info.state !== 'none' && (
            <div className="expiry-right">
              {info.days === 0 ? (
                <>
                  <b>今天</b>
                  <span>到期</span>
                </>
              ) : info.days < 0 ? (
                <>
                  <b>{-info.days}</b>
                  <span>天前已过期</span>
                </>
              ) : (
                <>
                  <b>{info.days}</b>
                  <span>天后到期</span>
                </>
              )}
            </div>
          )}
        </div>

        <div className="action-row">
          <button className="btn ghost" onClick={() => updateItem({ ...item, favorite: !item.favorite })}>
            {item.favorite ? '💛 已是心爱物品' : '🤍 设为心爱物品'}
          </button>
          <button className="btn ghost" onClick={() => updateItem({ ...item, special: !item.special })}>
            {item.special ? '⭐ 取消特殊关注' : '☆ 特殊关注'}
          </button>
        </div>
        <button className="btn danger-ghost block" onClick={remove}>
          删除物品
        </button>
      </div>
    </div>
  )
}
