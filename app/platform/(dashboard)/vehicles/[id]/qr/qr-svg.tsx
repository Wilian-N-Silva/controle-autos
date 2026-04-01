import { Svg, Rect } from '@react-pdf/renderer'
import QRCode from 'qrcode'

type Props = {
  value: string
  size: number
}

export function QrSvg({ value, size }: Props) {
  const modules = QRCode.create(value, { errorCorrectionLevel: 'H' }).modules
  const cellCount = modules.size
  const cellSize = size / cellCount

  const rects: { x: number; y: number }[] = []
  for (let row = 0; row < cellCount; row++) {
    for (let col = 0; col < cellCount; col++) {
      if (modules.get(row, col)) {
        rects.push({ x: col * cellSize, y: row * cellSize })
      }
    }
  }

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {rects.map((r, i) => (
        <Rect
          key={i}
          x={r.x}
          y={r.y}
          width={cellSize}
          height={cellSize}
          fill="black"
        />
      ))}
    </Svg>
  )
}
