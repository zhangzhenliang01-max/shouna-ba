import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { User } from '@supabase/supabase-js'
import { emptySnapshot } from './types'
import type { Item, Profile, Room, Snapshot } from './types'
import { LocalRepo, normalizeSnapshot } from './lib/repo'
import type { Repo } from './lib/repo'
import { CloudRepo, getClient } from './lib/cloud'
import { downloadText, expiryInfo, todayStr, uid } from './lib/utils'
import { useUI } from './components/ui'

interface StoreValue extends Snapshot {
  ready: boolean
  user: User | null
  cloudEnabled: boolean
  syncing: boolean
  addRoom: (data: { name: string; image?: string; note?: string }) => Promise<Room>
  updateRoom: (room: Room) => Promise<void>
  deleteRoom: (id: string) => Promise<void>
  addItem: (data: Omit<Item, 'id' | 'createdAt' | 'favorite' | 'special'>) => Promise<Item>
  updateItem: (item: Item) => Promise<void>
  deleteItem: (id: string) => Promise<void>
  saveProfile: (p: Profile) => Promise<void>
  exportJson: () => void
  importJson: (text: string) => Promise<void>
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string) => Promise<boolean>
  signOut: () => Promise<void>
  alertItems: Item[]
}

const StoreContext = createContext<StoreValue>(null as unknown as StoreValue)
export const useStore = () => useContext(StoreContext)

const localRepo = new LocalRepo()

export function StoreProvider({ children }: { children: ReactNode }) {
  const { toast, confirm } = useUI()
  const client = getClient()
  const [user, setUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(!client)
  const [data, setData] = useState<Snapshot>(emptySnapshot())
  const [ready, setReady] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const repoRef = useRef<Repo>(localRepo)

  // 监听登录状态
  useEffect(() => {
    if (!client) return
    client.auth.getSession().then(({ data: d }) => {
      setUser(d.session?.user ?? null)
      setAuthReady(true)
    })
    const { data: sub } = client.auth.onAuthStateChange((_e, session) => setUser(session?.user ?? null))
    return () => sub.subscription.unsubscribe()
  }, [client])

  // 登录状态变化后，切换数据源并加载
  const userId = user?.id ?? null
  useEffect(() => {
    if (!authReady) return
    let cancelled = false
    ;(async () => {
      setReady(false)
      try {
        if (userId && client) {
          const cloud = new CloudRepo(client, userId)
          repoRef.current = cloud
          let snap = await cloud.load()
          const cloudEmpty = snap.rooms.length === 0 && snap.items.length === 0
          if (cloudEmpty) {
            const local = await localRepo.load()
            if (local.rooms.length || local.items.length) {
              const ok = await confirm({
                title: '上传本机数据？',
                content: `发现本机已有 ${local.rooms.length} 个房间、${local.items.length} 件物品，是否上传到云端账号？`,
                okText: '上传',
                cancelText: '暂不',
              })
              if (ok && !cancelled) {
                setSyncing(true)
                await cloud.replaceAll(local)
                snap = await cloud.load()
                toast('已上传到云端')
              }
            }
          }
          if (!cancelled) setData(snap)
        } else {
          repoRef.current = localRepo
          const snap = await localRepo.load()
          if (!cancelled) setData(snap)
        }
      } catch (e) {
        toast(`加载失败：${(e as Error).message}`)
      } finally {
        if (!cancelled) {
          setSyncing(false)
          setReady(true)
        }
      }
    })()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, userId])

  const reload = useCallback(async () => {
    try {
      setData(await repoRef.current.load())
    } catch {
      /* ignore */
    }
  }, [])

  /** 乐观更新：先改界面，再写存储，失败则回滚并提示 */
  const run = useCallback(
    async (apply: (s: Snapshot) => Snapshot, persist: (r: Repo) => Promise<void>) => {
      setData((s) => apply(s))
      try {
        await persist(repoRef.current)
      } catch (e) {
        toast(`保存失败：${(e as Error).message}`)
        await reload()
        throw e
      }
    },
    [toast, reload],
  )

  const addRoom: StoreValue['addRoom'] = async ({ name, image, note }) => {
    const room: Room = { id: uid(), name, image, note, createdAt: new Date().toISOString() }
    await run((s) => ({ ...s, rooms: [...s.rooms, room] }), (r) => r.saveRoom(room))
    return room
  }
  const updateRoom: StoreValue['updateRoom'] = (room) =>
    run((s) => ({ ...s, rooms: s.rooms.map((x) => (x.id === room.id ? room : x)) }), (r) => r.saveRoom(room))
  const deleteRoom: StoreValue['deleteRoom'] = (id) =>
    run(
      (s) => ({ ...s, rooms: s.rooms.filter((x) => x.id !== id), items: s.items.filter((i) => i.roomId !== id) }),
      (r) => r.removeRoom(id),
    )
  const addItem: StoreValue['addItem'] = async (d) => {
    const item: Item = { ...d, id: uid(), favorite: false, special: false, createdAt: new Date().toISOString() }
    await run((s) => ({ ...s, items: [item, ...s.items] }), (r) => r.saveItem(item))
    return item
  }
  const updateItem: StoreValue['updateItem'] = (item) =>
    run((s) => ({ ...s, items: s.items.map((x) => (x.id === item.id ? item : x)) }), (r) => r.saveItem(item))
  const deleteItem: StoreValue['deleteItem'] = (id) =>
    run((s) => ({ ...s, items: s.items.filter((x) => x.id !== id) }), (r) => r.removeItem(id))
  const saveProfile: StoreValue['saveProfile'] = (p) =>
    run((s) => ({ ...s, profile: p }), (r) => r.saveProfile(p))

  const exportJson = () => {
    downloadText(`收纳吧备份-${todayStr()}.json`, JSON.stringify({ version: 1, ...data }, null, 2))
  }
  const importJson = async (text: string) => {
    const snap = normalizeSnapshot(JSON.parse(text))
    await repoRef.current.replaceAll(snap)
    setData(snap)
  }

  const signIn: StoreValue['signIn'] = async (email, password) => {
    if (!client) throw new Error('未配置云服务')
    const { error } = await client.auth.signInWithPassword({ email, password })
    if (error) throw new Error(error.message)
  }
  /** 返回 true 表示已直接登录；false 表示需要去邮箱确认 */
  const signUp: StoreValue['signUp'] = async (email, password) => {
    if (!client) throw new Error('未配置云服务')
    const { data: d, error } = await client.auth.signUp({ email, password })
    if (error) throw new Error(error.message)
    return !!d.session
  }
  const signOut = async () => {
    await client?.auth.signOut()
  }

  const alertItems = useMemo(
    () =>
      data.items
        .filter((i) => {
          const st = expiryInfo(i, data.profile.warnDays).state
          return st === 'expired' || st === 'soon'
        })
        .sort((a, b) => (a.expiry! < b.expiry! ? -1 : 1)),
    [data.items, data.profile.warnDays],
  )

  const value: StoreValue = {
    ...data,
    ready,
    user,
    cloudEnabled: !!client,
    syncing,
    addRoom,
    updateRoom,
    deleteRoom,
    addItem,
    updateItem,
    deleteItem,
    saveProfile,
    exportJson,
    importJson,
    signIn,
    signUp,
    signOut,
    alertItems,
  }
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
