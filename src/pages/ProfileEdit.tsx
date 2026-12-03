import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import { useUI } from '../components/ui'
import { ImagePicker, TopBar } from '../components/common'
import type { Profile } from '../types'

export default function ProfileEdit() {
  const nav = useNavigate()
  const { profile, saveProfile } = useStore()
  const { toast } = useUI()
  const [form, setForm] = useState<Profile>(profile)

  const submit = async () => {
    if (!form.nickname.trim()) return toast('请输入昵称')
    try {
      await saveProfile({ ...form, nickname: form.nickname.trim(), bio: form.bio.trim() })
      toast('已保存')
      nav(-1)
    } catch {
      /* toast 已在 store 中提示 */
    }
  }

  return (
    <div className="page-wrap">
      <TopBar title="编辑资料" />
      <div className="page form">
        <div className="field">
          <label>头像</label>
          <ImagePicker kind="avatar" maxSize={256} value={form.avatar} onChange={(avatar) => setForm({ ...form, avatar })} />
        </div>
        <div className="field">
          <label>昵称</label>
          <input value={form.nickname} maxLength={16} onChange={(e) => setForm({ ...form, nickname: e.target.value })} />
        </div>
        <div className="field">
          <label>性别</label>
          <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as Profile['gender'] })}>
            <option value="">未设置</option>
            <option value="男">男</option>
            <option value="女">女</option>
            <option value="保密">保密</option>
          </select>
        </div>
        <div className="field">
          <label>个人简介</label>
          <textarea value={form.bio} maxLength={60} rows={3} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
        </div>
      </div>
      <div className="bottom-bar two">
        <button className="btn ghost" onClick={() => nav(-1)}>
          取消
        </button>
        <button className="btn primary" onClick={submit}>
          保存
        </button>
      </div>
    </div>
  )
}
