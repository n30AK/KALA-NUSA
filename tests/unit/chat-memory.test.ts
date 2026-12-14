import { describe, expect, it } from 'vitest'
import { CHAT_MEMORY_ENABLED_KEY, CHAT_MEMORY_KEY, CHAT_MEMORY_LIMIT, clearConversationMemory, loadConversationMemory, persistConversationMemory } from '../../src/lib/chatMemory'

function makeStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial))
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value) },
    removeItem: (key: string) => { values.delete(key) },
  }
}

const messages = Array.from({ length: 125 }, (_, index) => ({
  role: index % 2 === 0 ? 'user' as const : 'ai' as const,
  teks: `pesan-${index}`,
}))

describe('memori percakapan lokal berkelanjutan', () => {
  it('memulihkan riwayat lintas sesi hanya sesudah pengguna mengaktifkan memori', () => {
    const storage = makeStorage({ [CHAT_MEMORY_KEY]: JSON.stringify(messages) })
    expect(loadConversationMemory(storage)).toBeNull()
    storage.setItem(CHAT_MEMORY_ENABLED_KEY, 'true')
    expect(loadConversationMemory(storage)).toHaveLength(CHAT_MEMORY_LIMIT)
    expect(loadConversationMemory(storage)?.[0]?.teks).toBe('pesan-25')
  })

  it('mempertahankan 100 pesan terbaru dan menghapus salinan saat memori dinonaktifkan', () => {
    const storage = makeStorage({ [CHAT_MEMORY_ENABLED_KEY]: 'true' })
    persistConversationMemory(messages, true, storage)
    const restored = loadConversationMemory(storage)
    expect(restored).toHaveLength(CHAT_MEMORY_LIMIT)
    expect(restored?.[CHAT_MEMORY_LIMIT - 1]?.teks).toBe('pesan-124')
    clearConversationMemory(storage)
    expect(storage.getItem(CHAT_MEMORY_KEY)).toBeNull()
  })
})
