// THE STORY. Empty on purpose: a story brings its own people, props and camera shots and borrows the place and the rules.
window.STORY = {
  cast: [], shots: [],
  // Everyday life used until a story is written. All of this is invented, not counted from the footage.
  everyday: {
    people: 16,
    kinds: [{ id: 'rickshaw', v: 2.8, len: 2.6, w: 6 }, { id: 'auto', v: 4.5, len: 2.7, w: 2 }, { id: 'car', v: 5, len: 4.2, w: 1 }],
    lanes: [   // traffic keeps left
      { gap: 14, pts: [[-62, 27], [-30, 21.8], [-14, 17.8], [-2, 15.4], [7, 20.5], [17, 27.8], [32, 41], [68, 74]] },
      { gap: 14, pts: [[74, 64], [48, 40], [33, 26], [22, 16.8], [10, 11], [-3, 9], [-15, 9.6], [-30, 11.8], [-62, 17.3]] },
      { gap: 26, pts: [[-26, -25], [-14, -11.2], [-8.4, -3.8], [-6, 1], [-9, 6.4], [-18, 8.6], [-34, 11.6], [-62, 16.4]] }
    ],
    paths: [
      { cross: 1, pts: [[6, 21.4], [4, 15], [1.5, 9], [-0.5, 2.5]] }, { cross: 1, pts: [[-13, 20.7], [-11, 14], [-9.5, 7], [-7.5, 2.4]] },
      { pts: [[-16, 21.9], [-4, 18.6], [1.8, 17.2], [8, 23], [20, 34], [34, 47]] }, { cross: 1, pts: [[-1, 1], [-7, -2.6], [-12.4, -9.8], [-20, -19]] }, { pts: [[6, 2.8], [13, 7.4], [22, 11], [32, 18.6]] }
    ]
  }
};
