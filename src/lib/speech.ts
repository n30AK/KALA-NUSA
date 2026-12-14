// Integrasi Web Speech API (titik integrasi suara) — fallback aman jika tidak didukung.
export function speakID(text: string, enabled: boolean, preferredVoiceURI = '', rate = 0.92) {
  if (!enabled || !('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text.slice(0, 600))
  u.lang = 'id-ID'
  u.rate = Math.max(.75, Math.min(1.15, rate))
  u.pitch = .98
  const voices = window.speechSynthesis.getVoices()
  const preferred = voices.find(v => v.voiceURI === preferredVoiceURI)
  const indonesian = voices.find(v => v.lang.toLowerCase().startsWith('id'))
  if (preferred ?? indonesian) u.voice = (preferred ?? indonesian)!
  window.speechSynthesis.speak(u)
}

export function startListening(onResult: (t: string) => void, onError?: (e: string) => void): (() => void) | null {
  const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
  if (!SR) { onError?.('Pengenalan suara tidak didukung peramban ini. Gunakan ketik.'); return null }
  const rec = new SR()
  rec.lang = 'id-ID'
  rec.interimResults = false
  rec.onresult = (e: any) => onResult(e.results[0][0].transcript)
  rec.onerror = (e: any) => onError?.('Gagal mendengar: ' + e.error)
  rec.start()
  return () => { try { rec.stop() } catch {} }
}

export const speechSupported = () => 'speechSynthesis' in window
export const recognitionSupported = () => !!(window as any).SpeechRecognition || !!(window as any).webkitSpeechRecognition
