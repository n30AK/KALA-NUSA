import { describe, expect, it } from 'vitest'
import { AGENT_SPECIFICATIONS } from '../../src/data/agentRegistry'

describe('registri spesifikasi multi-agen', () => {
  it('mencakup 21 ID sesuai prompt tanpa mengaktifkan model', () => {
    const expected = [
      'orchestrator', 'weton', 'sangkala', 'primbon', 'leluhur', 'jodoh', 'usaha', 'spiritual',
      'astronomi', 'alam', 'nusantara', 'akademik', 'empiris', 'chronos', 'arkeologi',
      'epigrafi', 'manuskrip', 'geologi', 'paleoklimat', 'demografi', 'risk-intelligence',
    ]
    expect(AGENT_SPECIFICATIONS.map(agent => agent.id)).toEqual(expected)
    expect(AGENT_SPECIFICATIONS.every(agent => agent.status === 'specification_only_disabled')).toBe(true)
  })

  it('setiap spesifikasi mendefinisikan kontrak, batas, provenance sumber, versi dan rencana evaluasi', () => {
    for (const agent of AGENT_SPECIFICATIONS) {
      expect(agent.name).toBeTruthy()
      expect(agent.scope).toBeTruthy()
      expect(agent.inputs.length).toBeGreaterThan(0)
      expect(agent.outputs.length).toBeGreaterThan(0)
      expect(agent.allowedSources.length).toBeGreaterThan(0)
      expect(agent.method).toBeTruthy()
      expect(agent.limitations.length).toBeGreaterThan(0)
      expect(agent.promptVersion).toBeTruthy()
      expect(agent.modelVersion).toBe('belum dipilih')
      expect(agent.evaluationPlan.length).toBeGreaterThan(0)
    }
  })
})
