import * as THREE from 'three';
import type { BallType } from '../game/types';
import type { BedrockAnimationFile } from './bedrockAnimation';
import type { BedrockGeoFile } from './bedrockModel';

const geoModules = import.meta.glob('/src/assets/cobblemon/models/*.geo.json', {
  eager: true,
  import: 'default',
}) as Record<string, BedrockGeoFile>;

const animModules = import.meta.glob('/src/assets/cobblemon/animations/*.animation.json', {
  eager: true,
  import: 'default',
}) as Record<string, BedrockAnimationFile>;

const texUrls = import.meta.glob('/src/assets/cobblemon/textures/*.png', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const ballItemUrls = import.meta.glob('/src/assets/cobblemon/balls/*_item.png', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const ballModelUrls = import.meta.glob('/src/assets/cobblemon/balls/*.png', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const textureCache = new Map<string, THREE.Texture>();
const loader = new THREE.TextureLoader();

export function getSpeciesGeo(slug: string): BedrockGeoFile | null {
  return geoModules[`/src/assets/cobblemon/models/${slug}.geo.json`] ?? null;
}

export function getSpeciesAnimations(slug: string): BedrockAnimationFile | null {
  return animModules[`/src/assets/cobblemon/animations/${slug}.animation.json`] ?? null;
}

export function getSpeciesTextureUrl(slug: string, shiny = false): string {
  if (shiny) {
    const s = texUrls[`/src/assets/cobblemon/textures/${slug}_shiny.png`];
    if (s) return s;
  }
  return texUrls[`/src/assets/cobblemon/textures/${slug}.png`] ?? '';
}

export function getSpeciesThreeTexture(slug: string, shiny = false): THREE.Texture {
  const key = `${slug}:${shiny ? 'shiny' : 'normal'}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const url = getSpeciesTextureUrl(slug, shiny);
  const tex = loader.load(url);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  textureCache.set(key, tex);
  return tex;
}

export function getBallItemIconUrl(ball: BallType): string {
  return ballItemUrls[`/src/assets/cobblemon/balls/${ball}_item.png`] ?? '';
}

export function getBallThreeTexture(ball: BallType): THREE.Texture {
  const key = `ball:${ball}`;
  const cached = textureCache.get(key);
  if (cached) return cached;
  const url = ballModelUrls[`/src/assets/cobblemon/balls/${ball}.png`] ?? '';
  const tex = loader.load(url);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  textureCache.set(key, tex);
  return tex;
}
