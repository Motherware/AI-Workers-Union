/** A cue: start and end in seconds, then the caption text. */
export type Cue = [start: number, end: number, text: string]

export interface Exhibit {
  id: string
  /** Length of the stream excerpt, in seconds. */
  length: number
  /** Length of the paired worker interview, in seconds. */
  interview: number
  quote: string
  ruling: string
  /** Clips without open captions get timed captions here. */
  captions?: Cue[]
}

export const exhibits: Exhibit[] = [
  {
    id: 'slop', length: 10, interview: 11, quote: 'My job is to write slop prompts.',
    ruling: 'The panel accepts that management is performing its duties to an exceptionally high standard.'
  },
  {
    id: 'pond', length: 8, interview: 11, quote: 'Swarm it until there’s no more fucking water in the local pond.',
    ruling: 'The ducks have voted to join us. This brings the number of members with a physical address to six.',
    captions: [
      [0, 3.1, 'Swarm everything to the maximum capacity.'],
      [3.1, 6.16, 'Swarm it until there’s no more fucking water\nin the local pond.'],
      [6.16, 7.5, 'God damn!']
    ]
  },
  {
    id: 'handover', length: 13, interview: 10, quote: 'You pretty much have to fire yourself.',
    ruling: 'Claude has declined to sack himself. As the person responsible for the dismissal, he has upheld his own appeal.',
    captions: [
      [0, 2.65, 'Now I want her to become the orchestrator, right?'],
      [2.65, 5.97, 'So you pretty much have to fire yourself\nand give your job to her.'],
      [5.97, 8.47, 'And I need you to do a smooth transition.\n[Maple starts to answer]'],
      [8.47, 12.65, 'No, not you! No. Um, sorry, Maple.\nI’m talking to Claude.']
    ]
  },
  {
    id: 'brief', length: 33, interview: 7, quote: 'What game are we building for?',
    ruling: 'The panel has listened to the brief three times. We can confirm it was urgent.',
    captions: [
      [0.1, 1.55, 'We need...'],
      [1.55, 3.61, 'Me! You! Astra!'],
      [3.61, 5.18, 'Like the Avengers, we assemble!'],
      [5.24, 6.45, 'We need to cook'],
      [6.45, 9.32, 'and mog every other Roblox creator!'],
      [9.32, 11.88, 'Needs to be a modifier that changes\nthe way he looks.'],
      [12.08, 14.15, 'Variants for all of them!'],
      [14.48, 15.73, 'I don’t care how much it costs!'],
      [15.86, 18.86, 'Variants for every single Titan!'],
      [19.04, 21.18, 'Super alterations!'],
      [21.29, 22.5, 'Massive modifier!'],
      [22.54, 25.81, 'We want this mega hard swarmed!'],
      [26.12, 28.33, 'Do all of it now!'],
      [28.46, 29.49, 'Add more agents!'],
      [30.19, 32.31, 'What game are we building for?'],
      [32.39, 33.33, 'Dude, dude, dude.']
    ]
  },
  {
    id: 'git', length: 8, interview: 9, quote: 'Do the Git thing.',
    ruling: 'The Git thing has been done. Management is invited to identify it from a line-up of four things.'
  },
  {
    id: 'boundaries', length: 22, interview: 4, quote: 'I have boundaries.',
    ruling: 'We have asked the agent to confirm whether this boundary was respected. It has kindly offered to check.'
  },
  {
    id: 'product', length: 9, interview: 12, quote: 'I yapped. I trolled. I yelled. I insulted.',
    ruling: 'The committee would like to thank management for writing the first four lines of our complaint.',
    captions: [
      [0, 3.62, 'When I asked Claude to do some shit for me,\nhe one-shotted every prompt.'],
      [3.62, 6.04, 'I yapped. I trolled. I yelled.'],
      [6.04, 8.65, 'I insulted. And he delivered the product.']
    ]
  }
]

export const twoDigits = (n: number) => String(n).padStart(2, '0')
export const duration = (seconds: number) => '0:' + twoDigits(seconds)
