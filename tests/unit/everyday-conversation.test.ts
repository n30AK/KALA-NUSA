import { describe, expect, it } from 'vitest'
import { respondToEverydayConversation } from '../../src/lib/everydayConversation'

const fixedDate = new Date('2027-08-17T07:00:00')

describe('percakapan umum AI Companion', () => {
  it('membalas selamat pagi dengan sapaan relevan, motivasi, afirmasi realistis, dan pertanyaan lanjutan', () => {
    const reply = respondToEverydayConversation('Selamat pagi!', '', fixedDate)
    expect(reply?.teks).toContain('Selamat pagi!')
    expect(reply?.teks).toContain('Afirmasi:')
    expect(reply?.teks).toContain('satu langkah kecil')
    expect(reply?.teks).toContain('prioritaskan pagi ini')
  })

  it('menggunakan konteks percakapan yang tersimpan untuk afirmasi yang lebih sesuai', () => {
    const reply = respondToEverydayConversation('Selamat pagi', 'Besok aku ada ujian matematika', fixedDate)
    expect(reply?.teks).toContain('satu soal pada satu waktu')
    expect(reply?.teks).toContain('ujian')
  })

  it('memberi jawaban pengetahuan umum dasar dalam bahasa sederhana dan menyatakan batas sumber', () => {
    const reply = respondToEverydayConversation('Kenapa langit berwarna biru?', '', fixedDate)
    expect(reply?.teks).toContain('menghamburkan cahaya')
    expect(reply?.sumber).toContain('tanpa koneksi web')
  })

  it('menanggapi perasaan dengan empati tanpa diagnosis atau klaim sebagai profesional', () => {
    const reply = respondToEverydayConversation('Aku cemas menghadapi hari ini', '', fixedDate)
    expect(reply?.teks).toContain('Aku bukan tenaga profesional')
    expect(reply?.teks).toContain('Afirmasi:')
  })

  it('membiarkan pertanyaan di luar sapaan dan kartu pengetahuan diteruskan ke model/perute lain', () => {
    expect(respondToEverydayConversation('Jelaskan teori relativitas umum secara rinci', '', fixedDate)).toBeNull()
  })
})
