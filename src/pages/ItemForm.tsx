import { useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useStore } from '../store'
import { useUI } from '../components/ui'
import { Empty, ImagePicker, TopBar } from '../components/common'
import { daysUntil } from '../lib/utils'
import { WheelDatePicker } from '../components/WheelDatePicker'
import { NoteField } from '../components/NoteField'

export default function ItemForm() {
  const { id } = useParams()
  const [sp] = useSearchParams()
  const nav = useNavigate()
  const { rooms, items, addItem, updateItem, ready } = useStore()
  const { toast, confirm } = useUI()
  const editing = items.find((i) => i.id === id)
  const [name, setName] = useState(editing?.name ?? '')
  const [roomId, setRoomId] = useState(editing?.roomId ?? sp.get('room') ?? rooms[0]?.id ?? '')
  const [location, setLocation] = useState(editing?.location ?? '')
  const [expiry, setExpiry] = useState(editing?.expiry ?? '')
  const [image, setImage] = useState<string | undefined>(editing?.image)
  const [note, setNote] = useState(editing?.note ?? '')
  const [saving, setSaving] = useState(false)
  const [pickDate, setPickDate] = useState(false)

  if (!ready) return <div className="page-wrap"><Empty icon="⏳" text="加载中…" /></div>
  if (id && !editing) {
    return (
      <div className="page-wrap">
        <TopBar title="编辑物品" />
        <Empty text="物品不存在或已删除" />
      </div>
    )
  }
  if (rooms.length === 0) return <Navigate to="/room/new" replace />

  const submit = async () => {
    const n = name.trim()
    if (!n) return toast('请输入物品名称')
    if (!roomId) return toast('请选择房间')
    if (!location.trim()) return toast('请输入物品位置')
    if (expiry && !editing && daysUntil(expiry) < 0) {
      const ok = await confirm({ title: '有效期已过', content: '这个日期早于今天，仍要添加吗？', okText: '仍要添加' })
      if (!ok) return
    }
    setSaving(true)
    const data = {
      name: n,
      roomId,
      location: location.trim(),
      expiry: expiry || undefined,
      image,
      note: note.trim() || undefined,
    }
    try {
      if (editing) {
        await updateItem({ ...editing, ...data })
        toast('已保存')
        nav(-1)
      } else {
        await addItem(data)
        toast('添加成功')
        nav(`/room/${roomId}`, { replace: true })
      }
    } catch {
      setSaving(false)
    }
  }

  return (
    <div className="page-wrap">
      <TopBar title={editing ? '编辑物品' : '添加物品'} />
      <div className="page form">
        <div className="field">
          <label>物品照片或者位置照片（可选）</label>
          <ImagePicker kind="item" value={image} onChange={setImage} />
        </div>
        <div className="field">
          <label>
            物品名称<i>*</i>
          </label>
          <input value={name} maxLength={30} onChange={(e) => setName(e.target.value)} placeholder="如：生抽、螺丝刀、感冒药" />
        </div>
        <div className="field">
          <label>
            所在房间<i>*</i>
          </label>
          <select value={roomId} onChange={(e) => setRoomId(e.target.value)}>
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>
            具体位置<i>*</i>
          </label>
          <input value={location} maxLength={40} onChange={(e) => setLocation(e.target.value)} placeholder="如：冰箱第二层、床头柜左抽屉" />
        </div>
        <div className="field">
          <label>有效期（可选）</label>
          <div className="date-field" onClick={() => setPickDate(true)}>
            <span className={expiry ? '' : 'ph'}>{expiry || '请选择有效期'}</span>
            {expiry ? (
              <button
                type="button"
                className="clear-btn"
                aria-label="清除有效期"
                onClick={(e) => {
                  e.stopPropagation()
                  setExpiry('')
                }}
              >
                ✕
              </button>
            ) : (
              <span className="date-ico">📅</span>
            )}
          </div>
        </div>
        <NoteField value={note} onChange={setNote} />
      </div>
      <div className="bottom-bar two">
        <button className="btn ghost" onClick={() => nav(-1)}>
          取消
        </button>
        <button className="btn primary" disabled={saving} onClick={submit}>
          保存
        </button>
      </div>
      {pickDate && (
        <WheelDatePicker
          value={expiry || undefined}
          onClose={() => setPickDate(false)}
          onConfirm={(v) => {
            setExpiry(v)
            setPickDate(false)
          }}
        />
      )}
    </div>
  )
}
