import { metadata as flyingMonkey } from './flying-monkey/metadata.js';
import { metadata as beautyAndBeast } from './beauty-and-the-beast/metadata.js';
import { metadata as snowWhite } from './snow-white/metadata.js';
import { metadata as aladdin } from './aladdin/metadata.js';
import { metadata as malin } from './malin-kundang/metadata.js';
import { metadata as littleMermaid } from './little-mermaid/metadata.js';
import { metadata as threeLittlePigs } from './three-little-pigs/metadata.js';
import { metadata as pinocchio } from './pinocchio/metadata.js';
import { metadata as jack } from './jack-and-the-beanstalk/metadata.js';
import { metadata as rapunzel } from './rapunzel/metadata.js';
import { metadata as uglyDuckling } from './ugly-duckling/metadata.js';
import { metadata as cinderella } from './cinderella/metadata.js';

import { metadata as prambanan } from './prambanan/metadata.js';
import { metadata as danauToba } from './danau-toba/metadata.js';
import { metadata as abcLand } from './abc-land/metadata.js';
import { metadata as monkeyKing } from './monkey-king/metadata.js';

import { metadata as dinosaurWorld } from './dinosaur-world/metadata.js';
import { metadata as nezha } from './nezha/metadata.js';
import { metadata as thor } from './thor/metadata.js';
import { metadata as seedToRice } from './seed-to-rice/metadata.js';
import { metadata as eggToButterfly } from './egg-to-butterfly/metadata.js';
import { metadata as waterDrop } from './water-drop/metadata.js';
import { metadata as beesAndHoney } from './bees-and-honey/metadata.js';
import { metadata as appleJourney } from './apple-journey/metadata.js';
import { metadata as newton } from './newton/metadata.js';
import { metadata as whenIGrowUp } from './when-i-grow-up/metadata.js';
import { metadata as columbus } from './columbus/metadata.js';
import { metadata as leonardo } from './leonardo/metadata.js';
import { metadata as wrightBrothers } from './wright-brothers/metadata.js';
import { metadata as armstrong } from './armstrong/metadata.js';
import { metadata as goodHabits } from './good-habits/metadata.js';
import { metadata as nusantara } from './nusantara/metadata.js';
import { metadata as edison } from './edison/metadata.js';
import { metadata as robots } from './robots/metadata.js';
import { metadata as electricity } from './electricity/metadata.js';

// Static story metadata, readable without building any scene.
export const storyMetadata = {
  [littleMermaid.id]: { ...littleMermaid, category: 'fairy-tales' },
  [threeLittlePigs.id]: { ...threeLittlePigs, category: 'fairy-tales' },
  [pinocchio.id]: { ...pinocchio, category: 'fairy-tales' },
  [jack.id]: { ...jack, category: 'fairy-tales' },
  [rapunzel.id]: { ...rapunzel, category: 'fairy-tales' },
  [uglyDuckling.id]: { ...uglyDuckling, category: 'fairy-tales' },
  [aladdin.id]: { ...aladdin, category: 'fairy-tales' },
  [cinderella.id]: { ...cinderella, category: 'fairy-tales' },
  [malin.id]: { ...malin, category: 'legends' },
  [prambanan.id]: { ...prambanan, category: 'legends' },
  [danauToba.id]: { ...danauToba, category: 'legends' },
  [abcLand.id]: { ...abcLand, category: 'learning' },
  [dinosaurWorld.id]: { ...dinosaurWorld, category: 'learning' },
  [monkeyKing.id]: { ...monkeyKing, category: 'legends' },
  [nezha.id]: { ...nezha, category: 'legends' },
  [thor.id]: { ...thor, category: 'legends' },
  [whenIGrowUp.id]: { ...whenIGrowUp, category: 'learning' },
  [seedToRice.id]: { ...seedToRice, category: 'learning' },
  [eggToButterfly.id]: { ...eggToButterfly, category: 'learning' },
  [waterDrop.id]: { ...waterDrop, category: 'learning' },
  [beesAndHoney.id]: { ...beesAndHoney, category: 'learning' },
  [appleJourney.id]: { ...appleJourney, category: 'learning' },
  [newton.id]: { ...newton, category: 'people' },
  [columbus.id]: { ...columbus, category: 'people' },
  [leonardo.id]: { ...leonardo, category: 'people' },
  [wrightBrothers.id]: { ...wrightBrothers, category: 'people' },
  [armstrong.id]: { ...armstrong, category: 'people' },
  [goodHabits.id]: { ...goodHabits, category: 'learning' },
  [nusantara.id]: { ...nusantara, category: 'learning' },
  [edison.id]: { ...edison, category: 'people' },
  [robots.id]: { ...robots, category: 'learning' },
  [electricity.id]: { ...electricity, category: 'learning' },
  [beautyAndBeast.id]: { ...beautyAndBeast, category: 'fairy-tales' },
  [snowWhite.id]: { ...snowWhite, category: 'fairy-tales' },
  [flyingMonkey.id]: { ...flyingMonkey, category: 'fairy-tales' },
};
