// "Neil Armstrong: First Man on the Moon": the true life of an airman and astronaut (notes in
// stories/armstrong/SCENES.md). The Moon's friendly face is made up.
import { completeStoryMetadata } from '../../core/story-reading.js';

/** The closing page: the shared reading page, with a line that fits a true story. */
export const closing = Object.freeze({ ...completeStoryMetadata, text: 'Read the whole life of Neil Armstrong and discover true facts about him.' });
export const scenes = Object.freeze([Object.freeze({
  id: 'first-flight',
  title: 'The Tin Goose',
  text: 'Little Neil flies in an airplane for the very first time. Dad is scared, but Neil loves it!',
  narration: ["In 1936, young Neil took his first airplane ride with his dad.","The big metal airplane climbed above the fields.","Dad felt a little scared as the airplane turned.","Neil loved looking out of the window.","The plane came back toward the airfield.","After landing, Neil and his dad came out of the plane.","Neil was excited about flying!"],
}), Object.freeze({
  id: 'model-planes',
  title: 'A Room Full of Planes',
  text: 'Neil builds model planes, one after another. Soon they fill his whole room!',
  narration: ["At home, Neil loved building model airplanes.","He carefully worked on a new model.","Little by little, its parts came together.","Neil finished the model and held it up.","He carried it across his room.","More model planes appeared, one after another.","Soon the room was full of planes!"],
}), Object.freeze({
  id: 'airfield',
  title: 'Wings Before Wheels',
  text: 'Neil works in a shop to pay for flying lessons. At sixteen he can fly a plane, but he cannot drive a car yet!',
  narration: ["Neil swept at the shop to earn money.","His wages helped pay for flying lessons.","He rode his bicycle to the airfield.","At sixteen, Neil was learning to fly.","Up he went, alone in the little plane!","He circled back toward the airfield.","Neil had a pilot's licence before he could drive a car."],
}), Object.freeze({
  id: 'rocket-plane',
  title: 'The Rocket Plane',
  text: 'Whoosh! Neil flies a rocket plane so high that the sky turns dark.',
  narration: ["Years later, Neil became a test pilot.","A large plane carried his rocket plane high above the desert.","Then the two planes parted in the sky.","Neil flew higher and higher.","The sky grew dark above him.","He glided back toward the dry lake.","Safely on the ground, Neil came out and waved."],
}), Object.freeze({
  id: 'gemini',
  title: 'The Spinning Spaceship',
  text: 'Two spaceships join together in space. Then they start to spin! Neil stays calm and stops the spin.',
  narration: ["In 1966, Neil and David Scott flew together in space.","Their spacecraft approached another craft in orbit.","The two spacecraft joined together.","Suddenly, they began to spin!","Neil stayed calm as the spacecraft separated.","He worked to stop the spinning.","At last, the spacecraft was steady again."],
}), Object.freeze({
  id: 'moon-trainer',
  title: 'The Flying Bedstead',
  text: 'Neil practises landing on the Moon. The machine tips over! He floats down safely, then goes back to work.',
  narration: ["Neil practised for future Moon landings.","His training machine began to rise.","Up he went above the practice field.","But the machine began to tip!","Neil escaped, and his parachute opened.","He floated down safely as help arrived.","Neil was safe and ready to keep learning."],
}), Object.freeze({
  id: 'launch',
  title: 'Three, Two, One!',
  text: 'Three, two, one, lift-off! Neil, Buzz and Michael ride a giant rocket to the Moon.',
  narration: ["On 16 July 1969, Neil, Buzz and Michael were ready for their journey.","The three astronauts waved before leaving.","Soon they were aboard Apollo 11.","Everyone waited as the countdown began.","Three, two, one: lift-off!","The rocket rose into the sky.","The journey to the Moon had begun."],
}), Object.freeze({
  id: 'eagle',
  title: 'The Eagle Lands',
  text: 'Oh no, big rocks below! Neil steers the Eagle to a smooth place. The Eagle has landed!',
  narration: ["On 20 July 1969, Eagle approached the Moon.","Neil and Buzz were inside the lunar lander.","Below them lay a field of large rocks.","Neil looked for a safer place to land.","Eagle moved toward smoother ground.","Slowly, it descended through the lunar dust.","The Eagle had landed on the Moon!"],
}), Object.freeze({
  id: 'first-step',
  title: 'One Small Step',
  text: 'Neil steps onto the Moon, the first person ever! “That’s one small step for a man, one giant leap for mankind.” Then he helps plant a flag.',
  narration: ["On 20 July 1969, Neil stood at Eagle's doorway.","He began climbing down the ladder.","Carefully, he came closer to the Moon.","He paused at the bottom of the ladder.","Neil stepped onto the Moon: one small step!","A giant leap for humankind; his boots left footprints in the dust.","Neil helped plant a flag on the Moon."],
}), Object.freeze({
  id: 'farm',
  title: 'Good Night, Moon Friend',
  text: 'Back home, Neil becomes a teacher and has a farm. When he looks up, the Moon is still there. What will you explore?',
  narration: ["Years later, Neil lived on a farm and became a teacher.","In our story, he walks over to his students.","He greets them in the evening light.","Neil sends a paper plane into the air.","The little plane circles around the group.","Everyone watches as it comes back.","Neil looks up at the Moon. What will you explore?"],
}), closing]);
export const metadata = Object.freeze({ id: 'armstrong', title: 'Neil Armstrong: First Man on the Moon',
  canvasLabel: 'Neil Armstrong: First Man on the Moon interactive 3D story', scenes });
