import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createActionClock, hold } from '../../core/story-timeline.js';

export function createCourtyardDetails(THREE, scene, kit, sound) {
  const { mesh, box, round, facet, matte } = kit;
  const wood = matte(0x78533d), bamboo = matte(0xc2a362), warm = matte(0xf5be63);
  const orange = matte(0xbb643d), dark = matte(0x463737), leaf = matte(0x638650);
  const decor = addGroup(THREE, scene, 'Courtyard lanterns and planters');
  for (const [x, z] of [[-4.14,-2.52], [2.75,-2.2], [-4.5,4.4], [3.5,4.35]]) {
    mesh(box, wood, x, .73, z, .10, 1.46, .10, decor);
    mesh(box, warm, x, 1.37, z, .268, .28, .26, decor);
    mesh(new THREE.ConeGeometry(.233, .17, 4), orange, x, 1.58, z, 1, 1, 1, decor).rotation.y = Math.PI / 4;
    mesh(box, wood, x, 1.21, z, .33, .055, .32, decor);
  }
  for (const [x,z] of [[-4.1,-1.53],[-3.92,3.51],[3.49,3.18],[3.54,-3.02],[5.38,-2.52],[2.34,-3.28]]) {
    mesh(new THREE.CylinderGeometry(.255,.182,.32,10), orange, x,.16,z,1,1,1,decor);
    mesh(round, dark, x,.32,z,.232,.04,.229,decor);
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * .4;
      mesh(facet, leaf, x + .15 * Math.cos(a), .46 + .045 * (i % 2), z + .15 * Math.sin(a), .104,.152,.1,decor);
      mesh(round, matte(i % 2 ? 0xf2c78a : 0xd98aa0), x + .133 * Math.cos(a), .62 + .042 * (i % 2),
        z + .133 * Math.sin(a), .062,.057,.065,decor);
    }
  }

  const rack = addGroup(THREE, scene, 'Bamboo music rack', -3.29, 0, 3.11);
  for (const x of [-.47,.47]) mesh(box, wood, x,.62,0,.07,1.24,.09,rack);
  mesh(box, wood, 0,1.23,0,1.05,.076,.10,rack);
  const pipes = [-.29,0,.29].map((x, i) => {
    const pipe = addGroup(THREE, rack, 'Hanging bamboo tubes', x,1.17,0);
    mesh(box, dark, 0,-.085,0,.02,.17,.021,pipe);
    for (const dx of [-.05,.05]) {
      const h = .5 - i * .07 + dx;
      mesh(new THREE.CylinderGeometry(.044,.047,h,8), bamboo, dx,-.15-h/2,0,1,1,1,pipe);
      mesh(round, dark, dx,-.15-h,0,.036,.012,.036,pipe);
    }
    return pipe;
  });

  const food = addGroup(THREE, scene, 'Rice parcel tray', -2.92, 0, -1.65);
  mesh(new THREE.CylinderGeometry(.36,.31,.083,12), bamboo, 0,.045,0,1,1,1,food);
  for (const x of [-.17,0,.17]) mesh(box, leaf, x,.12,.075,.126,.112,.155,food).rotation.y = x;
  const mouse = addGroup(THREE, food, 'Snack thief mouse', -.08,.19,-.08);
  const fur = matte(0x8d7768);
  mesh(round, fur, 0,0,0,.11,.075,.085,mouse);
  mesh(round, fur, .083,.032,0,.062,.056,.058,mouse);
  mesh(round, dark, .134,.044,.028,.018,.016,.014,mouse);
  for (const z of [-.033,.033]) mesh(round, fur,.078,.077,z,.029,.025,.025,mouse);
  mesh(box, leaf, .146,.021,.017,.065,.055,.076,mouse).rotation.z = .39;
  mesh(round, fur, -.129,-.024,0,.066,.014,.017,mouse);

  const yard = addGroup(THREE, scene, 'Rooster and rice grains', 2.44, 0, 3.92);
  for (let i = 0; i < 8; i++) mesh(facet, warm, .2 + i * .037,.031,Math.sin(i)*.12,.025,.014,.016,yard);
  const bird = addGroup(THREE, yard, 'Proud rooster', -.21,0,0);
  mesh(round, orange, 0,.28,0,.17,.17,.209,bird);
  mesh(round, orange, 0,.473,.104,.101,.136,.086,bird);
  mesh(round, matte(0xad473b), 0,.604,.1,.033,.069,.062,bird);
  mesh(facet, warm, 0,.464,.211,.045,.031,.061,bird);
  for (const side of [-1,1]) {
    mesh(round,dark,side*.066,.489,.144,.021,.02,.018,bird);
    mesh(box,warm,side*.062,.091,.023,.034,.181,.032,bird);
    mesh(facet,leaf,side*.075,.349,-.164,.069,.152,.067,bird).rotation.x = -.58;
  }
  const actions = [
    ['bamboo-music', rack, .75, 'bambooTune', (t,w) => {
      pipes.forEach((pipe,i) => { pipe.rotation.x = .47*w*Math.sin(t*8-i*1.1); });
    }],
    ['rice-mouse', food, .2, 'mouseNibble', (t,w) => {
      mouse.visible = w > .025;
      mouse.position.set(-.08+.59*w,.19+.22*w*Math.sin(t*8)**2,-.08-.15*w);
      mouse.rotation.y = .49*w*Math.sin(t*8);
    }],
    ['proud-rooster', yard, .3, 'roosterStrut', (t,w) => {
      bird.position.set(-.21+.61*w,.19*w*Math.sin(t*9)**2,.12*w*Math.sin(t*6));
      bird.rotation.y = .63*w*Math.sin(t*7);
      bird.rotation.x = .21*w*Math.sin(t*9);
    }],
  ].map(([id,object,y,cue,pose]) => ({ id,object,cue,pose,clock:createActionClock(2.55),
    hit:createHitBox(THREE,object,{y,radius:.49}) }));
  return {
    targets: actions.map(({ id,object,hit,cue,clock }) => ({
      id,object,hit,onTap() { if (!clock.active) { clock.start(); sound(cue); } },
    })),
    update(dt) {
      for (const { clock,pose } of actions) { const t = clock.update(dt); pose(t, hold(t,[0,1.97],.42)); }
    },
    reset() {
      for (const { clock,pose } of actions) { clock.reset(); pose(0,0); }
    },
  };
}
