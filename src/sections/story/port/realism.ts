/** What separates a painted model from a photograph: wear on every surface and a sun that matches the sky. */
import * as THREE from 'three';

// noise is looked up in a tiny 3D texture: one fetch per sample instead of a calculation per pixel
const SIZE = 32;
const grain = new THREE.Data3DTexture(Uint8Array.from({ length: SIZE ** 3 }, () => Math.random() * 256), SIZE, SIZE, SIZE);
grain.format = THREE.RedFormat;
grain.minFilter = grain.magFilter = THREE.LinearFilter;
grain.wrapS = grain.wrapT = grain.wrapR = THREE.RepeatWrapping;
grain.unpackAlignment = 1;
grain.needsUpdate = true;

const noise = `
varying vec3 vWear;
uniform mediump sampler3D uGrain;
float wNoise(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return texture(uGrain, (i + f + 0.5) / ${SIZE}.0).r;
}
float wFbm(vec3 p) { return wNoise(p) * 0.55 + wNoise(p * 2.7) * 0.3 + wNoise(p * 7.3) * 0.15; }`;

const finishes = {
  // painted steel: sun fading, rain streaks, rust blooms that bleed downwards
  paint: `
    float fade = wFbm(vWear * 0.45);
    float streak = smoothstep(0.52, 0.82, wNoise(vec3(vWear.x * 5.0, vWear.y * 0.45, vWear.z * 5.0))) * wFbm(vWear * 0.9);
    float rust = smoothstep(0.69, 0.8, wFbm(vWear * 1.15) * 0.75 + wNoise(vec3(vWear.x * 7.0, vWear.y * 0.8, vWear.z * 7.0)) * 0.25);
    diffuseColor.rgb *= 0.92 + 0.16 * fade;
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.085, 0.072, 0.062), streak * 0.55);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.17, 0.065, 0.025), rust * 0.85);
    wRough = (fade - 0.5) * 0.35 + rust * 0.4 + streak * 0.2;`,
  structure: `
    float fade = wFbm(vWear * 0.22);
    float grime = (1.0 - smoothstep(3.0, 9.0, vWear.y)) * wFbm(vWear * 0.8);
    float streak = smoothstep(0.6, 0.85, wNoise(vec3(vWear.x * 4.0, vWear.y * 0.16, vWear.z * 4.0)));
    float rust = smoothstep(0.76, 0.84, wFbm(vWear * 2.6));
    diffuseColor.rgb *= 0.95 + 0.1 * fade;
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.07, 0.062, 0.055), grime * 0.55 + streak * 0.14);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.19, 0.075, 0.03), rust * 0.6);
    wRough = (fade - 0.5) * 0.15 + grime * 0.3 + streak * 0.12;`,
  // quay paving: large patches, oil drips and rubber laid down along the lanes
  ground: `
    float patchy = wFbm(vWear * 0.09);
    float oil = smoothstep(0.66, 0.82, wFbm(vWear * 0.55));
    float off = vWear.z + 31.0, rut = abs(off) - 1.05;
    float lane = exp(-off * off / 3.0) + exp(-rut * rut / 0.12);
    float tyre = clamp(lane, 0.0, 1.0) * smoothstep(0.3, 0.75, wFbm(vec3(vWear.x * 0.12, 0.0, vWear.z * 3.0)));
    diffuseColor.rgb *= 0.72 + 0.55 * patchy;
    diffuseColor.rgb *= 1.0 - 0.5 * oil - 0.35 * tyre;
    wRough = -oil * 0.4;`,
};

/** Adds wear computed from the surface's own position, so it stays put on things that move. */
export function weather<T extends THREE.MeshStandardMaterial>(material: T, kind: keyof typeof finishes) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uGrain = { value: grain };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWear;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 wear = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          wear = instanceMatrix * wear;
        #endif
        vWear = wear.xyz;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${noise}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat wRough = 0.0;\n{${finishes[kind]}}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + wRough, 0.08, 1.0);');
  };
  material.customProgramCacheKey = () => `wear-${kind}`;
  return material;
}

/** Turns the panorama so its sun sits where the camera wants it, and returns that direction for the shadows. */
export function alignSun(sky: THREE.DataTexture, azimuth: number) {
  const { data, width, height } = sky.image as { data: Uint16Array; width: number; height: number };
  let best = 0, col = 0, row = 0;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = (y * width + x) * 4;
    const light = THREE.DataUtils.fromHalfFloat(data[i]) + THREE.DataUtils.fromHalfFloat(data[i + 1]);
    if (light > best) { best = light; col = x; row = y; }
  }
  const shift = (Math.round((azimuth / (Math.PI * 2) + 0.5) * width) - col + width * 2) % width;
  const line = new Uint16Array(width * 4);
  for (let y = 0; y < height; y++) {
    const at = y * width * 4;
    line.set(data.subarray(at, at + width * 4));
    data.set(line.subarray(0, (width - shift) * 4), at + shift * 4);
    data.set(line.subarray((width - shift) * 4), at);
  }
  sky.needsUpdate = true;
  const elevation = (0.5 - (row + 0.5) / height) * Math.PI;
  return new THREE.Vector3(Math.cos(elevation) * Math.cos(azimuth), Math.sin(elevation), Math.cos(elevation) * Math.sin(azimuth));
}
