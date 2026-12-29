import {
  clamp,
  FLOWER_STYLES,
  getMossY,
  lerp,
  MUSHROOM_CAPS,
  PEBBLE_PALETTE,
} from './constants';
import { renderTerrarium } from './renderer';
import { SoundEngine } from './sound';
import {
  Bee,
  BerryBush,
  CloudPuff,
  Critter,
  EcosystemSnapshot,
  Firefly,
  Flower,
  FlowerKind,
  GrassBlade,
  MoodInfo,
  Mushroom,
  Particle,
  Pebble,
  Raindrop,
  Ripple,
  SoilSpeck,
  Star,
  TerrariumToggles,
} from './types';

/**
 * Decoupled 60fps ecosystem simulation engine for Pocket Terrarium.
 * Updates flora, fauna, weather, mood, and particles independently of React renders.
 */
export class TerrariumEngine {
  public toggles: TerrariumToggles;
  private sound: SoundEngine;
  private nextId = 1;
  private time = 0;

  // Smooth continuous environmental state
  private sunLevel = 1;
  private rainLevel = 0;
  private moisture = 0.56;
  private puddleLevel = 0;
  private floraHealth = 0.85;
  private happiness = 0.88;
  private corkWobble = 0;

  // Spawn & effect timers
  private flowerGrowTimer = 2.6;
  private flowerWiltTimer = 4.5;
  private mushroomTimer = 1.8;
  private beeSpawnTimer = 0.4;
  private sparkleTimer = 0.9;
  private cloudX = 260;

  // Dynamic & static scene entities
  private flowers: Flower[] = [];
  private grass: GrassBlade[] = [];
  private bushes: BerryBush[] = [];
  private mushrooms: Mushroom[] = [];
  private bees: Bee[] = [];
  private critters: Critter[] = [];
  private raindrops: Raindrop[] = [];
  private ripples: Ripple[] = [];
  private fireflies: Firefly[] = [];
  private particles: Particle[] = [];
  private pebbles: Pebble[] = [];
  private soilSpecks: SoilSpeck[] = [];
  private stars: Star[] = [];
  private cloudPuffs: CloudPuff[] = [];

  private currentMood: MoodInfo = {
    id: 'thriving',
    label: 'Thriving',
    note: 'Warm sun, gentle moss, and happy blooms',
  };

  constructor(initialToggles: TerrariumToggles, sound: SoundEngine) {
    this.toggles = { ...initialToggles };
    this.sound = sound;
    this.buildStaticProps();
    this.reset(initialToggles, false);
  }

  private buildStaticProps(): void {
    this.pebbles = [];
    for (let i = 0; i < 24; i++) {
      const px = 116 + i * 12.2 + Math.sin(i * 4.3) * 4;
      const t = (px - 260) / 170;
      const baseCurve = 472 - t * t * 34;
      this.pebbles.push({
        x: px,
        y: baseCurve - (i % 2 === 0 ? 6 : 13) + Math.cos(i * 2.1) * 3,
        rx: 9 + (i % 3) * 3.5,
        ry: 5.5 + ((i + 1) % 2) * 2.5,
        rot: Math.sin(i * 1.9) * 0.28,
        color: PEBBLE_PALETTE[i % PEBBLE_PALETTE.length],
      });
    }

    this.soilSpecks = [];
    for (let i = 0; i < 34; i++) {
      const sx = 94 + ((i * 71) % 332);
      const top = getMossY(sx) + 26;
      const sy = top + 6 + ((i * 37) % 34);
      this.soilSpecks.push({
        x: sx,
        y: sy,
        r: 1.4 + (i % 3) * 0.9,
        color: i % 2 === 0 ? 'rgba(255, 232, 204, 0.22)' : 'rgba(56, 36, 26, 0.24)',
      });
    }

    this.stars = [];
    for (let i = 0; i < 18; i++) {
      this.stars.push({
        x: 112 + ((i * 89) % 296),
        y: 152 + ((i * 53) % 146),
        r: 1 + (i % 3) * 0.65,
        phase: i * 1.37,
      });
    }

    this.cloudPuffs = [
      { ox: -46, oy: 6, r: 24 },
      { ox: -20, oy: -12, r: 28 },
      { ox: 12, oy: -14, r: 30 },
      { ox: 42, oy: 2, r: 24 },
      { ox: -8, oy: 8, r: 25 },
      { ox: 20, oy: 9, r: 24 },
    ];

    this.raindrops = [];
    for (let i = 0; i < 38; i++) {
      this.raindrops.push({
        x: 200 + Math.random() * 120,
        y: 190 + Math.random() * 180,
        speed: 220 + Math.random() * 90,
        length: 9 + Math.random() * 6,
        active: false,
      });
    }

    this.fireflies = [];
    for (let i = 0; i < 11; i++) {
      const fx = 112 + Math.random() * 296;
      const fy = 190 + Math.random() * 165;
      this.fireflies.push({
        x: fx,
        y: fy,
        baseX: fx,
        baseY: fy,
        phase: Math.random() * Math.PI * 2,
        radius: 2.2 + Math.random() * 2.2,
        speed: 0.7 + Math.random() * 0.8,
        driftX: 14 + Math.random() * 22,
        driftY: 10 + Math.random() * 16,
      });
    }
  }

