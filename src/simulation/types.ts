export type ToggleKey = 'sun' | 'rain' | 'bees' | 'critters';

export interface TerrariumToggles {
  sun: boolean;
  rain: boolean;
  bees: boolean;
  critters: boolean;
}

export type MoodId =
  | 'thriving'
  | 'balanced'
  | 'sleepy'
  | 'soggy'
  | 'thirsty'
  | 'overgrown'
  | 'hungry';

export interface MoodInfo {
  id: MoodId;
  label: string;
  note: string;
}

export interface EcosystemSnapshot {
  mood: MoodInfo;
  moisture: number; // 0..1
  floraHealth: number; // 0..1
  happiness: number; // 0..1
  flowerCount: number;
  mushroomCount: number;
  berryCount: number;
  beeCount: number;
  critterCount: number;
}

export type FlowerKind = 'daisy' | 'tulip' | 'buttercup' | 'lavender';

export interface Flower {
  id: number;
  x: number;
  stemHeight: number;
  targetHeight: number;
  kind: FlowerKind;
  bloom: number; // 0..1
  swayOffset: number;
  hasFace: boolean;
  pollenFlash: number;
  bounce: number;
  petalColor: string;
  centerColor: string;
  wilt: number; // 0..1
}

export interface GrassBlade {
  x: number;
  baseHeight: number;
  width: number;
  lean: number;
  phase: number;
  layer: 0 | 1;
}

export interface BerryBush {
  id: number;
  x: number;
  scale: number;
  swayOffset: number;
  berries: number; // 0..4
  berryTimer: number;
  berryOffsets: Array<{ dx: number; dy: number }>;
  nibbleBounce: number;
}

export interface Mushroom {
  id: number;
  x: number;
  scale: number;
  targetScale: number;
  capColor: string;
  hasFace: boolean;
  tilt: number;
  wobble: number;
}

export interface TrailPoint {
  x: number;
  y: number;
  life: number;
}

export interface Bee {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetFlowerId: number | null;
  targetX: number;
  targetY: number;
  orbitPhase: number;
  hoverTimer: number;
  wingPhase: number;
  facing: 1 | -1;
  alpha: number;
  exiting: boolean;
  trail: TrailPoint[];
  trailTimer: number;
}

export type CritterSpecies = 'fox' | 'bunny';

export interface Critter {
  id: number;
  species: CritterSpecies;
  x: number;
  targetX: number;
  facing: 1 | -1;
  hopPhase: number;
  hopHeight: number;
  state: 'roaming' | 'seeking' | 'eating' | 'sleeping' | 'leaving';
  stateTimer: number;
  blinkTimer: number;
  blinking: boolean;
  happiness: number; // 0..1
  alpha: number;
  zzzTimer: number;
  targetBushId: number | null;
}

export interface Raindrop {
  x: number;
  y: number;
  speed: number;
  length: number;
  active: boolean;
}

export interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

export interface Firefly {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  phase: number;
  radius: number;
  speed: number;
  driftX: number;
  driftY: number;
}

export interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
}

export type ParticleKind = 'sparkle' | 'pollen' | 'heart' | 'zzz' | 'splash';

export interface Particle {
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface CloudPuff {
  ox: number;
  oy: number;
  r: number;
}

export interface Pebble {
  x: number;
  y: number;
  rx: number;
  ry: number;
  rot: number;
  color: string;
}

export interface SoilSpeck {
  x: number;
  y: number;
  r: number;
  color: string;
}

/** Read-only view of simulation state consumed by the Canvas 2D renderer. */
export interface TerrariumRenderState {
  time: number;
  sunLevel: number;
  rainLevel: number;
  moisture: number;
  puddleLevel: number;
  floraHealth: number;
  cloudX: number;
  flowers: readonly Flower[];
  grass: readonly GrassBlade[];
  bushes: readonly BerryBush[];
  mushrooms: readonly Mushroom[];
  bees: readonly Bee[];
  critters: readonly Critter[];
  raindrops: readonly Raindrop[];
  ripples: readonly Ripple[];
  fireflies: readonly Firefly[];
  particles: readonly Particle[];
  pebbles: readonly Pebble[];
  soilSpecks: readonly SoilSpeck[];
  stars: readonly Star[];
  cloudPuffs: readonly CloudPuff[];
}
