import { isTouch } from '../../lib/device'

/**
 * An invisible, larger collider mounted only on touch devices: a fingertip is
 * far bigger than a distant planet.
 */
export function TouchTarget({
  radius,
  onSelect,
  onHover,
}: {
  radius: number
  onSelect: (e: { stopPropagation: () => void }) => void
  onHover?: () => void
}) {
  if (!isTouch) return null
  return (
    <mesh
      onClick={onSelect}
      onPointerOver={(e) => {
        e.stopPropagation()
        onHover?.()
      }}
    >
      <sphereGeometry args={[radius, 12, 12]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  )
}
