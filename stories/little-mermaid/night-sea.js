import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createSplash } from '../../core/effects/splash.js';
import { createBubbles } from '../../core/effects/bubbles.js';
import { seededRandom } from '../../core/random.js';

// The sea surface at night for scene 3: faceted waves, a starry sky dome, the moon
// and fireworks. The water is opaque, so anything below the waterline is hidden.
export const NIGHT = Object.freeze({ water: 0x1d4f8a, sky: 0x0b1d3a, horizon: 0x2a4a86, zenith: 0x040a1c, fog: 0x14305c });
const TAU = Math.PI * 2;

export const STORM = Object.freeze({ horizon: 0x26344d, zenith: 0x080c16, fog: 0x1a2436, water: 0x1f3f63 });
// Sunrise (scene 10): an orange horizon, pink above it and a soft blue sky.
export const DAWN = Object.freeze({ horizon: 0xffa66b, middle: 0xf7a3b8, zenith: 0x7d97d8, fog: 0xf2b49a, sky: 0xf6b896, water: 0x4a7fb0, sun: 0xffc45e });

/**
 * Height of the sea surface at (x, z) and time t: calm, rolling waves. `swell`
 * above 1 (the storm) makes them taller and adds a long, slow roll.
 */
export function surfaceHeight(x, z, t, swell = 1) {
  const chop = .12 * Math.sin(.55 * x + t * .9) + .08 * Math.sin(.75 * z - t * 1.1) + .045 * Math.sin((x + z) * 1.25 + t * 1.6);
  return chop * swell + (swell > 1 ? .3 * (swell - 1) * Math.sin(.28 * x + .2 * z + t * .8) : 0);
}

/**
 * The sea surface at night (scene 3). With `storm` (scene 4) the waves are tall,
 * the moon and stars hide behind dark clouds, rain falls and tapping the sky makes
 * a soft lightning flash; tapping the water makes the waves rise higher. With
 * `dawn` (scene 10) the sky glows orange and pink, the stars are gone and the moon
 * becomes the rising sun: a tap lifts it a little and its rays shine out.
 */
