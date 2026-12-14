import type { OfflineMusicTrack, ProceduralTimbre } from '../data/offlineMusicCatalog'

export interface ProceduralMusicHandle {
  stop: () => void
}

const SCALE_SEMITONES = [0, 3, 5, 7, 10]

type PartialSpec = { ratio: number; level: number; decay: number }
type TimbreSpec = { wave: OscillatorType; cutoff: number; partials: PartialSpec[]; noteLength: number }

const TIMBRES: Record<ProceduralTimbre, TimbreSpec> = {
  bell: { wave: 'sine', cutoff: 5200, noteLength: 1.35, partials: [{ ratio: 1, level: 0.74, decay: 1 }, { ratio: 2.76, level: 0.22, decay: 0.48 }, { ratio: 5.4, level: 0.08, decay: 0.24 }] },
  flute: { wave: 'sine', cutoff: 2400, noteLength: 1.55, partials: [{ ratio: 1, level: 0.88, decay: 1 }, { ratio: 2, level: 0.1, decay: 0.72 }] },
  pluck: { wave: 'triangle', cutoff: 3600, noteLength: 0.92, partials: [{ ratio: 1, level: 0.78, decay: 1 }, { ratio: 2.01, level: 0.2, decay: 0.38 }] },
  drum: { wave: 'sine', cutoff: 900, noteLength: 0.7, partials: [{ ratio: 1, level: 0.9, decay: 1 }, { ratio: 1.52, level: 0.1, decay: 0.18 }] },
  bamboo: { wave: 'triangle', cutoff: 2100, noteLength: 1.15, partials: [{ ratio: 1, level: 0.82, decay: 1 }, { ratio: 2.02, level: 0.16, decay: 0.42 }] },
  string: { wave: 'triangle', cutoff: 2700, noteLength: 1.7, partials: [{ ratio: 1, level: 0.76, decay: 1 }, { ratio: 2, level: 0.18, decay: 0.7 }, { ratio: 3, level: 0.06, decay: 0.42 }] },
  ambient: { wave: 'sine', cutoff: 2500, noteLength: 1.8, partials: [{ ratio: 1, level: 0.84, decay: 1 }, { ratio: 1.5, level: 0.14, decay: 0.92 }] },
}

/** Plays a locally synthesized, layered composition through the Web Audio API. */
export function playProceduralTrack(
  context: AudioContext,
  destination: AudioNode,
  track: OfflineMusicTrack,
  durationSeconds: number = track.durationSeconds,
): ProceduralMusicHandle {
  let stopped = false
  let timer: ReturnType<typeof setInterval> | null = null
  let eventIndex = 0
  const startedAt = context.currentTime
  // The catalog values describe phrase spacing; cap the gap so the melody stays audible as music.
  const beatsPerNote = Math.max(1, Math.ceil(track.eventEveryBeats / 4))
  const intervalSeconds = 60 / track.bpm * beatsPerNote
  const activeNodes = new Set<OscillatorNode>()
  const output = context.createGain()
  output.gain.value = 0.85
  output.connect(destination)

  const stop = () => {
    if (stopped) return
    stopped = true
    if (timer !== null) clearInterval(timer)
    timer = null
    for (const node of activeNodes) {
      try { node.stop() } catch { /* already stopped */ }
      node.disconnect()
    }
    activeNodes.clear()
    output.disconnect()
  }

  const scheduleVoice = (frequency: number, at: number, length: number, amplitude: number, spec: TimbreSpec) => {
    for (const partial of spec.partials) {
      const oscillator = context.createOscillator()
      const envelope = context.createGain()
      const filter = context.createBiquadFilter()
      oscillator.type = spec.wave
      oscillator.frequency.setValueAtTime(frequency * partial.ratio, at)
      if (track.timbre === 'flute' || track.timbre === 'string') {
        oscillator.frequency.setValueAtTime(frequency * partial.ratio * 1.004, at + Math.min(0.16, length * 0.2))
        oscillator.frequency.setTargetAtTime(frequency * partial.ratio, at + Math.min(0.34, length * 0.45), 0.22)
      } else if (track.timbre === 'drum') {
        oscillator.frequency.setValueAtTime(frequency * partial.ratio * 1.5, at)
        oscillator.frequency.exponentialRampToValueAtTime(Math.max(35, frequency * partial.ratio), at + Math.min(0.12, length * 0.35))
      }
      filter.type = 'lowpass'
      filter.frequency.value = spec.cutoff
      const peak = Math.max(0.0002, amplitude * partial.level)
      const attack = Math.min(0.035, length / 5)
      const releaseAt = at + Math.max(attack + 0.04, length * partial.decay)
      envelope.gain.setValueAtTime(0.0001, at)
      envelope.gain.exponentialRampToValueAtTime(peak, at + attack)
      envelope.gain.exponentialRampToValueAtTime(0.0001, releaseAt)
      oscillator.connect(filter).connect(envelope).connect(output)
      activeNodes.add(oscillator)
      oscillator.onended = () => {
        activeNodes.delete(oscillator)
        oscillator.disconnect()
        filter.disconnect()
        envelope.disconnect()
      }
      oscillator.start(at)
      oscillator.stop(releaseAt + 0.04)
    }
  }

  const schedule = () => {
    if (stopped) return
    const elapsed = context.currentTime - startedAt
    if (elapsed >= durationSeconds) {
      stop()
      return
    }
    const eventTime = eventIndex * intervalSeconds
    if (elapsed + 0.06 < eventTime) return
    const note = track.notes[eventIndex % track.notes.length]
    const pitch = SCALE_SEMITONES[note % SCALE_SEMITONES.length]
    const octave = eventIndex % 7 === 4 ? 2 : eventIndex % 5 === 2 ? 0.5 : 1
    const frequency = track.rootHz * octave * 2 ** (pitch / 12)
    const scheduledAt = Math.max(context.currentTime + 0.015, startedAt + eventTime)
    if (scheduledAt - startedAt >= durationSeconds) {
      stop()
      return
    }
    const spec = TIMBRES[track.timbre]
    const noteLength = Math.min(intervalSeconds * spec.noteLength, durationSeconds - (scheduledAt - startedAt))
    const peak = track.timbre === 'drum' ? 0.46 : track.timbre === 'ambient' ? 0.34 : 0.42
    scheduleVoice(frequency, scheduledAt, noteLength, peak, spec)

    // A quiet low note at the start of each phrase makes the tune audible as a composition,
    // rather than a single continuous binaural tone.
    if (eventIndex % 4 === 0 && track.timbre !== 'drum') {
      scheduleVoice(frequency / 2, scheduledAt, Math.min(noteLength * 1.3, durationSeconds - (scheduledAt - startedAt)), 0.11, TIMBRES.ambient)
    }
    eventIndex += 1
  }

  schedule()
  timer = setInterval(schedule, 100)
  return { stop }
}