  public reset(toggles: TerrariumToggles, playSound = true): void {
    this.toggles = { ...toggles };
    this.sunLevel = toggles.sun ? 1 : 0;
    this.rainLevel = toggles.rain ? 1 : 0;
    this.moisture = 0.56;
    this.puddleLevel = 0;
    this.floraHealth = 0.86;
    this.happiness = 0.88;
    this.corkWobble = playSound ? 1 : 0;
    this.flowerGrowTimer = 2.4;
    this.flowerWiltTimer = 4.5;
    this.mushroomTimer = 1.6;
    this.particles = [];
    this.ripples = [];
    this.raindrops.forEach((r) => {
      r.active = false;
    });

    this.grass = [];
    for (let i = 0; i < 34; i++) {
      this.grass.push({
        x: 92 + i * 10.1 + (Math.random() - 0.5) * 4,
        baseHeight: 16 + Math.random() * 19,
        width: 2.8 + Math.random() * 1.4,
        lean: (Math.random() - 0.5) * 10,
        phase: Math.random() * Math.PI * 2,
        layer: i % 2 === 0 ? 0 : 1,
      });
    }

    this.bushes = [
      this.makeBush(144, 0.96, 3),
      this.makeBush(296, 0.86, 2),
      this.makeBush(378, 0.92, 3),
    ];

    const starterPositions = [118, 174, 212, 246, 336, 404];
    const starterKinds: FlowerKind[] = ['daisy', 'tulip', 'buttercup', 'lavender', 'daisy', 'tulip'];
    this.flowers = starterPositions.map((x, idx) => this.makeFlower(x, starterKinds[idx], true));

    this.mushrooms = [this.makeMushroom(192, 0.82)];

    this.bees = [];
    if (this.toggles.bees) {
      this.spawnBee(210, 250);
      this.spawnBee(310, 232);
    }

    this.critters = [];
    if (this.toggles.critters) {
      this.critters.push(this.makeCritter('fox', 186));
      this.critters.push(this.makeCritter('bunny', 330));
    }

    if (playSound) {
      this.sound.playResetChime();
      this.burstSparkles(260, 260, 10);
    }
    this.evaluateMood();
  }

  private makeBush(x: number, scale: number, berries: number): BerryBush {
    return {
      id: this.nextId++,
      x,
      scale,
      swayOffset: Math.random() * Math.PI * 2,
      berries,
      berryTimer: 3 + Math.random() * 2,
      berryOffsets: [
        { dx: -11, dy: -16 },
        { dx: 0, dy: -22 },
        { dx: 12, dy: -14 },
        { dx: -2, dy: -9 },
      ],
      nibbleBounce: 0,
    };
  }

  private makeFlower(x: number, kind?: FlowerKind, alreadyBloomed = false): Flower {
    const kinds: FlowerKind[] = ['daisy', 'tulip', 'buttercup', 'lavender'];
    const chosen = kind ?? kinds[Math.floor(Math.random() * kinds.length)];
    const style = FLOWER_STYLES[chosen];
    const targetHeight = chosen === 'lavender' ? 42 + Math.random() * 14 : 30 + Math.random() * 18;
    return {
      id: this.nextId++,
      x: clamp(x, 102, 418),
      stemHeight: alreadyBloomed ? targetHeight : 6,
      targetHeight,
      kind: chosen,
      bloom: alreadyBloomed ? 1 : 0.05,
      swayOffset: Math.random() * Math.PI * 2,
      hasFace: chosen !== 'lavender' && Math.random() < 0.45,
      pollenFlash: 0,
      bounce: alreadyBloomed ? 0 : 1,
      petalColor: style.petals[Math.floor(Math.random() * style.petals.length)],
      centerColor: style.center,
      wilt: 0,
    };
  }

