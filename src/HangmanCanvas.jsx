import { useEffect, useRef } from 'react'

const line = (ctx, x1, y1, x2, y2) => {
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
}

// One function per body part, in drawing order
const parts = [
  (c) => { c.beginPath(); c.arc(150, 70, 20, 0, Math.PI * 2); c.stroke() }, // head
  (c) => line(c, 150, 90, 150, 150),  // body
  (c) => line(c, 150, 105, 120, 130), // left arm
  (c) => line(c, 150, 105, 180, 130), // right arm
  (c) => line(c, 150, 150, 125, 185), // left leg
  (c) => line(c, 150, 150, 175, 185), // right leg
]

export default function HangmanCanvas({ wrong }) {
  const ref = useRef(null)

  useEffect(() => {
    const ctx = ref.current.getContext('2d')
    ctx.clearRect(0, 0, 220, 210)
    ctx.lineWidth = 4
    ctx.strokeStyle = '#2f3e4e'
    line(ctx, 50, 208, 50, 10)  // pole
    line(ctx, 48, 10, 152, 10)  // beam
    line(ctx, 150, 10, 150, 50) // rope
    parts.slice(0, wrong).forEach((draw) => draw(ctx))
  }, [wrong])

  return <canvas ref={ref} width="220" height="210" aria-label={`${wrong} of 6 wrong guesses`} />
}
