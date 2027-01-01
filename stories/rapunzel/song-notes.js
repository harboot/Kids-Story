import { addGroup } from '../../core/geometry.js';

/** Bright song notes (scenes 3, 7 and 9), one group each: the scene moves them. */
export function addSongNotes(THREE, scene, { mesh, round, box }, count) {
  const inks = [0xe0559a, 0x7a5ae0, 0xf2b630].map(color => new THREE.MeshBasicMaterial({ color }));
  return Array.from({ length: count }, (_, i) => {
    const note = addGroup(THREE, scene, 'Song note'), ink = inks[i % 3];
    mesh(round, ink, 0, 0, 0, .11, .09, .07, note);
    mesh(box, ink, .09, .2, 0, .025, .4, .025, note);
    mesh(box, ink, .15, .37, 0, .12, .04, .025, note).rotation.z = -.5;
    return note;
  });
}
