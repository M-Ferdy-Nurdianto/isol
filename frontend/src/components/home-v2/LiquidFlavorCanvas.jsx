import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import * as THREE from 'three'

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  precision highp float;

  uniform sampler2D uTex0;
  uniform sampler2D uTex1;
  uniform sampler2D uTex2;
  uniform vec2 uRes;
  uniform vec2 uTexRes0;
  uniform vec2 uTexRes1;
  uniform vec2 uTexRes2;
  uniform float uProgress;
  uniform float uCount;
  uniform float uTime;

  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 4; i++) {
      value += amplitude * noise(p);
      p *= 2.03;
      amplitude *= 0.5;
    }
    return value;
  }

  vec2 coverUv(vec2 uv, vec2 texRes) {
    float screenRatio = uRes.x / uRes.y;
    float texRatio = texRes.x / texRes.y;
    vec2 scale = screenRatio > texRatio
      ? vec2(1.0, texRatio / screenRatio)
      : vec2(screenRatio / texRatio, 1.0);
    return (uv - 0.5) * scale + 0.5;
  }

  vec3 photo(vec2 uv, float index, float amount) {
    vec4 a = texture2D(uTex0, coverUv(uv, uTexRes0));
    vec4 b = texture2D(uTex1, coverUv(uv, uTexRes1));
    vec4 c = texture2D(uTex2, coverUv(uv, uTexRes2));

    if (index < 0.5) {
      return mix(a.rgb, b.rgb, amount);
    }
    if (index < 1.5) {
      return mix(b.rgb, c.rgb, amount);
    }
    return c.rgb;
  }

  void main() {
    float pos = clamp(uProgress * uCount, 0.0, uCount - 0.001);
    float index = floor(pos);
    float local = pos - index;
    float pour = smoothstep(0.55, 0.98, local);
    float front = pour * 1.5 - 0.2;

    float n = fbm(vUv * vec2(3.2, 5.6) + vec2(uTime * 0.035, uTime * -0.02));
    float n2 = fbm(vUv * vec2(6.0, 9.0) + vec2(13.2, uTime * 0.05));

    float field = vUv.y + (n - 0.5) * 0.42 + (n2 - 0.5) * 0.1;
    float edge = smoothstep(front - 0.18, front + 0.18, field);

    float band = 1.0 - smoothstep(0.0, 0.18, abs(field - front));
    vec2 warp = vec2(n2 - 0.5, n - 0.5) * 0.045 * band;

    vec3 from = photo(vUv + warp, index, pour);
    vec3 to = photo(vUv - warp * 0.8, index, pour);

    // edge stays soft, like milk folding into coffee
    vec3 col = mix(to, from, edge);

    float boundary = 1.0 - smoothstep(0.0, 0.06, abs(field - front));
    col += boundary * 0.055 * vec3(1.0, 0.96, 0.88);

    // gentle vignette keeps the type legible
    float vig = smoothstep(1.25, 0.35, length((vUv - 0.5) * vec2(1.1, 0.95)));
    col *= mix(0.82, 1.0, vig);

    gl_FragColor = vec4(col, 1.0);
  }
`

class GLErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { failed: false }
  }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onFail?.()
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

function canUseWebGL() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    )
  } catch {
    return false
  }
}

function isWeakDevice() {
  if (typeof navigator === 'undefined') return false
  if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) return true
  if (navigator.deviceMemory && navigator.deviceMemory <= 4) return true
  return false
}

function LiquidPlane({ urls, progress, count, onReady }) {
  const textures = useLoader(THREE.TextureLoader, urls)
  const { size } = useThree()
  const materialRef = useRef(null)

  useEffect(() => {
    textures.forEach((texture) => {
      texture.colorSpace = THREE.SRGBColorSpace
      texture.minFilter = THREE.LinearFilter
      texture.magFilter = THREE.LinearFilter
      texture.generateMipmaps = false
    })
    if (materialRef.current) {
      materialRef.current.uniforms.uTexRes0.value.set(textures[0]?.image?.width || 1, textures[0]?.image?.height || 1)
      materialRef.current.uniforms.uTexRes1.value.set(textures[1]?.image?.width || 1, textures[1]?.image?.height || 1)
      materialRef.current.uniforms.uTexRes2.value.set(textures[2]?.image?.width || 1, textures[2]?.image?.height || 1)
      materialRef.current.needsUpdate = true
    }
    onReady?.()
  }, [textures, onReady])

  const material = useMemo(() => new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uTex0: { value: null },
      uTex1: { value: null },
      uTex2: { value: null },
      uRes: { value: new THREE.Vector2(1, 1) },
      uTexRes0: { value: new THREE.Vector2(1, 1) },
      uTexRes1: { value: new THREE.Vector2(1, 1) },
      uTexRes2: { value: new THREE.Vector2(1, 1) },
      uProgress: { value: 0 },
      uCount: { value: count },
      uTime: { value: 0 },
    },
  }), [count])

  useEffect(() => {
    if (!materialRef.current) return
    materialRef.current.uniforms.uTex0.value = textures[0]
    materialRef.current.uniforms.uTex1.value = textures[1]
    materialRef.current.uniforms.uTex2.value = textures[2]
  }, [textures])

  useEffect(() => {
    if (!materialRef.current) return
    materialRef.current.uniforms.uRes.value.set(size.width, size.height)
  }, [size.width, size.height])

  useEffect(() => () => material.dispose(), [material])

  useFrame((_, delta) => {
    if (!materialRef.current) return
    const value = typeof progress?.get === 'function' ? progress.get() : (progress?.current ?? 0)
    materialRef.current.uniforms.uProgress.value = value
    materialRef.current.uniforms.uTime.value += Math.min(delta, 0.05)
  })

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <primitive object={material} ref={materialRef} attach="material" />
    </mesh>
  )
}

export default function LiquidFlavorCanvas({ images = [], progress, count = 3, onFail, onReady }) {
  const [inView, setInView] = useState(false)
  const hostRef = useRef(null)
  const disabled = !canUseWebGL() || isWeakDevice()

  const urls = useMemo(() => {
    const safe = images.slice(0, 3)
    while (safe.length < 3) safe.push(safe[safe.length - 1])
    return safe
  }, [images])

  useEffect(() => {
    if (disabled) {
      onFail?.()
      return undefined
    }
    const node = hostRef.current
    if (!node) return undefined
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '240px 0px' }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [disabled, onFail])

  if (disabled) return null

  return (
    <div ref={hostRef} className="absolute inset-0" aria-hidden="true">
      <GLErrorBoundary onFail={onFail}>
        <Canvas
          dpr={[1, 1.5]}
          frameloop={inView ? 'always' : 'demand'}
          gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (event) => {
              event.preventDefault()
              onFail?.()
            })
          }}
        >
          <Suspense fallback={null}>
            <LiquidPlane urls={urls} progress={progress} count={count} onReady={onReady} />
          </Suspense>
        </Canvas>
      </GLErrorBoundary>
    </div>
  )
}
