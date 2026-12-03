import React, { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';

const VERTEX_SHADER_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_SRC = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

varying vec2 v_uv;

uniform vec2 u_resolution;
uniform float u_time;
uniform vec3 u_topColor;
uniform vec3 u_midColor;
uniform vec3 u_botColor;
uniform vec3 u_cloudLight;
uniform vec3 u_cloudShadow;
uniform float u_cloudCover;
uniform float u_sunIntensity;
uniform float u_rainIntensity;
uniform float u_starIntensity;
uniform float u_horizonMist;
uniform float u_sunBeams;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

// 4-octave rotated smooth fBm (eliminates grid/square alignment artifacts)
float fbmRot4(vec2 p) {
  float value = 0.0;
  float amp = 0.50;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    value += amp * noise2(p);
    p = rot * p * 2.03 + vec2(17.3, 31.7);
    amp *= 0.50;
  }
  return value;
}

// Smooth spherical Worley cellular domes for genuine fluffy cumulus lobes
float worleyPuff(vec2 p) {
  vec2 n = floor(p);
  vec2 f = fract(p);
  float minD = 1.6;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = hash22(n + g);
      vec2 r = g + o - f;
      minD = min(minD, dot(r, r));
    }
  }
  return 1.0 - smoothstep(0.0, 1.12, sqrt(minD));
}

// Henyey-Greenstein phase function for realistic sunlight forward scattering
float hgPhase(float cosTheta, float g) {
  float g2 = g * g;
  float denom = max(1.0 + g2 - 2.0 * g * cosTheta, 0.001);
  return (1.0 - g2) / (4.0 * 3.14159265 * pow(denom, 1.5));
}

// 3D extruded Worley-dome + rotated-fBm cumulus density
float sampleCloudDensity(vec3 pos, float h, float t, float cover, bool detailed) {
  float bot = smoothstep(0.0, mix(0.22, 0.12, cover), h);
  float top = smoothstep(1.0, mix(0.32, 0.65, cover), h);
  float vProfile = bot * top;
  if (vProfile <= 0.001) return 0.0;

  vec2 uvCloud = pos.xz * 0.24 + vec2(t * 0.045, t * 0.012);
  // Subtle height-driven shear & organic drift so towers curl slightly upward
  vec2 towerCoord = uvCloud + vec2(h * 0.14, -h * 0.06);

  float macro = fbmRot4(uvCloud * 0.85);
  float lobes = worleyPuff(towerCoord * 1.45) * 0.68 + worleyPuff(towerCoord * 3.05 + vec2(4.1, 2.7)) * 0.32;
  float columnHeight = mix(macro, lobes, 0.56);

  if (detailed) {
    float edgeWisp = fbmRot4(towerCoord * 3.6 - vec2(t * 0.03, 0.0));
    columnHeight -= (1.0 - edgeWisp) * 0.16 * smoothstep(0.20, 0.85, 1.0 - columnHeight);
  }

  // Tallest domes reach high into slab h; lower domes form broad flat bases
  float thresh = mix(0.69, 0.26, pow(max(cover, 0.001), 1.05));
  float heightErode = h * mix(0.30, 0.14, cover);
  float width = mix(0.16, 0.28, cover);
  return smoothstep(thresh + heightErode, thresh + heightErode + width, columnHeight) * vProfile;
}

float cirrusLayer(vec2 p, float t) {
  vec2 st = vec2(p.x * 0.55 + t * 0.03, p.y * 1.65 - t * 0.004);
  float wisp = fbmRot4(st + 0.50 * vec2(noise2(st * 0.7), noise2(st * 0.7 + vec2(4.2, 4.2))));
  return smoothstep(0.68, 0.92, wisp);
}

