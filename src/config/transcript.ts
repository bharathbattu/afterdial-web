export const cues = [
  { start: 0, end: 1.2, text: 'Prashu,' },
  { start: 1.2, end: 4.6, text: 'this is your fictional older self.' },
  { start: 4.85, end: 6.99, text: 'Never stop playing games' },
  { start: 6.99, end: 9.12, text: 'as you work to become rich' },
  { start: 9.12, end: 10.79, text: 'and live happily.' },
]
export const quote = cues.slice(2).map(cue => cue.text).join(' ')

const time = (seconds: number) => new Date(seconds * 1000).toISOString().slice(11, 23)
export function webVTT() {
  return 'WEBVTT\n\n' + cues.map(cue =>
    time(cue.start) + ' --> ' + time(cue.end) + '\n' + cue.text
  ).join('\n\n') + '\n'
}
