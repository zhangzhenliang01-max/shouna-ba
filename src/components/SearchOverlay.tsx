import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import { Empty, ItemRow } from './common'

const HISTORY_KEY = 'shouna-ba-search-history'

function loadHistory(): string[] {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]')
  } catch {
    return []
  }
}

export function SearchOverlay({ roomId, onClose }: { roomId?: string; onClose: () => void }) {
  const { items, rooms, profile } = useStore()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [history, setHistory] = useState(loadHistory)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    input.current?.focus()
  }, [])

  const roomName = (id: string) => rooms.find((r) => r.id === id)?.name ?? ''
  const keyword = q.trim().toLowerCase()

  const results = useMemo(() => {
    if (!keyword) return []
    return items
      .filter((i) => (roomId ? i.roomId === roomId : true))
      .filter((i) =>
        [i.name, i.location, i.note ?? '', roomName(i.roomId)].some((t) => t.toLowerCase().includes(keyword)),
      )
      // 名称命中的排前面
      .sort((a, b) => Number(b.name.toLowerCase().includes(keyword)) - Number(a.name.toLowerCase().includes(keyword)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyword, items, roomId, rooms])

  const remember = (word: string) => {
    const next = [word, ...history.filter((h) => h !== word)].slice(0, 8)
    setHistory(next)
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next))
  }

  const open = (id: string) => {
    if (keyword) remember(q.trim())
    nav(`/item/${id}`)
  }

  return (
    <div className="search-overlay">
      <div className="search-head">
        <div className="search-input-wrap">
          <span>🔍</span>
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && keyword && remember(q.trim())}
            placeholder={roomId ? '在这个房间里搜索物品' : '搜索物品名称、位置、备注'}
            enterKeyHint="search"
          />
          {q && (
            <button className="clear-btn" onClick={() => setQ('')} aria-label="清空">
              ✕
            </button>
          )}
        </div>
        <button className="link-btn" onClick={onClose}>
          取消
        </button>
      </div>
      <div className="search-body">
        {!keyword ? (
          history.length > 0 && (
            <div className="history">
              <div className="section-title">
                最近搜索
                <button
                  className="link-btn small"
                  onClick={() => {
                    setHistory([])
                    localStorage.removeItem(HISTORY_KEY)
                  }}
                >
                  清除
                </button>
              </div>
              <div className="chips">
                {history.map((h) => (
                  <button key={h} className="chip" onClick={() => setQ(h)}>
                    {h}
                  </button>
                ))}
              </div>
            </div>
          )
        ) : results.length === 0 ? (
          <Empty icon="🔎" text="没有搜索到这个物品" />
        ) : (
          results.map((i) => (
            <ItemRow key={i.id} item={i} roomName={roomName(i.roomId)} warnDays={profile.warnDays} onClick={() => open(i.id)} />
          ))
        )}
      </div>
    </div>
  )
}