  private makeMushroom(x: number, targetScale = 0.85): Mushroom {
    return {
      id: this.nextId++,
      x: clamp(x, 104, 416),
      scale: 0.08,
      targetScale,
      capColor: MUSHROOM_CAPS[Math.floor(Math.random() * MUSHROOM_CAPS.length)],
      hasFace: Math.random() < 0.55,
      tilt: (Math.random() - 0.5) * 0.24,
      wobble: 0.6,
    };
  }

  private spawnBee(x: number, y: number): void {
    this.bees.push({
      id: this.nextId++,
      x,
      y,
      vx: (Math.random() - 0.5) * 30,
      vy: (Math.random() - 0.5) * 20,
      targetFlowerId: null,
      targetX: 160 + Math.random() * 200,
      targetY: 220 + Math.random() * 100,
      orbitPhase: Math.random() * Math.PI * 2,
      hoverTimer: 0.5 + Math.random() * 1.2,
      wingPhase: Math.random() * Math.PI * 2,
      facing: 1,
      alpha: 0.05,
      exiting: false,
      trail: [],
      trailTimer: 0,
    });
  }

  private makeCritter(species: 'fox' | 'bunny', x: number): Critter {
    return {
      id: this.nextId++,
      species,
      x,
      targetX: x + (Math.random() > 0.5 ? 55 : -55),
      facing: species === 'fox' ? 1 : -1,
      hopPhase: Math.random() * Math.PI * 2,
      hopHeight: 0,
      state: 'roaming',
      stateTimer: 2 + Math.random() * 2,
      blinkTimer: 2 + Math.random() * 3,
      blinking: false,
      happiness: 0.88,
      alpha: 0.05,
      zzzTimer: 0,
      targetBushId: null,
    };
  }

  public setToggles(next: TerrariumToggles): void {
    const prev = this.toggles;
    this.toggles = { ...next };

    if (next.bees && !prev.bees) {
      this.bees.forEach((b) => {
        b.exiting = false;
      });
      if (this.bees.length === 0) {
        this.spawnBee(190, 210);
        this.spawnBee(330, 224);
      }
    } else if (!next.bees && prev.bees) {
      this.bees.forEach((b) => {
        b.exiting = true;
      });
    }

    if (next.critters && !prev.critters) {
      this.critters.forEach((c) => {
        if (c.state === 'leaving') {
          c.state = 'roaming';
          c.stateTimer = 1.6;
        }
      });
      if (!this.critters.some((c) => c.species === 'fox')) {
        this.critters.push(this.makeCritter('fox', 172));
      }
      if (!this.critters.some((c) => c.species === 'bunny')) {
        this.critters.push(this.makeCritter('bunny', 342));
      }
    } else if (!next.critters && prev.critters) {
      this.critters.forEach((c) => {
        c.state = 'leaving';
      });
    }

    this.evaluateMood();
  }

  public handleTap(x: number, y: number): void {
    if (y >= 26 && y <= 98 && x >= 176 && x <= 344) {
      this.corkWobble = 1;
      this.sound.playTogglePop(true);
      this.burstSparkles(260, 102, 5);
      return;
    }

    for (const c of this.critters) {
      if (c.alpha < 0.35 || c.state === 'leaving') continue;
      const cy = getMossY(c.x) - 18 - c.hopHeight;
      if (Math.hypot(x - c.x, y - cy) < 34) {
        c.hopHeight = 20;
        c.happiness = clamp(c.happiness + 0.16, 0, 1);
        c.state = this.sunLevel < 0.3 ? 'sleeping' : 'roaming';
        this.sound.playCritterChirp();
        this.spawnParticle('heart', c.x, cy - 22, (Math.random() - 0.5) * 14, -34, 8, 1.1, '#E98276');
        return;
      }
    }

    for (const f of this.flowers) {
      const fy = getMossY(f.x) - f.stemHeight;
      if (Math.hypot(x - f.x, y - fy) < 26) {
        f.bounce = 1;
        f.pollenFlash = 1;
        this.sound.playBloomChime();
        for (let i = 0; i < 4; i++) {
          this.spawnParticle(
            'pollen',
            f.x + (Math.random() - 0.5) * 8,
            fy,
            (Math.random() - 0.5) * 32,
            -18 - Math.random() * 20,
            2.6,
            0.75,
            '#F9D667'
          );
        }
        return;
      }
    }

    if (x > 84 && x < 436 && y > 110 && y < 440) {
      this.sound.playSparkle();
      this.burstSparkles(x, y, 6);
    }
  }

