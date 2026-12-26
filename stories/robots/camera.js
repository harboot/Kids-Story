/** The living room: near the cleaning robot and its dock, turning all the way round, never above the ceiling. */
export const HOME_POSE = Object.freeze({ position: Object.freeze([-2.1, 3.9, 2.2]), target: Object.freeze([-2.4, .8, -2.2]), lookUpLimit: 45, tiltUp: 0 });
/** The factory: near the arm, turning all the way round, never above the ceiling. */
export const FACTORY_POSE = Object.freeze({ position: Object.freeze([.6, 5.2, 3]), target: Object.freeze([0, 2, -3]), lookUpLimit: 45, tiltUp: 0 });
/** The warehouse: above the shelves' robots, turning all the way round, never above the ceiling. */
export const WAREHOUSE_POSE = Object.freeze({ position: Object.freeze([.6, 4.7, 4.8]), target: Object.freeze([0, .8, -1.2]), lookUpLimit: 45, tiltUp: 0 });
/** The greenhouse: low and near, so that the berries can be seen, turning all the way round. */
export const FARM_POSE = Object.freeze({ position: Object.freeze([1.5, 3.3, 2]), target: Object.freeze([1.8, 1.3, -2.4]), lookUpLimit: 45, tiltUp: 0 });
/** The valley: far and high, to see the whole way from the pad to the clinic. */
export const DRONE_POSE = Object.freeze({ position: Object.freeze([-3.6, 6.4, 14.5]), target: Object.freeze([-4.4, .8, 2.5]), turnLimit: .5, lookUpLimit: 60 });
/** The bus stop: near and cosy. */
export const CARE_POSE = Object.freeze({ position: Object.freeze([1.7, 4.3, 8.2]), target: Object.freeze([1.1, 1, 0]), turnLimit: .6, lookUpLimit: 55 });
/** The sea from the side: the boat at the top, the seabed at the bottom. */
export const OCEAN_POSE = Object.freeze({ position: Object.freeze([.6, 8, 15]), target: Object.freeze([-.2, 2.8, .5]), turnLimit: .45, lookUpLimit: 55 });
/** The yard after the storm, looked at from above the fallen shed's front. */
export const RESCUE_POSE = Object.freeze({ position: Object.freeze([-1, 6.4, 13]), target: Object.freeze([-1.6, .5, 2.4]), turnLimit: .55, lookUpLimit: 60 });
/** Mars, with the control room on Earth in the front-left corner. */
export const MARS_POSE = Object.freeze({ position: Object.freeze([1.8, 6.3, 12.4]), target: Object.freeze([1.2, 1, 0]), turnLimit: .5, lookUpLimit: 55 });
/** The festival stage, wide enough for every robot. */
export const FESTIVAL_POSE = Object.freeze({ position: Object.freeze([-.2, 5.8, 13.1]), target: Object.freeze([-.6, 1.6, -.7]), turnLimit: .5, lookUpLimit: 55 });