float rainLayer(vec2 uv, float scale, float speed, float t) {
  vec2 st = uv;
  st.x += st.y * 0.24;
  st.y += t * speed;
  vec2 grid = st * vec2(scale * 1.8, scale * 0.32);
  vec2 id = floor(grid);
  vec2 f = fract(grid);
  float rnd = hash21(id);
  if (rnd < 0.72) return 0.0;
  float xDist = abs(f.x - 0.5 - (rnd - 0.85) * 0.4);
  float line = smoothstep(0.06, 0.0, xDist);
  float dash = smoothstep(0.05, 0.25, f.y) * smoothstep(0.95, 0.65, f.y);
  return line * dash;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

  // Smooth atmospheric sky dome gradient
  vec3 sky = mix(u_botColor, u_midColor, smoothstep(0.0, 0.48, uv.y));
  sky = mix(sky, u_topColor, smoothstep(0.42, 0.96, uv.y));

  // 3D camera ray looking outward and upward into sky dome
  vec3 rd = normalize(vec3((uv.x - 0.5) * aspect * 1.10, uv.y * 0.68 + 0.12, 1.0));
  vec3 sunDir = normalize(vec3(0.42, 0.44, 0.78));
  float cosTheta = dot(rd, sunDir);

  vec2 sunPos = vec2(0.51 * aspect, 0.47);
  vec2 toSun = p - sunPos;
  float dSun = length(toSun);

  vec2 moonPos = vec2(0.34 * aspect, 0.36);
  float dMoon = length(p - moonPos);

  // Warm upper-right corner solar scattering + organic crepuscular rays
  float beamStrength = 0.0;
  if (u_sunIntensity > 0.01) {
    float corona = exp(-dSun * 1.8) * 0.28 + exp(-dSun * 6.5) * 0.28;
    if (u_sunBeams > 0.5) {
      float rayAngle = atan(toSun.y, toSun.x);
      float coneMask = smoothstep(-3.04, -2.72, rayAngle) * (1.0 - smoothstep(-1.92, -1.55, rayAngle));
      float rayA = noise2(vec2(rayAngle * 5.2 + u_time * 0.02, 1.7));
      float rayB = noise2(vec2(rayAngle * 10.8 - u_time * 0.015, 4.3));
      float rayPattern = smoothstep(0.36, 0.88, rayA * 0.65 + rayB * 0.35);
      float radialFade = exp(-dSun * 1.40) * smoothstep(0.01, 0.12, dSun);
      beamStrength = rayPattern * radialFade * coneMask * u_sunIntensity;
    }
    float coronaScale = u_sunBeams > 0.5 ? 1.0 : 0.40;
    sky += vec3(1.0, 0.96, 0.88) * (corona * coronaScale * u_sunIntensity + beamStrength * 0.16);
  }

  // Soft moon disc + nocturnal halo behind clouds
  if (u_starIntensity > 0.01) {
    float moonDisc = smoothstep(0.036, 0.027, dMoon) * 0.88;
    float moonHalo = exp(-dMoon * 2.6) * 0.14 + exp(-dMoon * 10.0) * 0.18;
    sky += vec3(0.86, 0.92, 1.0) * (moonDisc + moonHalo) * u_starIntensity;
  }

  // High-altitude wispy cirrus veil (subtle on clear sky, richer when partly cloudy)
  float cirrus = cirrusLayer(vec2(p.x * 0.95, p.y * 1.35 + 0.1), u_time);
  float cirrusWeight = smoothstep(0.06, 0.34, u_cloudCover) * (1.0 - smoothstep(0.55, 0.85, u_cloudCover));
  float cirrusMask = cirrus * smoothstep(0.28, 0.78, uv.y) * (0.11 * cirrusWeight);
  sky = mix(sky, mix(u_cloudLight, vec3(0.95, 0.98, 1.0), 0.4), cirrusMask);

  // Twinkling stars behind cloud layer (will be occluded by volumetric transmittance below)
  vec3 starAccum = vec3(0.0);
  if (u_starIntensity > 0.01) {
    vec2 starGrid = uv * vec2(aspect * 78.0, 78.0);
    vec2 sId = floor(starGrid);
    vec2 sF = fract(starGrid) - 0.5;
    float sRnd = hash21(sId);
    if (sRnd > 0.962) {
      float dist = length(sF);
      float twinkle = 0.55 + 0.45 * sin(u_time * 2.1 + sRnd * 90.0);
      float starMask = smoothstep(0.17, 0.02, dist) * smoothstep(0.18, 0.86, uv.y);
      starAccum = vec3(0.92, 0.96, 1.0) * starMask * twinkle * u_starIntensity;
    }
  }

  // 3D Volumetric Raymarching through compact cloud slab [CLOUD_MIN_Y .. CLOUD_MAX_Y]
  const float CLOUD_MIN_Y = 2.0;
  const float CLOUD_MAX_Y = 3.25;
  float rayY = max(rd.y, 0.06);
  float tStart = max(0.5, CLOUD_MIN_Y / rayY);
  float tEnd = min(22.0, CLOUD_MAX_Y / rayY);
  float stepLen = max(0.04, (tEnd - tStart) / 16.0);

  // Interleaved Gradient Noise jitter eliminates volumetric slicing bands
  float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));

  float transmittance = 1.0;
  vec3 cloudAccum = vec3(0.0);
  float phase = hgPhase(cosTheta, 0.66) * 0.65 + hgPhase(cosTheta, -0.22) * 0.35;
  float headingZoneMask = mix(0.68, 1.0, smoothstep(0.96, 0.36, uv.y));
  float effectiveCover = clamp(u_cloudCover * headingZoneMask, 0.05, 0.96);

  vec3 sunTint = mix(u_cloudLight, vec3(1.0, 0.97, 0.91), 0.35 * u_sunIntensity);
  vec3 shadowTint = mix(u_cloudShadow, u_topColor * 0.70, 0.16 + u_rainIntensity * 0.20);

  for (int i = 0; i < 16; i++) {
    if (transmittance < 0.03) break;
    float tRay = tStart + (float(i) + ign) * stepLen;
    vec3 pos = rd * tRay;
    float h = clamp((pos.y - CLOUD_MIN_Y) / (CLOUD_MAX_Y - CLOUD_MIN_Y), 0.0, 1.0);

    float dens = sampleCloudDensity(pos, h, u_time, effectiveCover, true);
    if (dens > 0.004) {
      // 2-step directional light march toward sun
      vec3 p1 = pos + sunDir * 0.42;
      vec3 p2 = pos + sunDir * 1.15;
      float h1 = clamp((p1.y - CLOUD_MIN_Y) / (CLOUD_MAX_Y - CLOUD_MIN_Y), 0.0, 1.0);
      float h2 = clamp((p2.y - CLOUD_MIN_Y) / (CLOUD_MAX_Y - CLOUD_MIN_Y), 0.0, 1.0);
      float tau =
        sampleCloudDensity(p1, h1, u_time, effectiveCover, false) * 0.55 +
        sampleCloudDensity(p2, h2, u_time, effectiveCover, false) * 0.45;

      float lightTrans = exp(-tau * 2.15);
      float powder = 1.0 - exp(-dens * 4.4);
      float scatter = lightTrans * (0.45 + 1.15 * phase) * mix(0.55, 1.25, powder);

      vec3 ambient = mix(shadowTint, u_cloudLight, 0.22 + 0.68 * h);
      vec3 sampleColor = ambient + sunTint * scatter * (0.42 + 0.58 * u_sunIntensity + 0.16 * u_starIntensity);

      // Aerial perspective haze blends far horizon clouds naturally into sky dome
      float aerial = 1.0 - exp(-tRay * 0.052);
      sampleColor = mix(sampleColor, sky, aerial * 0.72);

      float stepAlpha = clamp(dens * (0.28 + u_cloudCover * 0.26), 0.0, 1.0);
      cloudAccum += transmittance * sampleColor * stepAlpha;
      transmittance *= (1.0 - stepAlpha);
    }
  }

  // Stars appear naturally in gaps where transmittance remains high
  sky += starAccum * transmittance;
  sky = sky * transmittance + cloudAccum;

  // Crepuscular shafts pass naturally through thinner cloud gaps in partly-cloudy/sunny skies
  if (beamStrength > 0.001) {
    float gapGlow = beamStrength * mix(0.25, 1.0, transmittance) * 0.12;
    sky += vec3(1.0, 0.97, 0.90) * gapGlow;
  }

  // Distant rain virga curtain beneath heavy storm bases
  if (u_rainIntensity > 0.05) {
    float virga = (1.0 - transmittance) * smoothstep(0.70, 0.08, uv.y) * u_rainIntensity * 0.28;
    sky = mix(sky, mix(u_botColor, u_cloudShadow, 0.5), virga);
  }

  // Hero creamy white cloud bed dissolving seamlessly into #FBFCFE
  if (u_horizonMist > 0.01) {
    float bankPuff = worleyPuff(vec2(p.x * 1.2 + u_time * 0.02, uv.y * 2.5));
    float bankNoise = mix(fbmRot4(vec2(p.x * 1.05 + u_time * 0.025, uv.y * 2.2)), bankPuff, 0.38);
    float bankHeight = 0.31 + bankNoise * 0.19;
    float bankMask = smoothstep(bankHeight, 0.06, uv.y) * u_horizonMist;
    vec3 creamWhite = vec3(0.9843, 0.9882, 0.9961); // #FBFCFE
    sky = mix(sky, creamWhite, bankMask);
  }

  // Multi-depth diagonal rain streaks
  if (u_rainIntensity > 0.01) {
    float r1 = rainLayer(vec2(uv.x * aspect, uv.y), 44.0, 2.8, u_time);
    float r2 = rainLayer(vec2(uv.x * aspect + 0.37, uv.y), 68.0, 3.6, u_time);
    float r3 = rainLayer(vec2(uv.x * aspect + 0.71, uv.y), 92.0, 4.4, u_time);
    float rain = clamp(r1 * 0.55 + r2 * 0.40 + r3 * 0.25, 0.0, 1.0) * u_rainIntensity;
    sky = mix(sky, vec3(0.84, 0.92, 1.0), rain * 0.34);
  }

  gl_FragColor = vec4(sky, 1.0);
}
`;

function hexToRgb01(hex) {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255,
  ];
}

function getTargets(weatherType, cloudCover) {
  switch (weatherType) {
    case 'sunny':
      return { sun: 1.0, rain: 0.0, stars: 0.0, cover: cloudCover ?? 0.42 };
    case 'partly-cloudy':
      return { sun: 0.55, rain: 0.0, stars: 0.0, cover: cloudCover ?? 0.58 };
    case 'overcast':
      return { sun: 0.05, rain: 0.0, stars: 0.0, cover: cloudCover ?? 0.80 };
    case 'rain':
      return { sun: 0.0, rain: 1.0, stars: 0.0, cover: cloudCover ?? 0.86 };
    case 'clear-night':
      return { sun: 0.0, rain: 0.0, stars: 1.0, cover: cloudCover ?? 0.30 };
    case 'rainy-night':
      return { sun: 0.0, rain: 0.9, stars: 0.2, cover: cloudCover ?? 0.78 };
    default:
      return { sun: 0.5, rain: 0.0, stars: 0.0, cover: cloudCover ?? 0.55 };
  }
}

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * Kanvas langit volumetrik WebGL dengan quintic-smoothed fBm lembut
 * untuk awan berlapis krem-putih dan kabut horison hero ke #FBFCFE.
 */
function WeatherSkyCanvas({
  weatherType,
  skyStops,
  cloudLight = '#FFFFFF',
  cloudShadow = '#B7D4FA',
  cloudCover,
  horizonMist = false,
  sunBeams = true,
}) {
  const canvasRef = useRef(null);
  const targetRef = useRef({
    weatherType,
    skyStops,
    cloudLight,
    cloudShadow,
    cloudCover,
    horizonMist,
    sunBeams,
  });

  useEffect(() => {
    targetRef.current = {
      weatherType,
      skyStops,
      cloudLight,
      cloudShadow,
      cloudCover,
      horizonMist,
      sunBeams,
    };
  }, [weatherType, skyStops, cloudLight, cloudShadow, cloudCover, horizonMist, sunBeams]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let gl = null;
    try {
      gl =
        canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' }) ||
        canvas.getContext('experimental-webgl', { alpha: false, antialias: false });
    } catch {
      gl = null;
    }

    if (!gl) return undefined;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      return undefined;
    }

    const program = gl.createProgram();
    if (!program) return undefined;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return undefined;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const locs = {
      res: gl.getUniformLocation(program, 'u_resolution'),
      time: gl.getUniformLocation(program, 'u_time'),
      top: gl.getUniformLocation(program, 'u_topColor'),
      mid: gl.getUniformLocation(program, 'u_midColor'),
      bot: gl.getUniformLocation(program, 'u_botColor'),
      cLight: gl.getUniformLocation(program, 'u_cloudLight'),
      cShadow: gl.getUniformLocation(program, 'u_cloudShadow'),
      cover: gl.getUniformLocation(program, 'u_cloudCover'),
      sun: gl.getUniformLocation(program, 'u_sunIntensity'),
      rain: gl.getUniformLocation(program, 'u_rainIntensity'),
      stars: gl.getUniformLocation(program, 'u_starIntensity'),
      mist: gl.getUniformLocation(program, 'u_horizonMist'),
      beams: gl.getUniformLocation(program, 'u_sunBeams'),
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      // Soft atmospheric clouds look identical at 1x while keeping GPU frame times fast
      canvas.width = Math.max(parent.clientWidth, 320);
      canvas.height = Math.max(parent.clientHeight, 320);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    resize();
    window.addEventListener('resize', resize);

    let currTop = hexToRgb01(targetRef.current.skyStops[0]);
    let currMid = hexToRgb01(targetRef.current.skyStops[1]);
    let currBot = hexToRgb01(targetRef.current.skyStops[2]);
    let currLight = hexToRgb01(targetRef.current.cloudLight);
    let currShadow = hexToRgb01(targetRef.current.cloudShadow);
    const currScalar = { ...getTargets(targetRef.current.weatherType, targetRef.current.cloudCover) };

    let animId = 0;
    let isVisible = true;
    const startMs = performance.now();

    const lerpVec3 = (curr, target, k) => [
      curr[0] + (target[0] - curr[0]) * k,
      curr[1] + (target[1] - curr[1]) * k,
      curr[2] + (target[2] - curr[2]) * k,
    ];

    const renderFrame = (now) => {
      animId = 0;
      if (!isVisible) return;

      const t = targetRef.current;
      const ease = 0.055;

      currTop = lerpVec3(currTop, hexToRgb01(t.skyStops[0]), ease);
      currMid = lerpVec3(currMid, hexToRgb01(t.skyStops[1]), ease);
      currBot = lerpVec3(currBot, hexToRgb01(t.skyStops[2]), ease);
      currLight = lerpVec3(currLight, hexToRgb01(t.cloudLight), ease);
      currShadow = lerpVec3(currShadow, hexToRgb01(t.cloudShadow), ease);

      const targetScalar = getTargets(t.weatherType, t.cloudCover);
      currScalar.sun += (targetScalar.sun - currScalar.sun) * ease;
      currScalar.rain += (targetScalar.rain - currScalar.rain) * ease;
      currScalar.stars += (targetScalar.stars - currScalar.stars) * ease;
      currScalar.cover += (targetScalar.cover - currScalar.cover) * ease;

      const elapsedSec = (now - startMs) / 1000;

      gl.uniform2f(locs.res, canvas.width, canvas.height);
      gl.uniform1f(locs.time, elapsedSec);
      gl.uniform3fv(locs.top, currTop);
      gl.uniform3fv(locs.mid, currMid);
      gl.uniform3fv(locs.bot, currBot);
      gl.uniform3fv(locs.cLight, currLight);
      gl.uniform3fv(locs.cShadow, currShadow);
      gl.uniform1f(locs.cover, currScalar.cover);
      gl.uniform1f(locs.sun, currScalar.sun);
      gl.uniform1f(locs.rain, currScalar.rain);
      gl.uniform1f(locs.stars, currScalar.stars);
      gl.uniform1f(locs.mist, t.horizonMist ? 1.0 : 0.0);
      gl.uniform1f(locs.beams, t.sunBeams ? 1.0 : 0.0);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (isVisible) {
        animId = window.requestAnimationFrame(renderFrame);
      }
    };

    let observer = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          isVisible = Boolean(entry && entry.isIntersecting);
          if (isVisible && !animId) {
            animId = window.requestAnimationFrame(renderFrame);
          }
        },
        { threshold: 0.01 }
      );
      observer.observe(canvas);
    }

    animId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.removeEventListener('resize', resize);
      if (observer) observer.disconnect();
      if (animId) window.cancelAnimationFrame(animId);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none overflow-hidden"
      style={{
        background: `linear-gradient(180deg, ${skyStops[0]} 0%, ${skyStops[1]} 55%, ${skyStops[2]} 100%)`,
      }}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}

WeatherSkyCanvas.propTypes = {
  weatherType: PropTypes.oneOf([
    'sunny',
    'partly-cloudy',
    'overcast',
    'rain',
    'clear-night',
    'rainy-night',
  ]).isRequired,
  skyStops: PropTypes.arrayOf(PropTypes.string).isRequired,
  cloudLight: PropTypes.string,
  cloudShadow: PropTypes.string,
  cloudCover: PropTypes.number,
  horizonMist: PropTypes.bool,
  sunBeams: PropTypes.bool,
};

export default WeatherSkyCanvas;
