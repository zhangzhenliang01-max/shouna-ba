export interface Room {
  id: string
  name: string
  image?: string
  note?: string
  createdAt: string
}

export interface Item {
  id: string
  roomId: string
  name: string
  location: string
  expiry?: string // YYYY-MM-DD
  image?: string
  note?: string
  favorite: boolean
  special: boolean
  createdAt: string
}

export interface Profile {
  nickname: string
  gender: '' | '男' | '女' | '保密'
  bio: string
  avatar?: string
  warnDays: number
}

export interface Snapshot {
  rooms: Room[]
  items: Item[]
  profile: Profile
}

export const defaultProfile: Profile = {
  nickname: '收纳达人',
  gender: '',
  bio: '',
  warnDays: 7,
}

export const emptySnapshot = (): Snapshot => ({ rooms: [], items: [], profile: { ...defaultProfile } })
