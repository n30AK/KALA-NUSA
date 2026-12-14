import { describe, expect, it } from 'vitest'
import { LOCAL_MODEL, selectLocalAgents } from '../../src/lib/localModel'

describe('routing multi-agen lokal', () => {
  it('memilih peran spesialis tanpa mengarang koneksi eksternal dan membatasi fan-out', () => {
    expect(selectLocalAgents('Periksa weton dan neptu untuk tanggal ini')).toContain('weton')
    expect(selectLocalAgents('Bandingkan prasasti dan kronologi sejarah')).toEqual(['chronos', 'epigrafi'])
    expect(selectLocalAgents('apa ini?')).toEqual([])
    expect(selectLocalAgents('cuaca banjir risiko gempa hujan')).toHaveLength(2)
    expect(selectLocalAgents('apa pun', 'manuskrip')).toEqual(['manuskrip'])
    expect(selectLocalAgents('Apa hubungan Lemurian dengan Sundaland?')).toEqual(['geologi', 'paleoklimat'])
  })

  it('mematok satu model paket untuk target unduhan opsional, bukan menanam weights dalam git', () => {
    expect(LOCAL_MODEL.id).toBe('Qwen2.5-1.5B-Instruct-q4f16_1-MLC')
    expect(LOCAL_MODEL.modelCard).toContain(LOCAL_MODEL.id)
    expect(LOCAL_MODEL.storageEstimate).toContain('1–3 GB')
  })
})
