export type ProceduralTimbre = 'bell' | 'flute' | 'pluck' | 'drum' | 'bamboo' | 'string' | 'ambient'

export interface OfflineMusicTrack {
  id: string
  title: string
  instrumentFamily: string
  timbre: ProceduralTimbre
  description: string
  mood: string
  durationSeconds: 180
  bpm: number
  eventEveryBeats: number
  rootHz: number
  notes: number[]
  licenseStatus: 'project_distribution_review_required'
  audioSource: 'procedural_web_audio_no_third_party_recordings'
  offline: true
}

const track = (
  id: string,
  title: string,
  instrumentFamily: string,
  timbre: ProceduralTimbre,
  description: string,
  mood: string,
  bpm: number,
  eventEveryBeats: number,
  rootHz: number,
  notes: number[],
): OfflineMusicTrack => ({
  id, title, instrumentFamily, timbre, description, mood,
  durationSeconds: 180, bpm, eventEveryBeats, rootHz, notes,
  licenseStatus: 'project_distribution_review_required',
  audioSource: 'procedural_web_audio_no_third_party_recordings',
  offline: true,
})

// Every item is a locally synthesized composition sketch. These are NOT field recordings,
// exact traditional tunings, or authentic performances of the named instruments.
export const OFFLINE_MUSIC_CATALOG: OfflineMusicTrack[] = [
  track('gamelan-fajar', 'Gamelan Sintetis · Fajar', 'Gamelan-inspired metallic tones', 'bell', 'Ostinato lima nada dengan resonansi gong/bilah sintetis.', 'pagi, hening', 58, 4, 196, [0, 2, 4, 1, 3, 2, 0, 4, 1, 3]),
  track('gamelan-senja', 'Gamelan Sintetis · Senja', 'Gamelan-inspired metallic tones', 'bell', 'Pola nada lambat dengan gema buatan dan jeda panjang.', 'reflektif, senja', 52, 5, 174.6, [0, 3, 1, 4, 2, 1, 3, 0]),
  track('gong-embun', 'Gong Resonansi · Embun', 'Gong-inspired low resonances', 'bell', 'Nada rendah beresonansi panjang dengan lonceng halus.', 'tenang, luas', 46, 6, 130.8, [0, 2, 1, 3, 0, 4, 2]),
  track('suling-hening', 'Suling Sintetis · Hening', 'Suling-inspired breathy tones', 'flute', 'Nada lembut bervibrato ringan; seluruhnya osilator sintetis.', 'hening, napas', 54, 4, 220, [0, 2, 3, 1, 4, 3, 2, 0]),
  track('suling-sawah', 'Suling Sintetis · Sawah', 'Suling-inspired breathy tones', 'flute', 'Melodi pelan dengan register menengah dan sela sunyi.', 'alami, teduh', 60, 4, 196, [1, 3, 4, 2, 0, 2, 3, 1]),
  track('kecapi-riak', 'Kecapi Sintetis · Riak', 'Kecapi-inspired plucked strings', 'pluck', 'Petikan sintetis berpola berulang dengan peluruhan lembut.', 'mengalir, teduh', 64, 3, 220, [0, 3, 2, 4, 1, 2, 0, 3]),
  track('kendang-lembut', 'Kendang Sintetis · Lembut', 'Kendang-inspired soft pulses', 'drum', 'Denyut membran sintetis yang jarang, tanpa rekaman perkusi.', 'grounding, pelan', 48, 4, 146.8, [0, 2, 0, 3, 1, 0, 2, 4]),
  track('angklung-angin', 'Bambu Sintetis · Angin', 'Angklung-inspired bamboo tones', 'bamboo', 'Nada bambu dan desis lembut hasil sintesis digital.', 'ringan, lapang', 62, 4, 246.9, [0, 2, 4, 3, 1, 2, 0, 4]),
  track('sasando-laut', 'Sasando Sintetis · Laut', 'Sasando-inspired plucked strings', 'pluck', 'Petikan berlapis yang meniru karakter senar secara sintetis.', 'pesisir, luas', 56, 3, 185, [0, 1, 3, 4, 2, 3, 1, 0]),
  track('talempong-fajar', 'Talempong Sintetis · Fajar', 'Talempong-inspired bell tones', 'bell', 'Motif lonceng sintetis dalam pola bergantian.', 'jernih, pagi', 66, 4, 207.65, [0, 4, 2, 1, 3, 2, 4, 0]),
  track('kolintang-hutan', 'Kolintang Sintetis · Hutan', 'Kolintang-inspired wooden bars', 'pluck', 'Nada perkusi kayu sintetis dengan serangan bulat.', 'teduh, hutan', 58, 3, 174.6, [0, 2, 1, 4, 3, 1, 2, 0]),
  track('rebab-kabut', 'Rebab Sintetis · Kabut', 'Rebab-inspired bowed tones', 'string', 'Lapisan nada gesek sintetis dengan vibrato lambat.', 'kontemplatif, lembut', 50, 5, 164.8, [0, 2, 3, 1, 4, 2, 1, 0]),
  track('bedug-tenang', 'Bedug Sintetis · Tenang', 'Bedug-inspired low pulses', 'drum', 'Denyut rendah sintetis dengan ruang hening panjang.', 'membumi, tenang', 44, 4, 110, [0, 0, 2, 0, 3, 0, 1, 0]),
  track('bonang-bintang', 'Bonang Sintetis · Bintang', 'Bonang-inspired resonant tones', 'bell', 'Lapisan nada metalik sintetis yang jarang dan lembut.', 'malam, refleksi', 54, 3, 196, [0, 2, 4, 1, 3, 4, 2, 0]),
  track('saron-purnama', 'Saron Sintetis · Purnama', 'Saron-inspired metallic bars', 'bell', 'Pola bilah sintetis dengan nada menengah yang bening.', 'malam, hening', 60, 4, 220, [0, 1, 3, 2, 4, 2, 1, 3]),
  track('gamelan-hujan', 'Gamelan Sintetis · Hujan', 'Gamelan-inspired metallic tones', 'bell', 'Motif metalik pelan dengan tekstur noise halus buatan.', 'hujan, refleksi', 56, 4, 185, [2, 4, 1, 3, 0, 1, 4, 2]),
  track('suling-gunung', 'Suling Sintetis · Gunung', 'Suling-inspired breathy tones', 'flute', 'Melodi panjang bernada rendah-menengah dan vibrato halus.', 'luas, sejuk', 48, 5, 164.8, [0, 3, 2, 4, 1, 2, 0, 3]),
  track('kecapi-hujan', 'Kecapi Sintetis · Hujan', 'Kecapi-inspired plucked strings', 'pluck', 'Petikan jarang dengan harmoni pelan dan senyap di antaranya.', 'teduh, reflektif', 52, 3, 207.65, [0, 4, 1, 2, 3, 1, 4, 0]),
  track('ombak-ritmis', 'Riak Sintetis · Ombak', 'Soft synthesized pulses', 'ambient', 'Gelombang nada lembut bergeser perlahan.', 'mengalir, luas', 50, 4, 146.8, [0, 2, 3, 2, 1, 4, 2, 0]),
  track('nafas-bambu', 'Bambu Sintetis · Napas', 'Bamboo-flute-inspired tones', 'flute', 'Nada berembus sintetis yang panjang dan tidak padat.', 'napas, hening', 42, 4, 196, [0, 2, 1, 3, 4, 3, 1, 0]),
  track('gong-cakrawala', 'Gong Resonansi · Cakrawala', 'Gong-inspired low resonances', 'bell', 'Resonansi rendah dengan sela panjang dan lapisan atas tipis.', 'lapang, malam', 40, 6, 123.47, [0, 3, 1, 4, 2, 0, 3]),
  track('kayu-rintik', 'Kayu Sintetis · Rintik', 'Wooden percussion-inspired tones', 'bamboo', 'Ketukan kayu sintetis lembut dengan pola tidak rapat.', 'rintik, alami', 62, 5, 220, [0, 3, 2, 4, 1, 0, 2, 3]),
  track('timur-cakrawala', 'Cakrawala Timur', 'Suling and bell-inspired layers', 'ambient', 'Lapisan suling dan gong sintetis dalam satu motif.', 'fajar, luas', 54, 4, 174.6, [0, 2, 4, 3, 1, 4, 2, 0]),
  track('nusantara-pagi', 'Ruang Nusantara · Pagi', 'Soft mixed synthesized timbres', 'ambient', 'Campuran bunyi pluck dan resonansi tanpa sampel rekaman.', 'pagi, seimbang', 60, 4, 196, [0, 2, 1, 4, 3, 2, 0, 1]),
  track('nusantara-malam', 'Ruang Nusantara · Malam', 'Soft mixed synthesized timbres', 'ambient', 'Lapisan nada hening untuk refleksi malam.', 'malam, teduh', 46, 5, 164.8, [0, 3, 2, 1, 4, 2, 3, 0]),
]

export const OFFLINE_MUSIC_DURATION_SECONDS = 180