export function createNightSea({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { storm = false, dawn = false, pilot = false } = {}) {
  const random = seededRandom(storm ? 4 : 15);
  const baseSwell = storm ? 2.3 : 1;
  let swell = baseSwell, surge = 0;
  // Water: one faceted plane whose vertices follow surfaceHeight. Flat shading comes
  // from the material, so no normals are recomputed per frame.
  const waterGeometry = new THREE.PlaneGeometry(90, 90, 60, 60).rotateX(-Math.PI / 2);
  const waterOptions = { color: storm ? STORM.water : dawn ? DAWN.water : NIGHT.water, emissive: dawn ? 0x2a1c2a : 0x06142a, flatShading: true };
  const water = new THREE.Mesh(waterGeometry, pilot
    ? new THREE.MeshPhongMaterial({ ...waterOptions, shininess: 32, specular: 0x547aa5 })
    : new THREE.MeshLambertMaterial(waterOptions));
  water.name = 'Sea surface';
  water.frustumCulled = false;
  scene.add(water);
  const positions = waterGeometry.attributes.position;
  const crestColors = storm && pilot ? new THREE.BufferAttribute(new Float32Array(positions.count * 3), 3).setUsage(THREE.DynamicDrawUsage) : null;
  const deep = new THREE.Color(STORM.water), crest = new THREE.Color(0xb5d5e0);
  if (crestColors) {
    for (let i = 0; i < positions.count; i++) crestColors.setXYZ(i, deep.r, deep.g, deep.b);
    waterGeometry.setAttribute('color', crestColors);
    water.material.color.setHex(0xffffff);
    water.material.vertexColors = true;
  }

  // Sky dome with a gradient from the glowing horizon to the deep night above.
  const domeGeometry = new THREE.SphereGeometry(80, 24, 12);
  const palette = storm ? STORM : dawn ? DAWN : NIGHT;
  const low = new THREE.Color(palette.horizon), high = new THREE.Color(palette.zenith), middle = new THREE.Color(dawn ? DAWN.middle : palette.horizon).lerp(high, dawn ? 0 : .4);
  const c = new THREE.Color(), colors = [];
  const dp = domeGeometry.attributes.position;
  for (let i = 0; i < dp.count; i++) {
    const k = Math.max(0, Math.min(1, dp.getY(i) / 45));
    if (k < .4) c.copy(low).lerp(middle, k / .4); else c.copy(middle).lerp(high, (k - .4) / .6);
    colors.push(c.r, c.g, c.b);
  }
  domeGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const domeMaterial = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false });
  const dome = new THREE.Mesh(domeGeometry, domeMaterial);
  dome.name = 'Night sky';
  dome.renderOrder = -1;
  scene.add(dome);

  // Stars: small faceted sparkles, one instanced draw call. Real geometry (not
  // 2-pixel points) so they read on high-density screens; most sit low in the sky,
  // where the camera sees it above the sea.
  const starCount = 280;
  const stars = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xfff8e0, fog: false }), starCount);
  stars.name = 'Stars';
  stars.visible = !storm && !dawn;
  const starMatrix = new THREE.Matrix4(), starQuat = new THREE.Quaternion(), starScale = new THREE.Vector3(), starAt = new THREE.Vector3();
  for (let i = 0; i < starCount; i++) {
    const a = random() * TAU, up = (.03 + random() ** 1.7 * .8) * Math.PI / 2, r = 70, size = .16 + random() ** 2 * .4;
    starAt.set(Math.cos(a) * Math.cos(up) * r, Math.sin(up) * r, Math.sin(a) * Math.cos(up) * r);
    starQuat.setFromAxisAngle(starScale.set(0, 1, 0), random() * TAU);
    stars.setMatrixAt(i, starMatrix.compose(starAt, starQuat, starScale.setScalar(size)));
  }
  stars.frustumCulled = false;
  scene.add(stars);
  const starMaterial = stars.material;

  // The big moon, half set into the sea at the horizon, with a soft halo and a
  // glittering path of moonlight across the water. Tapping it makes it glow, then
  // the stars twinkle.
  const moonSpot = { x: -16, z: -34 };
  const moon = addGroup(THREE, scene, dawn ? 'Sun' : 'Moon', moonSpot.x, .4, moonSpot.z);
  moon.lookAt(0, .4, 0);
  moon.visible = !storm;
  const moonMaterial = new THREE.MeshBasicMaterial({ color: dawn ? DAWN.sun : 0xfff1c9, fog: false });
  moon.add(new THREE.Mesh(pilot ? new THREE.SphereGeometry(6.5, 32, 20) : new THREE.IcosahedronGeometry(6.5, 2), moonMaterial));
  for (const [x, y, s] of [[-2, 2.6, 1.3], [1.9, 1.2, 1], [.4, 4.4, .7], [-3.6, .8, .6]]) {
    const crater = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), new THREE.MeshBasicMaterial({ color: 0xe8d9ae, fog: false }));
    crater.position.set(x, y, Math.sqrt(Math.max(0, 6.5 ** 2 - x * x - y * y)) - .3);
    crater.visible = !dawn;
    moon.add(crater);
  }
  const haloMaterial = new THREE.MeshBasicMaterial({ color: dawn ? 0xffb070 : 0xfff3c4, transparent: true, opacity: .14, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const haloGeometry = pilot
    ? fadedPlane(THREE, 23, 23, 16, 16, (x, y) => Math.max(0, 1 - Math.hypot(x, y)) ** 1.5)
    : new THREE.IcosahedronGeometry(10, 1);
  haloMaterial.vertexColors = pilot;
  const halo = new THREE.Mesh(haloGeometry, haloMaterial);
  if (pilot) { halo.position.z = -.5; haloMaterial.side = THREE.DoubleSide; }
  halo.name = 'Moon halo';
  moon.add(halo);
  const moonHit = createHitBox(THREE, moon, { radius: 7, y: 2.5, name: `${dawn ? 'sun' : 'moon'} hit area` });
  // The sun's rays (dawn): long thin spokes round the disc that shine out on a tap.
  const rays = addGroup(THREE, moon, 'Sun rays');
  rays.visible = dawn;
  if (dawn) {
    const rayMaterial = new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const ray = new THREE.ConeGeometry(.7, 1, 3).translate(0, .5, 0);
    for (let k = 0; k < 14; k++) {
      const spoke = new THREE.Mesh(ray, rayMaterial);
      spoke.rotation.z = k / 14 * TAU;
      spoke.position.set(-Math.sin(spoke.rotation.z) * 7, Math.cos(spoke.rotation.z) * 7, .5);
      spoke.scale.set(1, 4 + (k % 2) * 2.5, 1);
      rays.add(spoke);
    }
  }
  // Moonlight on the water: flat glints from the moon toward the middle of the scene.
  const glintCount = storm ? 0 : 70;
  const glints = Array.from({ length: glintCount }, () => {
    const along = .12 + random() ** .8 * .82, side = (random() - .5) * (1 - along * .7) * 5;
    return { x: moonSpot.x * (1 - along) + side * .9, z: moonSpot.z * (1 - along) - side * .42, size: .25 + random() * .45, phase: random() * TAU, rate: .8 + random() * 1.2 };
  });
  const glintGeometry = pilot
    ? fadedPlane(THREE, 1, .35, 4, 2, (x, y) => Math.max(0, 1 - x * x) * Math.max(0, 1 - y * y))
    : new THREE.PlaneGeometry(1, .35);
  const glintMesh = new THREE.InstancedMesh(glintGeometry.rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: dawn ? 0xffd27a : 0xfff0b8, transparent: true, opacity: dawn ? .7 : .55, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), Math.max(1, glintCount));
  glintMesh.material.vertexColors = pilot;
  glintMesh.name = 'Moonlight path';
  glintMesh.visible = !storm;
  glintMesh.frustumCulled = false;
  scene.add(glintMesh);
  let glow = 0, twinkle = 0, lift = 0, shine = 0;
  const moonReaction = createTapReaction({ duration: 2.6, variations: 2,
    apply(t, variation) {
      glow = variation ? pulse(t) * .4 : pulse(t); twinkle = variation ? pulse(t) : 0;
      // Dawn: the sun rises a little and its rays shine out; then the rays alone.
      lift = dawn && !variation ? pulse(t) * (reducedMotion() ? .6 : 1.8) : 0;
      shine = dawn ? pulse(t) : 0;
    },
    rest() { glow = 0; twinkle = 0; lift = 0; shine = 0; } });

  // The sky: tapping anywhere in it sets off fireworks. Its pick area is the top
  // cap of a large sphere, seen from inside (so it never covers the water).
  const skyHit = new THREE.Mesh(new THREE.SphereGeometry(40, 16, 6, 0, TAU, 0, Math.PI * .42),
    new THREE.MeshBasicMaterial({ visible: false, side: THREE.BackSide }));
  skyHit.name = 'sky hit area';
  scene.add(skyHit);
  const fireworks = createSparkles(THREE, scene, { count: 200, name: 'Fireworks', fog: false });
  const sparkles = createSparkles(THREE, scene, { count: 48, name: 'Sparkles' });
  const splash = createSplash(THREE, scene);
  const bubbles = createBubbles(THREE, scene, { count: 24, ceiling: 0 });
  const tints = [0xff6b8a, 0xffd166, 0x7bdff2, 0xb69cff, 0x9be564, 0xff9f43];
  let tint = 0;
  const pending = [];
  const burstAt = new THREE.Vector3();
  function burst(point, { size = 1 } = {}) {
    // Scene 3: keep all birthday bursts around the top of the moon (world y=6.9),
    // including Watch, prince reactions and sky taps. Preserve x/z and cue times.
    if (pilot && !storm && !dawn) {
      const top = moon.position.y + 6.5;
      point = burstAt.set(point.x, top - .65 + Math.max(0, Math.min(.65, (point.y - 9) * .325)), point.z);
    }
    const colour = tints[tint++ % tints.length];
    fireworks.emit(point, { amount: 36, sphere: 3.2 * size, size: .22 * size, life: 1.7, tint: colour });
    fireworks.emit(point, { amount: 12, sphere: 1.4 * size, size: .16 * size, life: 1.3, tint: 0xffffff });
    sound('firework');
  }
  const skyPoint = new THREE.Vector3();
  function skyBurst(hit) {
    // Burst where the child tapped, brought in to a comfortable distance.
    if (hit?.point) skyPoint.copy(hit.point).normalize().multiplyScalar(17);
    else skyPoint.set((random() - .5) * 12, 0, -10 - random() * 6);
    skyPoint.y = Math.max(9, skyPoint.y);
    burst(skyPoint);
    pending.push({ wait: .55, point: skyPoint.clone().add(new THREE.Vector3(3, 1.5, -1)), size: .8 });
  }

  // Storm: dark clouds, rain and soft lightning (no harsh flashes: a short glow).
  const stormy = storm ? createStormSky({ THREE, scene, kit, random, pilot, reducedMotion }) : null;
  let flash = 0, nextFlash = 4, bolt = null;
  function lightning(hit) {
    flash = 1;
    if (hit?.point) skyPoint.copy(hit.point).normalize().multiplyScalar(26);
    else skyPoint.set((random() - .5) * 20, 0, -18);
    skyPoint.y = Math.max(11, skyPoint.y);
    bolt = stormy.strike(skyPoint);
    sound('thunder');
  }
  const waterHit = new THREE.Mesh(new THREE.CircleGeometry(16, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide }));
  waterHit.name = 'waves hit area';
  if (storm) scene.add(waterHit);
  const waves = createTapReaction({ duration: 3, variations: 1, apply(t) { surge = pulse(t); }, rest() { surge = 0; } });

  let time = 0, t = 0;
  return {
    sparkles, splash, bubbles, burst, storm,
    height: (x, z) => surfaceHeight(x, z, t, swell),
    get time() { return time; },
    update(dt) {
      time += dt;
      t += reducedMotion() ? dt * .4 : dt;
      waves.update(dt);
      swell = baseSwell + surge * (reducedMotion() ? .4 : 1.3);
      for (let i = 0; i < positions.count; i++) {
        const h = surfaceHeight(positions.getX(i), positions.getZ(i), t, swell);
        positions.setY(i, h);
        if (crestColors) {
          // Pale foam only on wave crests; shares the existing animated grid.
          const k = Math.max(0, Math.min(1, (h / swell - .12) / .15));
          const foam = k * k * .8;
          crestColors.setXYZ(i, deep.r + (crest.r - deep.r) * foam, deep.g + (crest.g - deep.g) * foam, deep.b + (crest.b - deep.b) * foam);
        }
      }
      if (crestColors) crestColors.needsUpdate = true;
      positions.needsUpdate = true;
      moonReaction.update(dt);
      haloMaterial.opacity = .14 + glow * .3;
      halo.scale.setScalar(1 + glow * .35);
      if (dawn) {
        moon.position.y = .4 + lift;
        rays.scale.setScalar(1 + shine * .45);
        rays.rotation.z = shine * .25;
        rays.children[0].material.opacity = .35 + shine * .5;
      } else moonMaterial.color.setRGB(1, .95 + glow * .05, .79 + glow * .2);
      starMaterial.color.setRGB(1, .97, .88).multiplyScalar(.85 + twinkle * .6 + Math.sin(time * 2.3) * .1);
      for (let i = 0; i < glintCount; i++) {
        const g = glints[i];
        g.phase += dt * g.rate;
        starAt.set(g.x, surfaceHeight(g.x, g.z, t, swell) + .04, g.z);
        starScale.set(g.size * (.4 + .6 * Math.abs(Math.sin(g.phase))) * (1 + glow * .4), 1, 1);
        glintMesh.setMatrixAt(i, starMatrix.compose(starAt, starQuat.identity(), starScale));
      }
      if (glintCount) glintMesh.instanceMatrix.needsUpdate = true;
      for (let i = pending.length - 1; i >= 0; i--) {
        pending[i].wait -= dt;
        if (pending[i].wait <= 0) { burst(pending[i].point, { size: pending[i].size }); pending.splice(i, 1); }
      }
      if (stormy) {
        nextFlash -= dt;
        if (nextFlash <= 0) { // lightning every few seconds on its own, somewhere round the sky
          nextFlash = 3 + random() * 3;
          const a = random() * TAU;
          skyPoint.set(Math.sin(a) * 26, 11 + random() * 5, Math.cos(a) * 26);
          flash = Math.max(flash, .7);
          bolt = stormy.strike(skyPoint);
          sound('thunder');
        }
        flash = Math.max(0, flash - dt * 2.5);
        domeMaterial.color.setScalar(1 + flash * (pilot ? (reducedMotion() ? .25 : .75) : 1.6));
        stormy.update(dt, flash, bolt);
        if (flash <= 0) bolt = null;
      }
      fireworks.update(dt); sparkles.update(dt); splash.update(dt); bubbles.update(dt);
    },
    reset() { time = 0; t = 0; flash = 0; waves.reset(); moonReaction.reset(); pending.length = 0; fireworks.clear(); sparkles.clear(); splash.clear(); bubbles.clear(); },
    tapTargets: storm ? [
      { id: 'clouds', object: skyHit, pickObject: skyHit, hitArea: skyHit, onTap: lightning },
      { id: 'waves', object: waterHit, pickObject: waterHit, hitArea: waterHit, onTap() {
        waves.trigger(); sound('waves');
        for (let k = 0; k < 4; k++) splash.emit({ x: (random() - .5) * 10, y: .3, z: (random() - .5) * 10 }, { amount: 8, speed: 2.6, spread: .7 });
      } },
    ] : [
      { id: dawn ? 'sun' : 'moon', object: moon, pickObject: moon, hitArea: moonHit, onTap() {
        const variation = moonReaction.trigger();
        sound(dawn ? (variation ? 'sunRays' : 'sunrise') : variation ? 'stars' : 'moon');
      } },
      ...(dawn ? [] : [{ id: 'sky', object: skyHit, pickObject: skyHit, hitArea: skyHit, onTap: skyBurst }]),
    ],
  };
}

