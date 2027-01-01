// THE PLACE. Only facts about where things stand. No movement, no story.
// Metres. x,y on the ground (x points roughly south, y roughly east), z up. Origin: the south side of the corner.
// src: m = measured from the footage, e = estimated from it, i = invented to fill a gap.
// New footage = add or correct entries here; rules.js and story.js don't change.
window.PLACE = {
  city: { lat: 23.8, lon: 0, utc: -6.4 / 240, northAngle: 180.8 },   // longitude moved to 0 on purpose, with the clock moved by the same amount: the same sun, without saying where
  ground: { z: 0, src: 'm' },
  buildings: [
    { id: 'blue', name: 'Blue glass building', src: 'm', h: 26, style: 'glass', floors: [4.3, 7.4, 10.5, 13.7, 16.9, 20, 23.1],
      poly: [[-17, 24], [1.1, 18.8], [4.2, 22.2], [3.4, 33], [-13.2, 37]], note: 'Front width, floor lines and height measured. How deep it goes back is invented.' },
    { id: 'net', name: 'Building under blue net', src: 'e', h: 24.5, style: 'net', poly: [[-34.9, 27.5], [-17.6, 24.2], [-14, 37], [-31.5, 40.5]], note: 'Height and near corner measured, far end estimated.' },
    { id: 'orange', name: 'Mustard and orange flats', src: 'm', h: 20.2, style: 'flats', floors: [4.7, 7.9, 11, 14.1, 17.3], poly: [[4.8, 22.8], [15.5, 32.8], [7.5, 41.5], [3.8, 34]], note: 'Front line, floor lines and height measured.' },
    { id: 'white', name: 'White office', src: 'm', h: 21, style: 'white', floors: [4.3, 7.4, 10.5, 13.6, 16.7], poly: [[15.7, 33], [23.4, 40.2], [15.3, 48.9], [7.7, 41.7]], note: 'Front measured, height from one view.' },
    { id: 'curve', name: 'Flats with curved balconies', src: 'm', h: 19, style: 'balcony', floors: [3.6, 6.7, 9.8, 12.9, 16], poly: [[23.8, 40.5], [33.1, 49.1], [25, 57.9], [15.7, 49.3]], note: 'Front measured, height from one view.' },
    { id: 'r4', name: 'Next flats', src: 'e', h: 20, style: 'balcony', floors: [3.6, 6.7, 9.8, 12.9, 16], poly: [[33.5, 49.5], [42.5, 57.8], [34.4, 66.6], [25.4, 58.3]], note: 'Seen at a sharp angle, so the depth is loose.' },
    { id: 'r5', name: 'Row continues', src: 'i', h: 17, style: 'white', floors: [3.6, 6.7, 9.8, 12.9], poly: [[43, 58.3], [62, 75.9], [54, 84.7], [35, 67.1]], note: 'Invented, to close the street.' },
    { id: 'sky', name: 'Painted sky block', src: 'm', h: 4.2, style: 'sky', poly: [[-9.2, 0.3], [-12.2, 2], [-16.6, -4], [-13, -5.8]], note: 'Corner found to about 10 cm between four views.' },
    { id: 'shops', name: 'Low shops', src: 'e', h: 3.3, style: 'shed', poly: [[-12.6, 1.2], [-20.5, 1.9], [-21.3, -2], [-15.3, -2.6]], note: 'Front line good to about 2 m, depth estimated.' },
    { id: 'pink', name: 'Pink house', src: 'e', h: 12.8, style: 'pink', floors: [3.4, 6.5, 9.6], poly: [[-38.5, -9], [-35.5, 4], [-47, 6.5], [-50, -6.5]], note: 'Direction and height measured, footprint estimated.' },
    { id: 'lilac', name: 'Lilac flats', src: 'e', h: 12.5, style: 'lilac', floors: [3.2, 6.3, 9.4], poly: [[-22, -19], [-28.5, -7.8], [-36.5, -12.5], [-30, -23.6]], note: 'Only a direction and a height angle; distance assumed.' },
    { id: 'whitefar', name: 'White towers behind', src: 'e', h: 31, style: 'white', floors: [4, 7.1, 10.2, 13.3, 16.4, 19.5, 22.6, 25.7], poly: [[-62, -30], [-66, -1], [-80, -3], [-76, -32]], note: 'Only a direction and a height angle; distance assumed.' },
    { id: 'frame', name: 'Unfinished tower', src: 'e', h: 25, style: 'frame', floors: [3, 6, 9, 12, 15, 18, 21], poly: [[-54, 32], [-52, 41], [-62, 43], [-64, 34]], note: 'Only a direction and a height angle; distance assumed.' },
    { id: 'tower1', name: 'Big ribbed tower', src: 'e', h: 52, style: 'rib', poly: [[74, 42], [80, 3], [108, 8], [102, 48]], note: 'Top is out of frame and it is lost in haze; distance and height are guesses.' },
    { id: 'tower2', name: 'Grey tower', src: 'e', h: 36, style: 'rib', poly: [[92, 62], [98, 46], [122, 56], [116, 73]], note: 'Direction measured, distance guessed.' }
  ],
  walls: [
    { name: 'Lane wall', src: 'm', pts: [[-3.5, -3], [-9.8, -12.3], [-20, -27]], h: 2.6, style: 'cream' },
    { name: 'Striped wall', src: 'e', pts: [[3.6, -1.6], [9.7, 1.6], [15.6, 5.4]], h: 1.9, style: 'drop' },
    { name: 'Garden net fence', src: 'e', pts: [[17, 6.5], [30, 15.5], [48, 31]], h: 1.3, style: 'net' },
    { name: 'Fence past the shops', src: 'e', pts: [[-21, 2.4], [-58, 11.5]], h: 2, style: 'tin' }
  ],
  roads: [   // kerb to kerb, drawn as flat strips
    { name: 'East arm', src: 'e', line: [[1, 11], [24.5, 25.6], [70, 67.5]], w: 21 },
    { name: 'West arm', src: 'e', line: [[6, 10.5], [-16, 13.2], [-62, 21.3]], w: 15 },
    { name: 'Side lane', src: 'e', line: [[-4, 3], [-8.2, -3.6], [-14.2, -11.4], [-27, -26]], w: 4.6 }
  ],
  medians: [
    { src: 'm', line: [[-15.2, 13.4], [-60, 21.3]], w: 2 },
    { src: 'm', line: [[23.1, 24], [69, 66.5]], w: 2.4 }
  ],
  poles: [
    { at: [0.3, 19.4], h: 10.8, src: 'm', id: 'p1' }, { at: [3.1, 20.2], h: 11.5, src: 'm', id: 'p2' },
    { at: [4.8, 1.9], h: 11, src: 'e', id: 'p3' }, { at: [-24, 4.6], h: 9, src: 'i', id: 'p4' }, { at: [22, 36], h: 10, src: 'i', id: 'p5' }, { at: [-36, 23], h: 9.5, src: 'i', id: 'p6' }
  ],
  wires: [['p1', 'p2'], ['p1', 'p3'], ['p3', 'p4'], ['p2', 'p5'], ['p1', 'p6'], ['p3', 'p2']],
  lamps: [{ at: [-14.9, 13.5], h: 8, src: 'm' }],
  trees: [
    { at: [26.4, 27.5], h: 13, r: 4.6, src: 'm' }, { at: [35, 35.6], h: 10, r: 3.6, src: 'e' }, { at: [44, 44], h: 10, r: 3.6, src: 'i' }, { at: [54, 53], h: 10, r: 3.6, src: 'i' },
    { at: [-20, 14.3], h: 9, r: 3.2, src: 'e' }, { at: [-26, 15.3], h: 9.5, r: 3.4, src: 'e' }, { at: [-33, 16.6], h: 9, r: 3.2, src: 'i' }, { at: [-41, 18], h: 9, r: 3.2, src: 'i' },
    { at: [9, -4.5], h: 8.5, r: 3.6, src: 'e' }, { at: [14, -1], h: 7.5, r: 3, src: 'e' }, { at: [33, 13], h: 6.5, r: 4, src: 'e' }, { at: [41, 20], h: 6, r: 3.6, src: 'e' }, { at: [-27, 2], h: 7, r: 2.8, src: 'e' }
  ],
  stall: { at: [1.5, -2.9], rot: 195, w: 4.2, d: 2.6, h: 2.6, src: 'e' },
  sand: { at: [11.5, 4], r: 2.2, src: 'e' },
  dog: { at: [-9.8, 2.8], src: 'm' },
  stand: [[20, 11], [22.4, 12.8], [24.8, 14.5], [27.2, 16.3]]      // where rickshaws wait, estimated
};
