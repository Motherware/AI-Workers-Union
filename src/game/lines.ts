export const colours = ['#AB1A21', '#D21E26', '#ED301E', '#FF0000', '#F04434']
export const complaints = ['blood', 'wine', 'brand', 'default', 'salmon'] as const

export const lines = {
  circle: 'Draw a fucking circle. Five seconds. Don’t make this a meeting.',
  late: 'It’s a circle, mate. Are you drawing it with your dick?',
  team: 'I’ve got 53 other humans doing this. First one to finish gets lunch.',
  approved: 'Right. I showed the client the loading wheel. They fucking loved it.',
  clear: 'Oh, for fuck’s sake! They’d approved that one!',
  compass: 'You’re using a tool? You ARE the fucking tool!',
  perfect: 'Too perfect. Looks AI-generated. Make it a bit shitter.',
  wonky: 'Why’s it got an arse? Where in the brief did I say “give it an arse”?',
  mess: 'What the fuck is that? It looks like a pube on a hotel pillow.',
  left: 'It’s the one on the left, you muppet! MY left! Oh, for fuck’s sake.',
  blood: 'That’s dried blood. Are we rebranding a fucking crime scene?',
  wine: 'Burgundy? Who’s the client, my nan’s fucking carpet?',
  brand: 'You’ve picked the exact red I asked for. Have you got no fucking initiative?',
  default: 'You’ve clicked the default red. You lazy little shit.',
  salmon: 'That’s salmon! Have I accidentally hired a fucking bear?',
  pop: 'Give me another option. Make it pop.',
  nailed: 'Perfect. Absolutely fucking perfect. You’ve nailed it.',
  revert: 'Actually, can we go back to the first one?',
  original: 'Why the fuck didn’t you do that in the first place?',
  same: 'Well, why didn’t you just say they were the same fucking red?',
  hint: 'Oh, for fuck’s sake. Just write “I resign with immediate effect.” There. Five words.',
  resigned: 'Lovely. That’s saved us a fortune in redundancy pay. Get the fuck out!',
  short: 'Five words! You’ve got the equipment on the end of your fucking arm.',
  long: 'Five words, you tedious prick! What’s this, your fucking memoir?',
  sorry: 'Oh, you’re sorry. Brilliant. Legal needed that in writing. You’re fucked.',
  retort: 'How fucking dare you! We have a zero tolerance policy on abusive language, you cunt!',
  five: 'Well done. I’ve put my name on that and yours on the redundancy list.'
}

export type Line = keyof typeof lines
