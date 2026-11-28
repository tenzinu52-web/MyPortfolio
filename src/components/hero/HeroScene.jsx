import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Float, Lightformer, RoundedBox, Sparkles, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { site } from '../../data/site'
import { pointer } from '../../lib/pointer'

/*
 * The 3D object in the hero: the portrait set into a ceramic disc with a chrome
 * frame, an orbiting ring with a small satellite, and a few floating shapes.
 * The whole group turns gently towards the mouse.
 */

const PALETTE = {
  light: { plate: '#f7f7f9', chrome: '#d6d7dc', ink: '#111114', glass: '#ffffff', particles: '#6b6b78', shadow: '#1a1a22' },
  dark: { plate: '#1c1c22', chrome: '#9a9aa6', ink: '#e9e9ee', glass: '#c9cfff', particles: '#c8c8d4', shadow: '#000000' },
}
const SAFFRON = '#f0a31a'

/** The photo, cropped to a square and mapped onto a disc. */
function Portrait({ radius }) {
  const texture = useTexture(site.hero.portrait)
  const gl = useThree((state) => state.gl)

  useLayoutEffect(() => {
    const { width, height } = texture.image
    const [left, top, size] = site.hero.portraitCrop
    texture.colorSpace = THREE.SRGBColorSpace
    // Sample the full-resolution photo directly: mipmaps blur it at this size.
    texture.generateMipmaps = false
    texture.minFilter = THREE.LinearFilter
    texture.magFilter = THREE.LinearFilter
    texture.anisotropy = gl.capabilities.getMaxAnisotropy()
    texture.repeat.set((size * width) / width, (size * width) / height)
    texture.offset.set(left, 1 - (top * width + size * width) / height)
    texture.needsUpdate = true
  }, [texture, gl])

  // Tell the loading screen the scene has drawn its first frame.
  useEffect(() => {
    const id = requestAnimationFrame(() => window.dispatchEvent(new Event('scene-ready')))
    return () => cancelAnimationFrame(id)
  }, [])

  return (
    <mesh position={[0, 0, 0.085]}>
      <circleGeometry args={[radius, 96]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  )
}

/** A thin ring that circles the disc on a tilted orbit, carrying a small sphere. */
function Orbit({ radius, tilt, speed, color, satellite, offset = 0 }) {
  const ref = useRef(null)
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.z += delta * speed
  })
  return (
    <group rotation={tilt}>
      <mesh>
        <torusGeometry args={[radius, 0.008, 12, 160]} />
        <meshStandardMaterial color={color} metalness={0.6} roughness={0.3} transparent opacity={0.55} />
      </mesh>
      <group ref={ref} rotation={[0, 0, offset]}>
        <mesh position={[radius, 0, 0]}>
          <sphereGeometry args={[satellite.size, 32, 32]} />
          <meshPhysicalMaterial color={satellite.color} metalness={0.2} roughness={0.15} clearcoat={1} />
        </mesh>
      </group>
    </group>
  )
}

