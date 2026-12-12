export const metadata = Object.freeze({
  id: 'pinocchio',
  title: 'Pinocchio',
  canvasLabel: '3D woodcarver workshop story scene',
  // Scenes are added one by one as they are built (the full plan has nine).
  scenes: Object.freeze([
    Object.freeze({
      id: 'workshop',
      title: "The Woodcarver's Wish",
      text: "In a little village, an old woodcarver named Geppetto made a puppet out of pine wood. He called him Pinocchio. That night he looked at the stars and wished, 'If only he were a real boy.'",
    }),
    Object.freeze({
      id: 'alive',
      title: 'Pinocchio Comes Alive',
      text: "A star fairy named Stella flew in and touched Pinocchio with her wand. 'Be brave, be kind and tell the truth, and one day you will be a real boy.' Pinocchio jumped up and danced, and Geppetto cried happy tears.",
    }),
    Object.freeze({
      id: 'square',
      title: 'Off to School',
      text: "In the morning, Geppetto sold his only coat to buy Pinocchio a school book. 'Off you go, my boy!' Pinocchio waved goodbye and skipped across the busy village square.",
    }),
  ]),
});
