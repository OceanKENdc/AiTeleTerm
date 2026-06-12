import { defineStore } from 'pinia'

export interface SessionEntry {
  id: string
  host: string
  port: number
  username: string
  title: string
  terminalType: string
  encoding: string
  lastConnected: number
}

const STORAGE_KEY = 'teleterm-session-history'
const MAX_ENTRIES = 20

function loadFromStorage(): SessionEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
  } catch {
    return []
  }
}

function saveToStorage(entries: SessionEntry[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  } catch {
    // Storage full or unavailable — silently ignore
  }
}

export const sessionStore = defineStore('sessionHistory', {
  state: () => ({
    entries: loadFromStorage() as SessionEntry[]
  }),

  getters: {
    recentSessions: (state): SessionEntry[] => {
      return [...state.entries].sort((a, b) => b.lastConnected - a.lastConnected)
    },

    recentSessionsLimited: (state): SessionEntry[] => {
      return [...state.entries].sort((a, b) => b.lastConnected - a.lastConnected).slice(0, MAX_ENTRIES)
    }
  },

  actions: {
    addOrUpdate(entry: Omit<SessionEntry, 'lastConnected'>) {
      const now = Date.now()
      const existing = this.entries.findIndex((e) => e.id === entry.id)
      if (existing !== -1) {
        this.entries[existing] = { ...entry, lastConnected: now }
      } else {
        this.entries.push({ ...entry, lastConnected: now })
      }
      // Sort by lastConnected descending and trim to MAX_ENTRIES
      this.entries.sort((a, b) => b.lastConnected - a.lastConnected)
      if (this.entries.length > MAX_ENTRIES) {
        this.entries = this.entries.slice(0, MAX_ENTRIES)
      }
      saveToStorage(this.entries)
    },

    remove(id: string) {
      this.entries = this.entries.filter((e) => e.id !== id)
      saveToStorage(this.entries)
    },

    clear() {
      this.entries = []
      localStorage.removeItem(STORAGE_KEY)
    }
  }
})
