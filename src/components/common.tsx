import { useRef } from 'react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Item } from '../types'
import { compressImage, expiryInfo } from '../lib/utils'
import { useUI } from './ui'
import { BedroomArt, GiftArt } from './DefaultArt'

export function Thumb({ src, kind, className = '' }: { src?: string; kind: 'room' | 'item' | 'avatar'; className?: string }) {
  if (src) return <img className={`thumb ${className}`} src={src} alt="" />
  return (
    <div className={`thumb default ${kind} ${className}`}>
      {kind === 'room' ? <BedroomArt /> : kind === 'item' ? <GiftArt /> : <span>🙂</span>}
    </div>
  )
}

export function TopBar({ title, right, onBack }: { title: string; right?: ReactNode; onBack?: () => void }) {
  const nav = useNavigate()
  return (
    <div className="topbar">
      <button className="icon-btn" onClick={onBack ?? (() => nav(-1))} aria-label="返回">
        ‹
      </button>
      <div className="topbar-title">{title}</div>
      <div className="topbar-right">{right}</div>
    </div>
  )
}

export function ImagePicker({
  value,
  onChange,
  kind,
  maxSize = 640,
}: {
  value?: string
  onChange: (v?: string) => void
  kind: 'room' | 'item' | 'avatar'
  maxSize?: number
}) {
  const input = useRef<HTMLInputElement>(null)
  const { toast } = useUI()
  const pick = async (file?: File) => {
    if (!file) return
    try {
      onChange(await compressImage(file, maxSize))
    } catch (e) {
      toast((e as Error).message)
    }
  }
  return (
    <div className="image-picker">
      <div className="image-picker-box" onClick={() => input.current?.click()}>
        <Thumb src={value} kind={kind} />
        <div className="image-picker-tip">{value ? '更换图片' : '点击添加图片'}</div>
      </div>
      {value && (
        <button type="button" className="link-btn" onClick={() => onChange(undefined)}>
          移除图片
        </button>
      )}
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          pick(e.target.files?.[0])
          e.target.value = ''
        }}
      />
    </div>
  )
}

export function ExpiryTag({ item, warnDays }: { item: Pick<Item, 'expiry'>; warnDays: number }) {
  const info = expiryInfo(item, warnDays)
  if (info.state === 'none') return null
  return <span className={`tag ${info.state}`}>{info.text}</span>
}

export function ItemRow({
  item,
  roomName,
  warnDays,
  onClick,
}: {
  item: Item
  roomName?: string
  warnDays: number
  onClick: () => void
}) {
  return (
    <div className="item-row" onClick={onClick}>
      <Thumb src={item.image} kind="item" className="item-thumb" />
      <div className="item-main">
        <div className="item-name">
          {item.special && <span title="特殊关注">⭐ </span>}
          {item.name}
        </div>
        <div className="item-sub">
          {roomName ? `${roomName} · ` : ''}
          {item.location || '未填写位置'}
        </div>
        <ExpiryTag item={item} warnDays={warnDays} />
      </div>
      <div className="item-arrow">›</div>
    </div>
  )
}

export function Empty({ icon = '📭', text, children }: { icon?: string; text: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <div className="empty-icon">{icon}</div>
      <div className="empty-text">{text}</div>
      {children}
    </div>
  )
}
