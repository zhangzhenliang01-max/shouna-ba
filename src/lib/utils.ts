import type { Item } from '../types'

export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

export function todayStr(): string {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** 距离到期还有几天，负数表示已过期 */
export function daysUntil(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number)
  const target = new Date(y, m - 1, d)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((target.getTime() - today.getTime()) / 86400000)
}

export type ExpiryState = 'none' | 'expired' | 'soon' | 'ok'

export interface ExpiryInfo {
  state: ExpiryState
  days: number
  text: string
}

export function expiryInfo(item: Pick<Item, 'expiry'>, warnDays: number): ExpiryInfo {
  if (!item.expiry) return { state: 'none', days: 0, text: '' }
  const days = daysUntil(item.expiry)
  if (days < 0) return { state: 'expired', days, text: `已过期 ${-days} 天` }
  if (days === 0) return { state: 'soon', days, text: '今天到期' }
  if (days <= warnDays) return { state: 'soon', days, text: `${days} 天后到期` }
  return { state: 'ok', days, text: `${item.expiry} 到期` }
}

/** 压缩图片为 dataURL，控制云端体积 */
export function compressImage(file: File, maxSize = 640, quality = 0.7): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height))
      const w = Math.round(img.width * scale)
      const h = Math.round(img.height * scale)
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        URL.revokeObjectURL(url)
        reject(new Error('无法处理图片'))
        return
      }
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, w, h)
      ctx.drawImage(img, 0, 0, w, h)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', quality))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('图片读取失败'))
    }
    img.src = url
  })
}

export function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

/** 把云服务返回的英文报错翻译成中文，未收录的原样兜底为通用提示 */
export function zhError(raw: unknown): string {
  const msg = String((raw as { message?: string })?.message ?? raw ?? '')
  const rules: [RegExp, string][] = [
    [/invalid login credentials/i, '邮箱或密码不正确'],
    [/user already registered|already been registered|already exists/i, '该邮箱已注册，请直接登录'],
    [/email not confirmed/i, '邮箱还未确认，请先到邮箱点击确认链接'],
    [/password should be at least|weak password|password is too short/i, '密码太简单，至少 6 位'],
    [/unable to validate email|invalid format|invalid email|is invalid/i, '邮箱格式不正确'],
    [/rate limit|too many requests|over_email_send_rate_limit|security purposes/i, '操作太频繁，请稍后再试'],
    [/signups? (not allowed|are disabled)|signup is disabled/i, '当前未开放注册'],
    [/failed to fetch|networkerror|network request failed|load failed|fetch failed/i, '网络连接失败，请检查网络后重试'],
    [/timeout|timed out/i, '请求超时，请稍后重试'],
    [/jwt expired|invalid jwt|invalid refresh token|refresh token not found/i, '登录已过期，请重新登录'],
    [/permission denied|row-level security|not authorized|unauthorized/i, '没有权限，请重新登录后再试'],
    [/violates foreign key/i, '关联的房间不存在，请刷新后重试'],
    [/duplicate key/i, '数据已存在'],
    [/does not exist|could not find the table|schema cache/i, '云端数据表未创建，请先执行 supabase/schema.sql'],
    [/user not found/i, '账号不存在'],
    [/json|unexpected token|unexpected end/i, '备份文件格式不正确'],
  ]
  for (const [re, zh] of rules) if (re.test(msg)) return zh
  // 已经是中文的直接返回；其余英文统一兜底
  return /[\u4e00-\u9fa5]/.test(msg) ? msg : '操作失败，请稍后重试'
}
