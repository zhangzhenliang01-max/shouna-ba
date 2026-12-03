import { createClient } from '@supabase/supabase-js'
import type { SupabaseClient } from '@supabase/supabase-js'
import { defaultProfile } from '../types'
import type { Item, Profile, Room, Snapshot } from '../types'
import type { Repo } from './repo'
import { normalizeSnapshot } from './repo'
import { zhError } from './utils'

const LS_URL = 'shouna-ba-supabase-url'
const LS_KEY = 'shouna-ba-supabase-key'

export function getCloudConfig(): { url: string; key: string } | null {
  const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || localStorage.getItem(LS_URL) || ''
  const key = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || localStorage.getItem(LS_KEY) || ''
  return url && key ? { url: url.trim(), key: key.trim() } : null
}

export function saveCloudConfig(url: string, key: string) {
  localStorage.setItem(LS_URL, url.trim())
  localStorage.setItem(LS_KEY, key.trim())
}

export function clearCloudConfig() {
  localStorage.removeItem(LS_URL)
  localStorage.removeItem(LS_KEY)
}

let client: SupabaseClient | null | undefined
export function getClient(): SupabaseClient | null {
  if (client !== undefined) return client
  const cfg = getCloudConfig()
  client = cfg ? createClient(cfg.url, cfg.key) : null
  return client
}

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(zhError(res.error))
  return res.data
}

/* eslint-disable @typescript-eslint/no-explicit-any */
const roomFrom = (r: any): Room => ({
  id: r.id,
  name: r.name,
  image: r.image ?? undefined,
  note: r.note ?? undefined,
  createdAt: r.created_at,
})
const itemFrom = (r: any): Item => ({
  id: r.id,
  roomId: r.room_id,
  name: r.name,
  location: r.location ?? '',
  expiry: r.expiry ?? undefined,
  image: r.image ?? undefined,
  note: r.note ?? undefined,
  favorite: !!r.favorite,
  special: !!r.special,
  createdAt: r.created_at,
})
const profileFrom = (r: any): Profile => ({
  nickname: r.nickname ?? defaultProfile.nickname,
  gender: r.gender ?? '',
  bio: r.bio ?? '',
  avatar: r.avatar ?? undefined,
  warnDays: r.warn_days ?? defaultProfile.warnDays,
})

/** 云端存储（Supabase），登录后使用 */
export class CloudRepo implements Repo {
  constructor(private sb: SupabaseClient, private userId: string) {}

  private roomRow = (r: Room) => ({
    id: r.id,
    user_id: this.userId,
    name: r.name,
    image: r.image ?? null,
    note: r.note ?? null,
    created_at: r.createdAt,
  })
  private itemRow = (i: Item) => ({
    id: i.id,
    user_id: this.userId,
    room_id: i.roomId,
    name: i.name,
    location: i.location,
    expiry: i.expiry || null,
    image: i.image ?? null,
    note: i.note ?? null,
    favorite: i.favorite,
    special: i.special,
    created_at: i.createdAt,
  })
  private profileRow = (p: Profile) => ({
    user_id: this.userId,
    nickname: p.nickname,
    gender: p.gender,
    bio: p.bio,
    avatar: p.avatar ?? null,
    warn_days: p.warnDays,
  })

  async load(): Promise<Snapshot> {
    const [rooms, items, profile] = await Promise.all([
      this.sb.from('rooms').select('*').order('created_at', { ascending: true }),
      this.sb.from('items').select('*').order('created_at', { ascending: false }),
      this.sb.from('profiles').select('*').maybeSingle(),
    ])
    return normalizeSnapshot({
      rooms: (check(rooms) as any[]).map(roomFrom),
      items: (check(items) as any[]).map(itemFrom),
      profile: check(profile) ? profileFrom(check(profile)) : undefined,
    })
  }
  async saveRoom(room: Room) {
    check(await this.sb.from('rooms').upsert(this.roomRow(room)))
  }
  async removeRoom(id: string) {
    check(await this.sb.from('rooms').delete().eq('id', id)) // items 通过外键级联删除
  }
  async saveItem(item: Item) {
    check(await this.sb.from('items').upsert(this.itemRow(item)))
  }
  async removeItem(id: string) {
    check(await this.sb.from('items').delete().eq('id', id))
  }
  async saveProfile(profile: Profile) {
    check(await this.sb.from('profiles').upsert(this.profileRow(profile)))
  }
  async replaceAll(snapshot: Snapshot) {
    const s = normalizeSnapshot(snapshot)
    check(await this.sb.from('rooms').delete().eq('user_id', this.userId))
    if (s.rooms.length) check(await this.sb.from('rooms').insert(s.rooms.map(this.roomRow)))
    if (s.items.length) check(await this.sb.from('items').insert(s.items.map(this.itemRow)))
    await this.saveProfile(s.profile)
  }
}
