export const WORDS = `observe remain leave apple banana orange garden window bottle pencil planet
rocket forest island bridge castle market doctor teacher student library computer keyboard
monitor picture journey weather summer winter animal monkey rabbit turtle dolphin
guitar music dance travel flower river mountain ocean desert village kitchen chicken
butter cheese family friend mother father sister brother health strong happy angry
simple clever bright gentle quiet silver yellow purple number letter answer question
memory future history science nature energy engine camera jacket pocket mirror candle
pillow blanket ticket airport station hospital holiday message problem`.split(/\s+/).filter((w) => w.length >= 5 && w.length <= 8)

export const randomWord = (previous) => {
  let word
  do word = WORDS[Math.floor(Math.random() * WORDS.length)]
  while (word === previous)
  return word
}
