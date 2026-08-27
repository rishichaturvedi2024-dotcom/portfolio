import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard, Text } from "@react-three/drei";
import * as THREE from "three";
import pressStartFont from "@fontsource/press-start-2p/files/press-start-2p-latin-400-normal.woff";

const PRESS_START_FONT = pressStartFont;

/**
 * A label that only exists when it is legible: it fades out with distance and
 * dims when its region is not the current one. Keeps the sky from turning
 * into a wall of type.
 */
export function WorldLabel({
  position,
  children,
  color = "#c9d8ff",
  size = 0.8,
  letterSpacing = 0.14,
  near = 20,
  far = 70,
  active = false,
  maxOpacity = 0.95,
}: {
  position: [number, number, number];
  children: string;
  color?: string;
  size?: number;
  letterSpacing?: number;
  near?: number;
  far?: number;
  active?: boolean;
  maxOpacity?: number;
}) {
  const ref = useRef<THREE.Mesh & { fillOpacity: number }>(null);
  const world = useRef(new THREE.Vector3());

  useFrame((state) => {
    const el = ref.current;
    if (!el) return;
    el.getWorldPosition(world.current);
    const d = state.camera.position.distanceTo(world.current);
    const proximity =
      1 - THREE.MathUtils.clamp((d - near) / (far - near), 0, 1);
    const target = Math.min(maxOpacity, proximity * (active ? 1 : 0.55));
    el.fillOpacity = THREE.MathUtils.lerp(el.fillOpacity ?? 0, target, 0.08);
    el.visible = el.fillOpacity > 0.02;
  });

  return (
    <Billboard position={position}>
      <Text
        ref={ref as never}
        font={PRESS_START_FONT}
        fontSize={size}
        color={color}
        anchorX="center"
        anchorY="middle"
        letterSpacing={letterSpacing}
        fillOpacity={0}
        raycast={() => null}
      >
        {children}
      </Text>
    </Billboard>
  );
}
