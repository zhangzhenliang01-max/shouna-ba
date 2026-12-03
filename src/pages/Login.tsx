import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import { useUI } from '../components/ui'
import { TopBar } from '../components/common'
import { zhError } from '../lib/utils'
import { clearCloudConfig, getCloudConfig, saveCloudConfig } from '../lib/cloud'

export default function Login() {
  const nav = useNavigate()
  const { cloudEnabled, user, signIn, signUp } = useStore()
  const { toast } = useUI()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const cfg = getCloudConfig()
  const [url, setUrl] = useState(cfg?.url ?? '')
  const [key, setKey] = useState(cfg?.key ?? '')
  const [showCfg, setShowCfg] = useState(false)

  if (user) {
    return (
      <div className="page-wrap">
        <TopBar title="登录" onBack={() => nav('/me', { replace: true })} />
        <div className="page form">
          <p className="hint">已登录：{user.email}</p>
          <button className="btn primary block" onClick={() => nav('/me', { replace: true })}>
            返回
          </button>
        </div>
      </div>
    )
  }

  const saveCfg = () => {
    if (!/^https?:\/\//.test(url.trim()) || !key.trim()) return toast('请填写正确的项目 URL 和 anon key')
    saveCloudConfig(url, key)
    window.location.reload()
  }

  const run = async (mode: 'in' | 'up') => {
    if (!email.trim() || !password) return toast('请输入邮箱和密码')
    if (password.length < 6) return toast('密码至少 6 位')
    setBusy(true)
    try {
      if (mode === 'in') {
        await signIn(email.trim(), password)
        toast('登录成功')
        nav('/me', { replace: true })
      } else {
        const logged = await signUp(email.trim(), password)
        if (logged) {
          toast('注册成功')
          nav('/me', { replace: true })
        } else toast('请到邮箱点击确认链接后再登录')
      }
    } catch (e) {
      toast(zhError(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page-wrap">
      <TopBar title="登录 / 注册" onBack={() => nav('/me', { replace: true })} />
      <div className="page form">
        {cloudEnabled && !showCfg ? (
          <>
            <p className="hint">用邮箱登录后，数据保存在云端，换电脑/手机登录同一账号即可。</p>
            <div className="field">
              <label>邮箱</label>
              <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <div className="field">
              <label>密码</label>
              <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="至少 6 位" />
            </div>
            <button className="btn primary block" disabled={busy} onClick={() => run('in')}>
              登录
            </button>
            <button className="btn ghost block" disabled={busy} onClick={() => run('up')} style={{ marginTop: 10 }}>
              注册新账号
            </button>
            <button className="link-btn small" style={{ marginTop: 16 }} onClick={() => setShowCfg(true)}>
              修改云服务配置
            </button>
          </>
        ) : (
          <>
            <p className="hint">
              还没有连接云服务。到 supabase.com 创建免费项目，执行 <code>supabase/schema.sql</code>，再把 Project URL 和 anon key 填到下面即可。
            </p>
            <div className="field">
              <label>Project URL</label>
              <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://xxxx.supabase.co" />
            </div>
            <div className="field">
              <label>anon public key</label>
              <textarea rows={3} value={key} onChange={(e) => setKey(e.target.value)} placeholder="eyJhbGciOi..." />
            </div>
            <button className="btn primary block" onClick={saveCfg}>
              保存并连接
            </button>
            {cfg && (
              <button
                className="btn danger-ghost block"
                style={{ marginTop: 10 }}
                onClick={() => {
                  clearCloudConfig()
                  window.location.reload()
                }}
              >
                清除配置（仅本机使用）
              </button>
            )}
          </>
        )}
      </div>
    </div>
  )
}
