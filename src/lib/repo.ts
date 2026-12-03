import { get, set } from 'idb-keyval'
import { emptySnapshot, defaultProfile } from '../types'
import type { Item, Profile, Room, Snapshot } from '../types'

export interface Repo {
  load(): Promise<Snapshot>
  saveRoom(room: Room): Promise<void>
  removeRoom(id: string): Promise<void>
  saveItem(item: Item): Promise<void>
  removeItem(id: string): Promise<void>
  saveProfile(profile: Profile): Promise<void>
  replaceAll(snapshot: Snapshot): Promise<void>
}

const KEY = 'shouna-ba-data-v1'

export function normalizeSnapshot(raw: Partial<Snapshot> | null | undefined): Snapshot {
  const s = emptySnapshot()
  if (!raw) return s
  return {
    rooms: Array.isArray(raw.rooms) ? raw.rooms : [],
    items: Array.isArray(raw.items) ? raw.items : [],
    profile: { ...defaultProfile, ...(raw.profile ?? {}) },
  }
}

/** 本机存储（IndexedDB），未登录时使用 */
export class LocalRepo implements Repo {
  private async read(): Promise<Snapshot> {
    return normalizeSnapshot(await get<Snapshot>(KEY))
  }
  private async write(s: Snapshot) {
    await set(KEY, s)
  }
  load() {
    return this.read()
  }
  async saveRoom(room: Room) {
    const s = await this.read()
    const i = s.rooms.findIndex((r) => r.id === room.id)
    if (i >= 0) s.rooms[i] = room
    else s.rooms.push(room)
    await this.write(s)
  }
  async removeRoom(id: string) {
    const s = await this.read()
    s.rooms = s.rooms.filter((r) => r.id !== id)
    s.items = s.items.filter((i) => i.roomId !== id)
    await this.write(s)
  }
  async saveItem(item: Item) {
    const s = await this.read()
    const i = s.items.findIndex((r) => r.id === item.id)
    if (i >= 0) s.items[i] = item
    else s.items.push(item)
    await this.write(s)
  }
  async removeItem(id: string) {
    const s = await this.read()
    s.items = s.items.filter((i) => i.id !== id)
    await this.write(s)
  }
  async saveProfile(profile: Profile) {
    const s = await this.read()
    s.profile = profile
    await this.write(s)
  }
  async replaceAll(snapshot: Snapshot) {
    await this.write(normalizeSnapshot(snapshot))
  }
}
