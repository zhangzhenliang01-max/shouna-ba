import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'

const ITEM_H = 44
const VISIBLE = 5 // 可见行数，中间一行为选中

interface ColumnProps {
  options: { value: number; label: string }[]
  value: number
  onChange: (v: number) => void
}

function Column({ options, value, onChange }: ColumnProps) {
  const ref = useRef<HTMLDivElement>(null)
  const timer = useRef<number>(0)
  const idx = Math.max(0, options.findIndex((o) => o.value === value))

  // 外部值变化（如月份变化导致天数被夹紧）时同步滚动位置
  useLayoutEffect(() => {
    const el = ref.current
    if (el && Math.abs(el.scrollTop - idx * ITEM_H) > 1) el.scrollTop = idx * ITEM_H
  }, [idx, options.length])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const onScroll = () => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      const el = ref.current
      if (!el) return
      const i = Math.min(options.length - 1, Math.max(0, Math.round(el.scrollTop / ITEM_H)))
      if (options[i].value !== value) onChange(options[i].value)
    }, 80)
  }

  return (
    <div className="wheel-col" ref={ref} onScroll={onScroll}>
      <div style={{ height: ITEM_H * Math.floor(VISIBLE / 2) }} />
      {options.map((o, i) => (
        <div
          key={o.value}
          className={`wheel-item ${i === idx ? 'on' : ''}`}
          style={{ height: ITEM_H }}
          onClick={() => ref.current?.scrollTo({ top: i * ITEM_H, behavior: 'smooth' })}
        >
          {o.label}
        </div>
      ))}
      <div style={{ height: ITEM_H * Math.floor(VISIBLE / 2) }} />
    </div>
  )
}

const daysIn = (y: number, m: number) => new Date(y, m, 0).getDate()

export function WheelDatePicker({
  value,
  onConfirm,
  onClose,
}: {
  value?: string
  onConfirm: (v: string) => void
  onClose: () => void
}) {
  const now = new Date()
  const init = value ? value.split('-').map(Number) : [now.getFullYear(), now.getMonth() + 1, now.getDate()]
  const [y, setY] = useState(init[0])
  const [m, setM] = useState(init[1])
  const [d, setD] = useState(init[2])

  const years = useMemo(() => {
    const from = Math.min(now.getFullYear() - 2, y)
    const to = Math.max(now.getFullYear() + 20, y)
    return Array.from({ length: to - from + 1 }, (_, i) => ({ value: from + i, label: `${from + i}年` }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const months = useMemo(() => Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: `${i + 1}月` })), [])
  const maxDay = daysIn(y, m)
  const days = useMemo(() => Array.from({ length: maxDay }, (_, i) => ({ value: i + 1, label: `${i + 1}日` })), [maxDay])
  const safeD = Math.min(d, maxDay)

  const p = (n: number) => String(n).padStart(2, '0')

  return (
    <div className="mask bottom" onClick={onClose}>
      <div className="sheet date-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="date-head">
          <button className="link-btn" onClick={onClose}>
            取消
          </button>
          <span className="date-title">
            {y}-{p(m)}-{p(safeD)}
          </span>
          <button className="link-btn strong" onClick={() => onConfirm(`${y}-${p(m)}-${p(safeD)}`)}>
            确定
          </button>
        </div>
        <div className="wheel" style={{ height: ITEM_H * VISIBLE }}>
          <div className="wheel-band" style={{ height: ITEM_H, top: ITEM_H * Math.floor(VISIBLE / 2) }} />
          <Column options={years} value={y} onChange={setY} />
          <Column options={months} value={m} onChange={setM} />
          <Column options={days} value={safeD} onChange={setD} />
        </div>
      </div>
    </div>
  )
}