// A static vertex-alpha gradient, avoiding extra textures and full-screen bloom.
function fadedPlane(THREE, width, height, nx, ny, alpha) {
  const geometry = new THREE.PlaneGeometry(width, height, nx, ny);
  const p = geometry.attributes.position, colors = new Float32Array(p.count * 4);
  for (let i = 0; i < p.count; i++) {
    colors.set([1, 1, 1, alpha(p.getX(i) / (width / 2), p.getY(i) / (height / 2))], i * 4);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 4));
  return geometry;
}

// Storm clouds (low poly clusters that drift), rain streaks (one instanced mesh)
// and the lightning bolt shown for a moment where the child tapped.
function createStormSky({ THREE, scene, kit, random, pilot, reducedMotion }) {
  const cloudMaterial = new THREE.MeshLambertMaterial({ color: 0x3d4a63, emissive: 0x0b1020, flatShading: true });
  const clouds = new THREE.Group();
  clouds.name = 'Storm clouds';
  scene.add(clouds);
  // All 45 puffs share a single instanced mesh; preserve the seeded layout.
  const puffs = pilot ? new THREE.InstancedMesh(kit.round, cloudMaterial, 45) : null;
  const cloudMatrix = new THREE.Matrix4();
  const shade = new THREE.Color();
  if (puffs) { puffs.name = 'Instanced storm clouds'; cloudMaterial.flatShading = false; clouds.add(puffs); }
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * TAU + random() * .4, r = 13 + random() * 12;
    const cloud = new THREE.Group();
    cloud.position.set(Math.sin(a) * r, 10 + random() * 4, Math.cos(a) * r);
    for (let k = 0; k < 5; k++) {
      const puff = new THREE.Mesh(kit.facet, cloudMaterial);
      const s = 1.6 + random() * 1.8;
      puff.scale.set(s * 1.3, s * .7, s);
      puff.position.set((k - 2) * 1.7 + random(), random() * .8, random() * 1.5);
      if (puffs) {
        puff.position.add(cloud.position);
        puff.updateMatrix();
        puffs.setMatrixAt(i * 5 + k, cloudMatrix.copy(puff.matrix));
        puffs.setColorAt(i * 5 + k, shade.setScalar(.72 + k * .07));
      } else cloud.add(puff);
    }
    if (!puffs) clouds.add(cloud);
  }
  const rainCount = 260;
  const rainGeometry = new THREE.BoxGeometry(.02, pilot ? .65 : .5, .02);
  if (pilot) rainGeometry.rotateZ(.24);
  const rain = new THREE.InstancedMesh(rainGeometry, new THREE.MeshBasicMaterial({ color: pilot ? 0x829ab7 : 0x9fb6d6 }), rainCount);
  rain.name = 'Rain';
  rain.frustumCulled = false;
  scene.add(rain);
  const drops = Array.from({ length: rainCount }, () => ({ x: (random() - .5) * 36, y: random() * 14, z: (random() - .5) * 36, v: 9 + random() * 4 }));
  const matrix = new THREE.Matrix4();
  const boltMaterial = new THREE.MeshBasicMaterial({ color: 0xfff7c2, fog: false });
  const bolt = new THREE.Group();
  bolt.name = 'Lightning';
  bolt.visible = false;
  scene.add(bolt);
  const segment = new THREE.BoxGeometry(.14, 1, .14).translate(0, -.5, 0);
  for (let k = 0; k < 6; k++) bolt.add(new THREE.Mesh(segment, boltMaterial));
  return {
    strike(point) {
      // A zigzag down from the cloud toward the far horizon, never near the children's view.
      bolt.position.copy(point);
      let y = 0, x = 0;
      bolt.children.forEach((piece, k) => {
        const len = 1.6 + random() * 1.2, lean = (k % 2 ? 1 : -1) * (.35 + random() * .3);
        piece.position.set(x, y, 0);
        piece.scale.y = len;
        piece.rotation.z = lean;
        x += Math.sin(lean) * len; y -= Math.cos(lean) * len;
      });
      bolt.lookAt(0, point.y, 0);
      return bolt;
    },
    update(dt, flash, active) {
      bolt.visible = Boolean(active) && flash > .3;
      const glow = flash * (pilot ? (reducedMotion() ? .25 : .65) : 1);
      cloudMaterial.emissive.setRGB(.04 + glow * .5, .06 + glow * .5, .12 + glow * .55);
      clouds.rotation.y += dt * .01;
      drops.forEach((d, i) => {
        d.y -= d.v * dt;
        if (pilot) {
          d.x += d.v * dt * .24 * (reducedMotion() ? .4 : 1);
          if (d.x > 18) d.x -= 36;
        }
        if (d.y < 0) { d.y += 14; d.x = (random() - .5) * 36; d.z = (random() - .5) * 36; }
        rain.setMatrixAt(i, matrix.makeTranslation(d.x, d.y, d.z));
      });
      rain.instanceMatrix.needsUpdate = true;
    },
  };
}
