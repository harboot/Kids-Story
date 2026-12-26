/** The normal pose of the living room: the camera looks down on the cleaning robot and its dock. */
export const HOME_POSE = Object.freeze({ position: Object.freeze([1, 5.3, 8.4]), target: Object.freeze([.3, .8, -.6]), turnLimit: .7, lookUpLimit: 55 });
/** The factory: a little higher and farther, to see the whole arm over the car. */
export const FACTORY_POSE = Object.freeze({ position: Object.freeze([1.2, 6.2, 9]), target: Object.freeze([0, 1.7, -1]), turnLimit: .6, lookUpLimit: 55 });
/** The warehouse: higher, so that the robots' ways between the shelves can be seen. */
export const WAREHOUSE_POSE = Object.freeze({ position: Object.freeze([1.2, 8, 10.4]), target: Object.freeze([0, 1.1, -.2]), turnLimit: .6, lookUpLimit: 60 });
/** The greenhouse: low and near, so that the berries can be seen. */
export const FARM_POSE = Object.freeze({ position: Object.freeze([.4, 2.6, 7.4]), target: Object.freeze([1.2, 1.4, -2.2]), turnLimit: .5, lookUpLimit: 60 });
/** The valley: far and high, to see the whole way from the pad to the clinic. */
export const DRONE_POSE = Object.freeze({ position: Object.freeze([-2.6, 6.6, 13.6]), target: Object.freeze([-3.4, 1, 1.6]), turnLimit: .5, lookUpLimit: 60 });
/** The playroom: near and warm. */
export const CARE_POSE = Object.freeze({ position: Object.freeze([.6, 4.4, 7.8]), target: Object.freeze([0, 1.1, -.4]), turnLimit: .6, lookUpLimit: 55 });
/** The sea from the side: the boat at the top, the seabed at the bottom. */
export const OCEAN_POSE = Object.freeze({ position: Object.freeze([.4, 6, 14.4]), target: Object.freeze([-.4, 3.8, -1]), turnLimit: .45, lookUpLimit: 55 });
/** The yard after the storm, looked at from above the fallen shed's front. */
export const RESCUE_POSE = Object.freeze({ position: Object.freeze([.6, 6.6, 10]), target: Object.freeze([0, .7, -.6]), turnLimit: .55, lookUpLimit: 60 });
/** Mars, with the control room on Earth in the front-left corner. */
export const MARS_POSE = Object.freeze({ position: Object.freeze([-.6, 6.2, 12.6]), target: Object.freeze([-1.2, .9, .2]), turnLimit: .5, lookUpLimit: 55 });
/** The festival stage, wide enough for every robot. */
export const FESTIVAL_POSE = Object.freeze({ position: Object.freeze([.4, 5.8, 12.8]), target: Object.freeze([0, 1.6, -1]), turnLimit: .5, lookUpLimit: 55 });
