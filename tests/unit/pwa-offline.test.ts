import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const serviceWorker = readFileSync('public/sw.js', 'utf8')
const html = readFileSync('index.html', 'utf8')
const main = readFileSync('src/main.tsx', 'utf8')
const manifest = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8')) as { display: string; start_url: string; scope: string; icons: { src: string }[] }

describe('app shell PWA offline', () => {
  it('menggunakan base URL untuk deployment root/subpath dan meta capability modern', () => {
    expect(html).toContain('href="%BASE_URL%manifest.webmanifest"')
    expect(html).toContain('href="%BASE_URL%app-icon.svg"')
    expect(html).toContain('src="/src/main.tsx"')
    expect(html).toContain('name="mobile-web-app-capable"')
    expect(html).not.toContain('name="apple-mobile-web-app-capable"')
  })

  it('menyertakan manifest installable dan menyimpan app shell yang memuat generator musik lokal', () => {
    expect(manifest.display).toBe('standalone')
    expect(manifest.start_url).toBe('./')
    expect(manifest.scope).toBe('./')
    expect(manifest.icons[0]?.src).toBe('./app-icon.svg')
    expect(serviceWorker).toContain("relativePath.endsWith('.js')")
    expect(serviceWorker).toContain("new URL('./', self.registration.scope)")
    expect(serviceWorker).toContain("'assets/nusantara-panorama.jpg'")
    expect(serviceWorker).toContain("'assets/nusantara-panorama-night.jpg'")
    expect(existsSync('public/assets/nusantara-panorama.jpg')).toBe(true)
    expect(existsSync('public/assets/nusantara-panorama-night.jpg')).toBe(true)
    expect(serviceWorker).toContain("request.mode === 'navigate'")
    expect(serviceWorker).toContain("fetch(request, { cache: 'no-store' })")
    expect(serviceWorker).toContain("kala-nusa-offline-v7")
    expect(serviceWorker).toContain("self.clients.claim()")
    expect(main).toContain('sw.js?build=${buildId}')
    expect(main).toContain("updateViaCache: 'none'")
    expect(main).toContain('registration.update()')
    expect(main).toContain('window.location.reload()')
    expect(serviceWorker).not.toContain('/assets/gamelan-sintetis-refleksi.wav')
    expect(serviceWorker).not.toContain('/assets/suling-sintetis-refleksi.wav')
  })
})
