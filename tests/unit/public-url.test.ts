import { describe, expect, it } from 'vitest'
import { publicUrl } from '../../src/lib/publicUrl'

describe('public URL base path', () => {
  it('membentuk URL root deployment tanpa slash ganda', () => {
    expect(publicUrl('/assets/gerbang.jpg', '/')).toBe('/assets/gerbang.jpg')
  })

  it('mempertahankan subpath GitHub Pages untuk aset dan dokumen', () => {
    expect(publicUrl('/assets/gerbang.jpg', '/KALA-NUSA/')).toBe('/KALA-NUSA/assets/gerbang.jpg')
    expect(publicUrl('sumber/kalender-2027.pdf', '/KALA-NUSA')).toBe('/KALA-NUSA/sumber/kalender-2027.pdf')
  })
})