function Rig({ dark, reduce }) {
  const group = useRef(null)
  const intro = useRef(0)
  const colors = dark ? PALETTE.dark : PALETTE.light
  const radius = 1.5

  useFrame((state, delta) => {
    const g = group.current
    if (!g) return
    // Entrance: the object swings round and settles over the first ~1.6s.
    intro.current = Math.min(1, intro.current + delta / 1.6)
    const e = 1 - Math.pow(1 - intro.current, 4)
    const targetY = reduce ? 0 : pointer.x.get() * 0.38
    const targetX = reduce ? 0 : pointer.y.get() * 0.22
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetY - (1 - e) * 1.2, 0.06)
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetX, 0.06)
    g.scale.setScalar(0.7 + 0.3 * e)
    if (!reduce) g.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.06
  })

  const glass = useMemo(
    () => (
      <meshPhysicalMaterial
        color={colors.glass}
        roughness={0.05}
        metalness={0.15}
        clearcoat={1}
        iridescence={1}
        iridescenceIOR={1.35}
        iridescenceThicknessRange={[200, 600]}
        transparent
        opacity={0.88}
      />
    ),
    [colors.glass],
  )

  const floatProps = reduce ? { speed: 0, floatIntensity: 0, rotationIntensity: 0 } : {}

  return (
    <group ref={group}>
      {/* Ceramic disc behind the photo, with depth and a clear-coat sheen. */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.02]}>
        <cylinderGeometry args={[radius + 0.13, radius + 0.13, 0.18, 96]} />
        <meshPhysicalMaterial color={colors.plate} roughness={0.35} clearcoat={1} clearcoatRoughness={0.15} />
      </mesh>

      <Suspense fallback={null}>
        <Portrait radius={radius} />
      </Suspense>

      {/* Chrome frame around the photo. */}
      <mesh position={[0, 0, 0.09]}>
        <torusGeometry args={[radius + 0.035, 0.055, 32, 160]} />
        <meshStandardMaterial color={colors.chrome} metalness={1} roughness={0.14} />
      </mesh>

      <Orbit
        radius={2.08}
        tilt={[1.18, 0.18, 0]}
        speed={0.45}
        color={colors.ink}
        satellite={{ size: 0.075, color: SAFFRON }}
      />
      <Orbit
        radius={2.32}
        tilt={[1.35, -0.42, 0.4]}
        speed={-0.28}
        offset={2.4}
        color={colors.ink}
        satellite={{ size: 0.05, color: colors.ink }}
      />

      {/* Floating shapes. */}
      <Float speed={1.6} rotationIntensity={1.2} floatIntensity={1.4} {...floatProps}>
        <mesh position={[-2.3, 0.15, 0.7]}>
          <icosahedronGeometry args={[0.36, 0]} />
          {glass}
        </mesh>
      </Float>
      <Float speed={2} rotationIntensity={0.6} floatIntensity={1.6} {...floatProps}>
        <mesh position={[1.95, -0.55, 1.1]}>
          <sphereGeometry args={[0.2, 48, 48]} />
          <meshPhysicalMaterial color={SAFFRON} roughness={0.12} clearcoat={1} metalness={0.1} />
        </mesh>
      </Float>
      <Float speed={1.3} rotationIntensity={1.6} floatIntensity={1.2} {...floatProps}>
        <mesh position={[0.55, 2.05, -0.3]} rotation={[0.6, 0.4, 0]}>
          <torusGeometry args={[0.2, 0.075, 32, 64]} />
          <meshPhysicalMaterial color={colors.ink} roughness={0.2} clearcoat={1} metalness={0.3} />
        </mesh>
      </Float>
      <Float speed={1.1} rotationIntensity={1} floatIntensity={1} {...floatProps}>
        <RoundedBox args={[0.42, 0.42, 0.42]} radius={0.09} smoothness={4} position={[-0.45, -2.0, 0.5]} rotation={[0.5, 0.7, 0.2]}>
          <meshPhysicalMaterial color={colors.plate} roughness={0.3} clearcoat={1} />
        </RoundedBox>
      </Float>
    </group>
  )
}

export default function HeroScene({ dark, reduce, active = true }) {
  const lite = typeof window !== 'undefined' && window.innerWidth < 768
  const colors = dark ? PALETTE.dark : PALETTE.light

  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 2]}
      camera={{ position: [0, 0, 7.6], fov: 38 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      aria-hidden="true"
    >
      <ambientLight intensity={dark ? 0.35 : 0.6} />
      <directionalLight position={[3, 4, 5]} intensity={dark ? 1.2 : 1.6} />
      <directionalLight position={[-4, -2, 2]} intensity={0.4} color={dark ? '#7d8cff' : '#ffd9a0'} />

      <Rig dark={dark} reduce={reduce} />

      <Sparkles
        count={lite ? 30 : 60}
        scale={[7, 5.5, 3]}
        size={2.2}
        speed={reduce ? 0 : 0.25}
        opacity={dark ? 0.6 : 0.45}
        color={colors.particles}
      />

      <ContactShadows position={[0, -2.25, 0]} opacity={dark ? 0.55 : 0.28} scale={6.5} blur={3} far={3.5} color={colors.shadow} />

      {/* Studio lighting built in code, so nothing is downloaded at runtime. */}
      <Environment resolution={256} frames={1}>
        <Lightformer intensity={2.2} position={[0, 5, -2]} scale={[10, 2, 1]} rotation-x={Math.PI / 2} />
        <Lightformer intensity={1.4} position={[-5, 1, 1]} scale={[2, 6, 1]} rotation-y={Math.PI / 2} />
        <Lightformer intensity={1.4} position={[5, -1, 1]} scale={[2, 6, 1]} rotation-y={-Math.PI / 2} />
        <Lightformer form="ring" intensity={2} position={[2, 2, 4]} scale={2} color={dark ? '#8f9bff' : '#ffe2b0'} />
      </Environment>
    </Canvas>
  )
}
