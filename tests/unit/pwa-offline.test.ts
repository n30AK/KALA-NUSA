import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const serviceWorker = readFileSync('public/sw.js', 'utf8')
const manifest = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8')) as { display: string; start_url: string; icons: { src: string }[] }

describe('app shell PWA offline', () => {
  it('menyertakan manifest installable dan menyimpan app shell yang memuat generator musik lokal', () => {
    expect(manifest.display).toBe('standalone')
    expect(manifest.start_url).toBe('/')
    expect(manifest.icons[0]?.src).toBe('/app-icon.svg')
    expect(serviceWorker).toContain("url.pathname.endsWith('.js')")
    expect(serviceWorker).toContain('/assets/nusantara-animasi-panoramic.jpg')
    expect(serviceWorker).toContain('/assets/nusantara-animasi-purnama.jpg')
    expect(existsSync('public/assets/nusantara-animasi-panoramic.jpg')).toBe(true)
    expect(existsSync('public/assets/nusantara-animasi-purnama.jpg')).toBe(true)
    expect(serviceWorker).toContain("request.mode === 'navigate'")
    expect(serviceWorker).toContain("self.clients.claim()")
    expect(serviceWorker).not.toContain('/assets/gamelan-sintetis-refleksi.wav')
    expect(serviceWorker).not.toContain('/assets/suling-sintetis-refleksi.wav')
  })
})
