import type { OfflineMusicTrack } from '../data/offlineMusicCatalog'

export interface ProceduralMusicHandle {
  stop: () => void
}

const SCALE_SEMITONES = [0, 3, 5, 7, 10]

/** Plays a generated, synthetic 3-minute composition using only the Web Audio API. */
export function playProceduralTrack(
  context: AudioContext,
  destination: AudioNode,
  track: OfflineMusicTrack,
  durationSeconds: number = track.durationSeconds,
): ProceduralMusicHandle {
  let stopped = false
  let timer: number | undefined
  let eventIndex = 0
  const startedAt = context.currentTime
  const intervalSeconds = 60 / track.bpm * track.eventEveryBeats
  const activeNodes = new Set<OscillatorNode>()
  const output = context.createGain()
  output.gain.value = 0.7
  output.connect(destination)

  const stop = () => {
    if (stopped) return
    stopped = true
    if (timer !== undefined) window.clearInterval(timer)
    for (const node of activeNodes) {
      try { node.stop() } catch { /* already stopped */ }
    }
    activeNodes.clear()
    output.disconnect()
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
    const index = eventIndex % track.notes.length
    const pitch = SCALE_SEMITONES[track.notes[index] % SCALE_SEMITONES.length]
    const octave = index % 7 === 4 ? 2 : index % 5 === 2 ? 0.5 : 1
    const frequency = track.rootHz * octave * 2 ** (pitch / 12)
    const scheduledAt = Math.max(context.currentTime + 0.015, startedAt + eventTime)
    if (scheduledAt - startedAt >= durationSeconds) {
      stop()
      return
    }

    const oscillator = context.createOscillator()
    const envelope = context.createGain()
    const filter = context.createBiquadFilter()
    const timbre: OscillatorType = track.timbre === 'flute' || track.timbre === 'ambient' ? 'sine'
      : track.timbre === 'string' ? 'triangle'
        : track.timbre === 'drum' ? 'sine'
          : track.timbre === 'pluck' || track.timbre === 'bamboo' ? 'triangle' : 'sine'
    oscillator.type = timbre
    oscillator.frequency.setValueAtTime(frequency, scheduledAt)
    if (track.timbre === 'flute' || track.timbre === 'string') {
      oscillator.frequency.setValueAtTime(frequency * 1.004, scheduledAt + 0.18)
      oscillator.frequency.setTargetAtTime(frequency, scheduledAt + 0.42, 0.25)
    }
    filter.type = 'lowpass'
    filter.frequency.value = track.timbre === 'drum' ? 520 : track.timbre === 'bamboo' ? 1600 : 3200
    const noteLength = Math.min(intervalSeconds * (track.timbre === 'flute' || track.timbre === 'string' ? 1.8 : 0.86), durationSeconds - (scheduledAt - startedAt))
    const peak = track.timbre === 'drum' ? 0.4 : track.timbre === 'ambient' ? 0.22 : 0.4
    envelope.gain.setValueAtTime(0.0001, scheduledAt)
    envelope.gain.exponentialRampToValueAtTime(peak, scheduledAt + Math.min(0.06, noteLength / 4))
    envelope.gain.exponentialRampToValueAtTime(0.0001, scheduledAt + Math.max(0.08, noteLength))
    oscillator.connect(filter).connect(envelope).connect(output)
    activeNodes.add(oscillator)
    oscillator.onended = () => {
      activeNodes.delete(oscillator)
      oscillator.disconnect()
      filter.disconnect()
      envelope.disconnect()
    }
    oscillator.start(scheduledAt)
    oscillator.stop(scheduledAt + Math.max(0.1, noteLength + 0.04))
    eventIndex += 1
  }

  schedule()
  timer = window.setInterval(schedule, Math.min(intervalSeconds * 1000, 250))
  return { stop }
}
