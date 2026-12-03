import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../store'
import { useUI } from '../components/ui'
import { Empty, ImagePicker, TopBar } from '../components/common'
import { NoteField } from '../components/NoteField'

export default function RoomForm() {
  const { id } = useParams()
  const nav = useNavigate()
  const { rooms, addRoom, updateRoom, deleteRoom, items } = useStore()
  const { toast, confirm } = useUI()
  const editing = rooms.find((r) => r.id === id)
  const [name, setName] = useState(editing?.name ?? '')
  const [image, setImage] = useState<string | undefined>(editing?.image)
  const [note, setNote] = useState(editing?.note ?? '')
  const [saving, setSaving] = useState(false)

  if (id && !editing) {
    return (
      <div className="page-wrap">
        <TopBar title="编辑房间" />
        <Empty text="房间不存在或已删除" />
      </div>
    )
  }

  const submit = async () => {
    const n = name.trim()
    if (!n) return toast('请输入房间名称')
    if (n.length > 20) return toast('房间名称最多 20 个字')
    if (rooms.some((r) => r.name === n && r.id !== editing?.id)) return toast('已有同名房间')
    setSaving(true)
    try {
      if (editing) {
        await updateRoom({ ...editing, name: n, image, note: note.trim() || undefined })
        toast('已保存')
        nav(-1)
      } else {
        await addRoom({ name: n, image, note: note.trim() || undefined })
        toast('添加成功')
        nav('/', { replace: true })
      }
    } catch {
      setSaving(false)
    }
  }

  const cancel = async () => {
    if (editing || rooms.length > 0) return nav(-1)
    const giveUp = await confirm({
      title: '确认放弃添加吗',
      content: '需要添加房间，才可以添加物品哦。',
      okText: '放弃',
      cancelText: '继续添加',
    })
    if (giveUp) nav('/', { replace: true })
  }

  const remove = async () => {
    if (!editing) return
    const count = items.filter((i) => i.roomId === editing.id).length
    const ok = await confirm({
      title: `删除「${editing.name}」？`,
      content: count > 0 ? `房间内的 ${count} 件物品会一并删除，且无法恢复。` : '删除后无法恢复。',
      okText: '删除',
      danger: true,
    })
    if (!ok) return
    await deleteRoom(editing.id)
    toast('已删除')
    nav('/', { replace: true })
  }

  return (
    <div className="page-wrap">
      <TopBar title={editing ? '编辑房间' : '添加房间'} onBack={cancel} />
      <div className="page form">
        <div className="field">
          <label>房间图片（可选）</label>
          <ImagePicker kind="room" value={image} onChange={setImage} />
        </div>
        <div className="field">
          <label>
            房间名称<i>*</i>
          </label>
          <input value={name} maxLength={20} onChange={(e) => setName(e.target.value)} placeholder="如：主卧、次卧、厨房" />
        </div>
        <NoteField value={note} onChange={setNote} rows={3} placeholder="如：朝南，放换季衣物和被褥" />
        {editing && (
          <button className="btn danger-ghost block" onClick={remove}>
            删除房间
          </button>
        )}
      </div>
      <div className="bottom-bar two">
        <button className="btn ghost" onClick={cancel}>
          取消
        </button>
        <button className="btn primary" disabled={saving} onClick={submit}>
          确认
        </button>
      </div>
    </div>
  )
}
