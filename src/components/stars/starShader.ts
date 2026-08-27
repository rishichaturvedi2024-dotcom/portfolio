/**
 * Shared star surface: fbm granulation plus a fresnel limb. Used by the core
 * star and by employer stars, so every star in the universe is made of the
 * same material and differs only in palette and scale.
 */
export const starNoise = /* glsl */ `
  vec3 hash3(vec3 p){
    p = vec3(dot(p, vec3(127.1, 311.7, 74.7)),
             dot(p, vec3(269.5, 183.3, 246.1)),
             dot(p, vec3(113.5, 271.9, 124.6)));
    return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
  }
  float snoise(vec3 p){
    vec3 i = floor(p); vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(dot(hash3(i + vec3(0,0,0)), f - vec3(0,0,0)),
                       dot(hash3(i + vec3(1,0,0)), f - vec3(1,0,0)), u.x),
                   mix(dot(hash3(i + vec3(0,1,0)), f - vec3(0,1,0)),
                       dot(hash3(i + vec3(1,1,0)), f - vec3(1,1,0)), u.x), u.y),
               mix(mix(dot(hash3(i + vec3(0,0,1)), f - vec3(0,0,1)),
                       dot(hash3(i + vec3(1,0,1)), f - vec3(1,0,1)), u.x),
                   mix(dot(hash3(i + vec3(0,1,1)), f - vec3(0,1,1)),
                       dot(hash3(i + vec3(1,1,1)), f - vec3(1,1,1)), u.x), u.y), u.z);
  }
  float fbm(vec3 p){
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * snoise(p); p *= 2.02; a *= 0.5; }
    return v;
  }
`

export const starVert = /* glsl */ `
  varying vec3 vPos;
  varying vec3 vNormal;
  varying vec3 vView;
  void main(){
    vPos = position;
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`

export const starFrag = /* glsl */ `
  uniform float uTime;
  uniform float uActive;
  uniform float uExposure;
  uniform vec3 uCool;
  uniform vec3 uWarm;
  varying vec3 vPos;
  varying vec3 vNormal;
  varying vec3 vView;
  ${starNoise}
  void main(){
    vec3 p = normalize(vPos);
    float n = fbm(p * 2.6 + vec3(0.0, uTime * 0.06, uTime * 0.03));
    float granule = fbm(p * 7.0 - vec3(uTime * 0.05));
    float heat = 0.5 + 0.5 * n + granule * 0.22;
    vec3 col = mix(uCool, uWarm, clamp(heat, 0.0, 1.0));
    float fres = pow(1.0 - max(dot(normalize(vNormal), vView), 0.0), 2.2);
    col += uCool * fres * 1.1;
    // Held below clipping so granulation survives the bloom pass.
    col *= uExposure;
    col *= 1.0 + uActive * 0.35;
    gl_FragColor = vec4(col, 1.0);
  }
`

export const coronaVert = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main(){
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`

export const coronaFrag = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec3 vNormal;
  varying vec3 vView;
  void main(){
    float d = 1.0 - max(dot(normalize(vNormal), vView), 0.0);
    // Two-term falloff: a tight rim plus a wide, very soft halo.
    float rim = pow(d, 4.0) * 0.5 + pow(d, 1.6) * 0.16;
    float pulse = 0.88 + 0.12 * sin(uTime * 0.8);
    gl_FragColor = vec4(uColor, rim * uOpacity * pulse);
  }
`
