/** The living room: near the cleaning robot and its dock, turning all the way round, never above the ceiling. */
export const HOME_POSE = Object.freeze({ position: Object.freeze([-2.1, 3.9, 2.2]), target: Object.freeze([-2.4, .8, -2.2]), lookUpLimit: 45, tiltUp: 0 });
/** The factory: near the arm, turning all the way round, never above the ceiling. */
export const FACTORY_POSE = Object.freeze({ position: Object.freeze([.6, 5.2, 3]), target: Object.freeze([0, 2, -3]), lookUpLimit: 45, tiltUp: 0 });
/** The warehouse: above the shelves' robots, turning all the way round, never above the ceiling. */
export const WAREHOUSE_POSE = Object.freeze({ position: Object.freeze([.6, 4.7, 4.8]), target: Object.freeze([0, .8, -1.2]), lookUpLimit: 45, tiltUp: 0 });
/** The greenhouse: low and near, so that the berries can be seen, turning all the way round. */
export const FARM_POSE = Object.freeze({ position: Object.freeze([1.5, 3.3, 2]), target: Object.freeze([1.8, 1.3, -2.4]), lookUpLimit: 45, tiltUp: 0 });
/** The valley: close to the drone on its pad, turning all the way round. */
export const DRONE_POSE = Object.freeze({ position: Object.freeze([-5.2, 3.3, 7.4]), target: Object.freeze([-4.4, .8, 2.5]), lookUpLimit: 60 });
/** The bus stop: close to the fox, turning all the way round under the shelter's roof. */
export const CARE_POSE = Object.freeze({ position: Object.freeze([1.5, 2.6, 4.6]), target: Object.freeze([1.1, 1, 0]), lookUpLimit: 55, tiltUp: 0 });
/** Under the water, close to the diving robot, swimming all the way round it. */
export const OCEAN_POSE = Object.freeze({ position: Object.freeze([.2, 4, 6.2]), target: Object.freeze([-.2, 2.6, .2]), lookUpLimit: 55, tiltUp: 0 });
/** The yard after the storm: close to the snake robot, high enough to see over the broken walls all the way round. */
export const RESCUE_POSE = Object.freeze({ position: Object.freeze([-1.1, 4.2, 6.3]), target: Object.freeze([-1.4, .4, 2.3]), lookUpLimit: 60, tiltUp: 0 });
/** Mars, with the control room on Earth in the front-left corner. */
export const MARS_POSE = Object.freeze({ position: Object.freeze([1.8, 6.3, 12.4]), target: Object.freeze([1.2, 1, 0]), turnLimit: .5, lookUpLimit: 55 });
/** The festival stage, wide enough for every robot. */
export const FESTIVAL_POSE = Object.freeze({ position: Object.freeze([-.2, 5.8, 13.1]), target: Object.freeze([-.6, 1.6, -.7]), turnLimit: .5, lookUpLimit: 55 });
