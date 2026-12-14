export const CHAT_MEMORY_KEY = 'kn-chat'
export const CHAT_MEMORY_ENABLED_KEY = 'kn-chat-memory-enabled'
export const CHAT_MEMORY_LIMIT = 100

export interface StoredChatMessage {
  role: 'user' | 'ai'
  teks: string
  [key: string]: unknown
}

export type ChatStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

/** Restore local chat only after explicit opt-in; storage remains on this browser/device. */
export function loadConversationMemory(storage: ChatStorage = localStorage): StoredChatMessage[] | null {
  try {
    if (storage.getItem(CHAT_MEMORY_ENABLED_KEY) !== 'true') return null
    const raw = storage.getItem(CHAT_MEMORY_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return null
    const valid = parsed.filter((message): message is StoredChatMessage =>
      Boolean(message)
      && typeof message === 'object'
      && ((message as StoredChatMessage).role === 'user' || (message as StoredChatMessage).role === 'ai')
      && typeof (message as StoredChatMessage).teks === 'string',
    )
    return valid.slice(-CHAT_MEMORY_LIMIT)
  } catch {
    return null
  }
}

export function persistConversationMemory(messages: StoredChatMessage[], enabled: boolean, storage: ChatStorage = localStorage) {
  try {
    if (!enabled) {
      storage.removeItem(CHAT_MEMORY_KEY)
      return
    }
    storage.setItem(CHAT_MEMORY_KEY, JSON.stringify(messages.slice(-CHAT_MEMORY_LIMIT)))
  } catch {
    // Private browsing, disabled storage, or quota exhaustion must not break the chat.
  }
}

export function clearConversationMemory(storage: ChatStorage = localStorage) {
  try { storage.removeItem(CHAT_MEMORY_KEY) } catch { /* storage may be unavailable */ }
}