  private burstSparkles(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 18 + Math.random() * 28;
      this.spawnParticle(
        'sparkle',
        x,
        y,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed - 12,
        4.5 + Math.random() * 2.5,
        0.85 + Math.random() * 0.35,
        this.sunLevel > 0.45 ? '#FBE38C' : '#FFF6B8'
      );
    }
  }

  private spawnParticle(
    kind: Particle['kind'],
    x: number,
    y: number,
    vx: number,
    vy: number,
    size: number,
    maxLife: number,
    color: string
  ): void {
    if (this.particles.length > 90) {
      this.particles.shift();
    }
    this.particles.push({ kind, x, y, vx, vy, size, life: maxLife, maxLife, color });
  }

  public update(rawDt: number): void {
    const dt = Math.min(rawDt, 0.05);
    this.time += dt;
    this.corkWobble = Math.max(0, this.corkWobble - dt * 2.2);

    this.sunLevel = lerp(this.sunLevel, this.toggles.sun ? 1 : 0, dt * 1.9);
    this.rainLevel = lerp(this.rainLevel, this.toggles.rain ? 1 : 0, dt * 2.2);
    this.sound.updateRainLevel(this.rainLevel);

    this.cloudX = 260 + Math.sin(this.time * 0.55) * 28;

    const rainIn = this.toggles.rain ? 0.068 : 0;
    const sunEvap = this.toggles.sun ? 0.044 : 0.008;
    const puddleEvap = this.puddleLevel > 0 && this.toggles.sun ? 0.032 : 0;
    this.moisture = clamp(this.moisture + (rainIn - sunEvap) * dt, 0.06, 1);

    if (this.toggles.rain && this.moisture > 0.72) {
      const rate = this.toggles.sun ? 0.045 : 0.115;
      this.puddleLevel = clamp(this.puddleLevel + rate * dt, 0, 1);
    } else {
      const dryRate = this.toggles.sun ? 0.11 + puddleEvap : 0.025;
      this.puddleLevel = clamp(this.puddleLevel - dryRate * dt, 0, 1);
    }

    const moistureGood = this.moisture >= 0.28 && this.moisture <= 0.79;
    const moistureSoggy = this.puddleLevel > 0.35;
    const moistureDry = this.moisture < 0.24;
    let healthTarget = 0.75;
    if (this.toggles.sun && moistureGood) healthTarget = 1;
    if (moistureDry) healthTarget = 0.28;
    if (!this.toggles.sun) healthTarget = Math.min(healthTarget, 0.42);
    if (moistureSoggy) healthTarget = Math.min(healthTarget, 0.34);
    this.floraHealth = lerp(this.floraHealth, healthTarget, dt * 0.65);

    this.updateFlowers(dt, moistureDry, moistureSoggy);
    this.updateBushes(dt, moistureDry, moistureSoggy);
    this.updateMushrooms(dt);
    this.updateBees(dt);
    this.updateCritters(dt);
    this.updateRain(dt);
    this.updateFireflies(dt);

    this.sparkleTimer -= dt;
    if (this.sparkleTimer <= 0 && this.sunLevel > 0.55 && this.floraHealth > 0.65) {
      this.sparkleTimer = 1.1 + Math.random() * 1.4;
      this.spawnParticle(
        'sparkle',
        125 + Math.random() * 270,
        210 + Math.random() * 145,
        (Math.random() - 0.5) * 10,
        -10 - Math.random() * 12,
        3.5 + Math.random() * 2,
        1.4,
        '#FFF3B8'
      );
    }

    this.updateParticles(dt);

    const activeCritters = this.critters.filter((c) => c.state !== 'leaving');
    const critterHappy =
      activeCritters.length > 0
        ? activeCritters.reduce((sum, c) => sum + c.happiness, 0) / activeCritters.length
        : 0.78;
    const overgrowthPenalty = this.flowers.length >= 14 && !this.toggles.critters ? 0.25 : 0;
    const rawHappy =
      this.floraHealth * 0.55 + critterHappy * 0.45 - overgrowthPenalty - this.puddleLevel * 0.18;
    this.happiness = lerp(this.happiness, clamp(rawHappy, 0.15, 1), dt * 0.8);

    this.evaluateMood();
  }

  private updateFlowers(dt: number, isDry: boolean, isSoggy: boolean): void {
    const wiltTarget = !this.toggles.sun ? 0.42 : isDry ? 0.62 : isSoggy ? 0.55 : 0;

    for (const f of this.flowers) {
      f.wilt = lerp(f.wilt, wiltTarget, dt * 0.8);
      f.pollenFlash = Math.max(0, f.pollenFlash - dt * 2.2);
      f.bounce = Math.max(0, f.bounce - dt * 2.8);

      const growRate = this.toggles.sun && !isDry && !isSoggy ? 16 : 3;
      f.stemHeight = lerp(
        f.stemHeight,
        f.targetHeight * (1 - f.wilt * 0.12),
        Math.min(1, dt * (growRate * 0.12))
      );
      const targetBloom = isDry || isSoggy ? 0.62 : this.toggles.sun ? 1 : 0.72;
      f.bloom = lerp(f.bloom, targetBloom, dt * 1.1);
    }

    const maxFlowers = this.toggles.bees ? 17 : 10;
    if (this.toggles.sun && !isDry && !isSoggy && this.flowers.length < maxFlowers) {
      const interval = this.toggles.bees ? 3.2 : 8.5;
      this.flowerGrowTimer -= dt;
      if (this.flowerGrowTimer <= 0) {
        this.flowerGrowTimer = interval + Math.random() * 1.8;
        this.spawnNewFlower();
      }
    }

    if ((!this.toggles.sun || isDry || isSoggy) && this.flowers.length > 3) {
      this.flowerWiltTimer -= dt;
      if (this.flowerWiltTimer <= 0) {
        this.flowerWiltTimer = 4.6 + Math.random() * 2;
        this.flowers.pop();
      }
    }
  }

  private spawnNewFlower(nearX?: number): void {
    const x =
      nearX !== undefined
        ? clamp(nearX + (Math.random() - 0.5) * 64, 102, 418)
        : 108 + Math.random() * 304;
    const flower = this.makeFlower(x);
    this.flowers.push(flower);
    this.sound.playBloomChime();
    this.spawnParticle('sparkle', flower.x, getMossY(flower.x) - 18, 0, -24, 5, 0.9, '#FCE38A');
  }

  private updateBushes(dt: number, isDry: boolean, isSoggy: boolean): void {
    for (const b of this.bushes) {
      b.nibbleBounce = Math.max(0, b.nibbleBounce - dt * 3);
      if (this.toggles.sun && !isDry && !isSoggy && b.berries < 4) {
        b.berryTimer -= dt;
        if (b.berryTimer <= 0) {
          b.berryTimer = this.toggles.bees ? 3.6 : 5.6;
          b.berries += 1;
        }
      } else if ((isDry || isSoggy) && b.berries > 0) {
        b.berryTimer -= dt * 0.45;
        if (b.berryTimer <= 0) {
          b.berryTimer = 4.5;
          b.berries -= 1;
        }
      }
    }
  }

  private updateMushrooms(dt: number): void {
    for (const m of this.mushrooms) {
      m.wobble = Math.max(0, m.wobble - dt * 2.2);
      m.scale = lerp(m.scale, m.targetScale, dt * 1.4);
    }

    if (this.toggles.rain && this.moisture > 0.58 && this.mushrooms.length < 7) {
      this.mushroomTimer -= dt;
      if (this.mushroomTimer <= 0) {
        this.mushroomTimer = 2.6 + Math.random() * 1.6;
        this.mushrooms.push(this.makeMushroom(108 + Math.random() * 300, 0.65 + Math.random() * 0.45));
        this.sound.playBloomChime();
      }
    } else if (this.moisture < 0.3 && this.mushrooms.length > 0) {
      this.mushroomTimer -= dt;
      if (this.mushroomTimer <= 0) {
        this.mushroomTimer = 3.2;
        this.mushrooms.pop();
      }
    }
  }

  private updateBees(dt: number): void {
    const activeTarget = this.toggles.bees ? (this.sunLevel > 0.35 ? 4 : 2) : 0;
    if (this.toggles.bees) {
      const alive = this.bees.filter((b) => !b.exiting).length;
      if (alive < activeTarget && this.flowers.length > 0) {
        this.beeSpawnTimer -= dt;
        if (this.beeSpawnTimer <= 0) {
          this.beeSpawnTimer = 2.2;
          this.spawnBee(160 + Math.random() * 200, 175);
        }
      }
    }

    for (let i = this.bees.length - 1; i >= 0; i--) {
      const b = this.bees[i];
      b.wingPhase += dt * 48;
      b.orbitPhase += dt * 2.6;

      if (b.exiting) {
        b.alpha = Math.max(0, b.alpha - dt * 1.4);
        b.y -= dt * 42;
        b.x += Math.sin(b.orbitPhase) * 20 * dt;
        if (b.alpha <= 0.02) {
          this.bees.splice(i, 1);
        }
        continue;
      }

      b.alpha = Math.min(1, b.alpha + dt * 2);

      b.trailTimer -= dt;
      if (b.trailTimer <= 0) {
        b.trailTimer = 0.065;
        b.trail.push({ x: b.x, y: b.y, life: 0.95 });
        if (b.trail.length > 14) {
          b.trail.shift();
        }
      }
      for (let t = b.trail.length - 1; t >= 0; t--) {
        b.trail[t].life -= dt * 1.1;
        if (b.trail[t].life <= 0) {
          b.trail.splice(t, 1);
        }
      }

      b.hoverTimer -= dt;
      if (b.hoverTimer <= 0 && this.flowers.length > 0) {
        const picked = this.flowers[Math.floor(Math.random() * this.flowers.length)];
        b.targetFlowerId = picked.id;
        b.targetX = picked.x;
        b.targetY = getMossY(picked.x) - picked.stemHeight - 14;
        b.hoverTimer = 2.2 + Math.random() * 1.8;
      }

      const dx = b.targetX - b.x;
      const dy = b.targetY + Math.sin(b.orbitPhase) * 8 - b.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 16 && b.targetFlowerId !== null) {
        const flower = this.flowers.find((f) => f.id === b.targetFlowerId);
        if (flower && flower.pollenFlash <= 0.05) {
          flower.pollenFlash = 1;
          flower.bounce = 0.65;
          this.spawnParticle('pollen', flower.x, getMossY(flower.x) - flower.stemHeight, 0, -18, 2.5, 0.7, '#FBD765');
          if (this.toggles.sun && this.flowers.length < 17 && Math.random() < 0.34 && this.moisture > 0.28) {
            this.spawnNewFlower(flower.x);
          }
        }
        b.targetFlowerId = null;
      }

      const speed = this.sunLevel < 0.35 ? 42 : 76;
      b.vx = lerp(b.vx, (dx / Math.max(dist, 12)) * speed, dt * 3.2);
      b.vy = lerp(b.vy, (dy / Math.max(dist, 12)) * speed + Math.cos(b.orbitPhase * 1.3) * 14, dt * 3.2);
      b.x = clamp(b.x + b.vx * dt, 108, 412);
      b.y = clamp(b.y + b.vy * dt, 165, 345);
      if (Math.abs(b.vx) > 6) {
        b.facing = b.vx >= 0 ? 1 : -1;
      }
    }
  }

  private updateCritters(dt: number): void {
    const isTwilight = this.sunLevel < 0.34;
    const isSoggy = this.puddleLevel > 0.38;
    const totalBerries = this.bushes.reduce((s, b) => s + b.berries, 0);

    for (let i = this.critters.length - 1; i >= 0; i--) {
      const c = this.critters[i];

      c.blinkTimer -= dt;
      if (c.blinkTimer <= 0) {
        c.blinking = !c.blinking;
        c.blinkTimer = c.blinking ? 0.16 : 2.2 + Math.random() * 2.8;
      }

      if (c.hopHeight > 0 && c.state !== 'roaming' && c.state !== 'seeking') {
        c.hopHeight = Math.max(0, c.hopHeight - dt * 56);
      }

      if (c.state === 'leaving') {
        c.alpha = Math.max(0, c.alpha - dt * 1.6);
        if (c.alpha <= 0.02) {
          this.critters.splice(i, 1);
        }
        continue;
      }

      c.alpha = Math.min(1, c.alpha + dt * 1.8);

      if (isTwilight && c.state !== 'eating') {
        c.state = 'sleeping';
      } else if (!isTwilight && c.state === 'sleeping') {
        c.state = 'roaming';
        c.stateTimer = 1.8;
      }

      const foodHappy = totalBerries > 0 || this.flowers.length >= 6 ? 0.92 : 0.34;
      const targetHappy = isSoggy ? 0.38 : isTwilight ? 0.78 : foodHappy;
      c.happiness = lerp(c.happiness, targetHappy, dt * 0.45);

      if (c.state === 'sleeping') {
        c.zzzTimer -= dt;
        if (c.zzzTimer <= 0) {
          c.zzzTimer = 1.5 + Math.random() * 0.8;
          this.spawnParticle('zzz', c.x + c.facing * 12, getMossY(c.x) - 34, 8, -20, 11, 1.8, '#FFF4C7');
        }
        continue;
      }

      if (c.state === 'eating') {
        c.stateTimer -= dt;
        c.hopHeight = Math.abs(Math.sin(this.time * 10)) * 5;
        if (c.stateTimer <= 0) {
          const bush = this.bushes.find((b) => b.id === c.targetBushId);
          if (bush && bush.berries > 0) {
            bush.berries -= 1;
            bush.nibbleBounce = 1;
            c.happiness = clamp(c.happiness + 0.14, 0, 1);
            this.spawnParticle('heart', c.x, getMossY(c.x) - 42, 0, -28, 7.5, 1.0, '#E98276');
          }
          c.targetBushId = null;
          c.state = 'roaming';
          c.stateTimer = 2.6 + Math.random() * 2;
        }
        continue;
      }

      const dx = c.targetX - c.x;
      const moveSpeed = c.species === 'bunny' ? 42 : 34;

      if (Math.abs(dx) > 6) {
        const step = Math.sign(dx) * Math.min(Math.abs(dx), moveSpeed * dt);
        c.x = clamp(c.x + step, 122, 398);
        c.facing = dx >= 0 ? 1 : -1;
        c.hopPhase += dt * (c.species === 'bunny' ? 11 : 8.5);
        c.hopHeight = Math.abs(Math.sin(c.hopPhase)) * (c.species === 'bunny' ? 12 : 6);
      } else {
        c.hopHeight = lerp(c.hopHeight, 0, dt * 10);
        if (c.state === 'seeking' && c.targetBushId !== null) {
          c.state = 'eating';
          c.stateTimer = 1.25;
        } else {
          c.stateTimer -= dt;
          if (c.stateTimer <= 0) {
            if (this.flowers.length >= 13 && Math.random() < 0.65) {
              const idx = Math.floor(Math.random() * this.flowers.length);
              const trimmed = this.flowers[idx];
              this.spawnParticle('pollen', trimmed.x, getMossY(trimmed.x) - 24, 0, -16, 3, 0.7, trimmed.petalColor);
              this.flowers.splice(idx, 1);
            }

            const ripeBushes = this.bushes.filter((b) => b.berries > 0);
            if (ripeBushes.length > 0 && Math.random() < 0.58) {
              const chosen = ripeBushes[Math.floor(Math.random() * ripeBushes.length)];
              c.targetBushId = chosen.id;
              c.targetX = clamp(chosen.x + (chosen.x > c.x ? -18 : 18), 124, 396);
              c.state = 'seeking';
            } else {
              c.targetX = 128 + Math.random() * 264;
              c.state = 'roaming';
              c.stateTimer = 1.8 + Math.random() * 2.4;
            }
          }
        }
      }
    }
  }

  private updateRain(dt: number): void {
    const activeTarget = Math.round(this.rainLevel * this.raindrops.length);
    for (let i = 0; i < this.raindrops.length; i++) {
      const drop = this.raindrops[i];
      if (!drop.active) {
        if (i < activeTarget && Math.random() < 0.25) {
          drop.active = true;
          drop.x = this.cloudX + (Math.random() - 0.5) * 116;
          drop.y = 186 + Math.random() * 14;
        }
        continue;
      }

      drop.y += drop.speed * dt;
      drop.x -= 18 * dt;

      const groundY = getMossY(drop.x);
      if (drop.y >= groundY) {
        drop.active = false;
        const inPuddle =
          this.puddleLevel > 0.14 && Math.abs(drop.x - 270) < 62 * this.puddleLevel + 18;
        if (inPuddle) {
          this.ripples.push({
            x: drop.x,
            y: groundY + 5,
            radius: 2,
            maxRadius: 11 + Math.random() * 6,
            alpha: 0.72,
          });
        } else if (Math.random() < 0.45) {
          this.spawnParticle('splash', drop.x, groundY, (Math.random() - 0.5) * 28, -22, 2.2, 0.34, '#8EC7EA');
        }
      }
    }

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.radius += dt * 26;
      r.alpha -= dt * 1.1;
      if (r.alpha <= 0 || r.radius >= r.maxRadius) {
        this.ripples.splice(i, 1);
      }
    }
  }

  private updateFireflies(dt: number): void {
    for (const f of this.fireflies) {
      f.phase += dt * f.speed;
      f.x = f.baseX + Math.sin(f.phase * 1.1) * f.driftX;
      f.y = f.baseY + Math.cos(f.phase * 0.85) * f.driftY;
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'splash') {
        p.vy += 90 * dt;
      }
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  private evaluateMood(): void {
    const totalBerries = this.bushes.reduce((s, b) => s + b.berries, 0);

    if (this.puddleLevel > 0.36 || (this.moisture > 0.86 && !this.toggles.sun)) {
      this.currentMood = {
        id: 'soggy',
        label: 'Soggy',
        note: 'Too much rain — try turning on the Warm Sun',
      };
      return;
    }

    if (this.moisture < 0.24) {
      this.currentMood = {
        id: 'thirsty',
        label: 'Thirsty',
        note: 'The soil is dry — summon the Rain Cloud',
      };
      return;
    }

    if (this.sunLevel < 0.38) {
      this.currentMood = {
        id: 'sleepy',
        label: 'Sleepy',
        note: 'Cozy twilight has settled with fireflies',
      };
      return;
    }

    if (this.flowers.length >= 13 && !this.toggles.critters) {
      this.currentMood = {
        id: 'overgrown',
        label: 'Overgrown',
        note: 'Blooms everywhere — add Tiny Critters to tidy up',
      };
      return;
    }

    if (this.toggles.critters && totalBerries <= 1 && this.flowers.length <= 4) {
      this.currentMood = {
        id: 'hungry',
        label: 'Hungry',
        note: 'Critters need more sunny berries to nibble',
      };
      return;
    }

    if (
      this.sunLevel > 0.6 &&
      this.moisture >= 0.32 &&
      this.moisture <= 0.76 &&
      this.flowers.length >= 6
    ) {
      this.currentMood = {
        id: 'thriving',
        label: 'Thriving',
        note: 'Sun, rain, and wildlife are in gentle balance',
      };
      return;
    }

    this.currentMood = {
      id: 'balanced',
      label: 'Balanced',
      note: 'A calm little jar humming along nicely',
    };
  }

  public getCorkWobble(): number {
    return this.corkWobble;
  }

  public getSnapshot(): EcosystemSnapshot {
    return {
      mood: this.currentMood,
      moisture: this.moisture,
      floraHealth: this.floraHealth,
      happiness: this.happiness,
      flowerCount: this.flowers.length,
      mushroomCount: this.mushrooms.length,
      berryCount: this.bushes.reduce((s, b) => s + b.berries, 0),
      beeCount: this.bees.filter((b) => !b.exiting).length,
      critterCount: this.critters.filter((c) => c.state !== 'leaving').length,
    };
  }

  public render(ctx: CanvasRenderingContext2D): void {
    renderTerrarium(ctx, {
      time: this.time,
      sunLevel: this.sunLevel,
      rainLevel: this.rainLevel,
      moisture: this.moisture,
      puddleLevel: this.puddleLevel,
      floraHealth: this.floraHealth,
      cloudX: this.cloudX,
      flowers: this.flowers,
      grass: this.grass,
      bushes: this.bushes,
      mushrooms: this.mushrooms,
      bees: this.bees,
      critters: this.critters,
      raindrops: this.raindrops,
      ripples: this.ripples,
      fireflies: this.fireflies,
      particles: this.particles,
      pebbles: this.pebbles,
      soilSpecks: this.soilSpecks,
      stars: this.stars,
      cloudPuffs: this.cloudPuffs,
    });
  }
}
