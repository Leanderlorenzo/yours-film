// How he lies, sits, points and stands. Angles are degrees on the sheet: 0 right, 90 down, 180 left, 270 (or -90) up.
// Every pose is made for somebody whose face looks right; mirror() turns them round.
export const POSE = {
  // on the back, head to the left, one knee up and the other leg laid across it: nothing to do, and fine with it
  back: { face: 1, sp: [181, 177], nk: 172, hd: 168, aN: [8, -38, -20], aF: [186, 176, 170], lN: [-62, 74, 0], lF: [-50, -8, -78], order: ['aF', 'T', 'neck', 'head', 'lN', 'lF', 'aN'] },
  // on the belly, head to the right, chin in one hand, calves in the air
  belly: { face: 1, sp: [-4, -24], nk: -50, hd: -66, aN: [80, -74, -70], aF: [58, 4, 0], lN: [180, -74, -150], lF: [181, -104, -172], order: ['lF', 'aF', 'T', 'lN', 'neck', 'head', 'aN'] },
  // the same, and one arm goes out: there
  point: { face: 1, sp: [-5, -28], nk: -46, hd: -58, aN: [-27, -27, -27], aF: [72, 2, 0], lN: [180, -70, -150], lF: [181, -110, -172], order: ['lF', 'aF', 'T', 'lN', 'neck', 'head', 'aN'], hand: { N: 'point' } },
  // on all fours, going there
  crawl: { face: 1, sp: [7, 3], nk: -30, hd: -50, aN: [82, 94, 12], aF: [102, 86, 12], lN: [104, 178, 172], lF: [76, 176, 172], order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'] },
  // flat out, chin on both fists, as near to it as he can get
  nose: { face: 1, sp: [-3, -17], nk: -40, hd: -74, aN: [66, -80, -80], aF: [60, -72, -72], lN: [180, -60, -140], lF: [181, -118, -176], order: ['lF', 'aF', 'T', 'lN', 'neck', 'head', 'aN'] },
  // blown over backwards: shoulders on the floor, everything else in the air
  bowled: { face: 1, sp: [-134, -140], nk: -152, hd: -176, aN: [-98, -76, -70], aF: [-150, -118, -110], lN: [-42, -54, -140], lF: [-18, -30, -116], order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'] },
  // sitting, leaning back on the hands, head tipped all the way back
  sit: { face: 1, sp: [-102, -98], nk: -112, hd: -158, aN: [118, 98, 170], aF: [128, 104, 170], lN: [-24, 38, -72], lF: [-8, 22, -76], order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'] },
  // standing, looking up
  stand: { face: 1, sp: [-90, -90], nk: -92, hd: -128, aN: [96, 86, 90], aF: [84, 92, 90], lN: [86, 92, 0], lF: [96, 90, 0] },
  // standing with the flower held like a staff
  hold: { face: 1, sp: [-90, -92], nk: -86, hd: -84, aN: [40, -52, -70], aF: [88, 96, 90], lN: [84, 92, 0], lF: [98, 90, 0] },
  // kneeling, holding it out
  give: { face: 1, sp: [-88, -80], nk: -78, hd: -82, aN: [-8, -3, 0], aF: [10, 5, 0], lN: [-6, 90, 0], lF: [98, 178, 174], order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'] },
  // ---- the second storyboard
  // on the belly on both forearms, head tipped back: something is up there
  lookup: { face: 1, sp: [-5, -30], nk: -70, hd: -112, aN: [78, 2, 0], aF: [64, 4, 0], lN: [180, -74, -150], lF: [181, -104, -172], order: ['lF', 'aF', 'T', 'lN', 'neck', 'head', 'aN'] },
  // it has landed: flat, and everything that can goes up
  squash: { face: 1, sp: [5, -4], nk: 6, hd: 0, aN: [-66, -98, -90], aF: [-122, -82, -90], lN: [-104, -84, -60], lF: [-78, -96, -120], order: ['lF', 'aF', 'T', 'lN', 'aN', 'neck', 'head'] },
  // sitting with the legs out, both hands up in front of the face
  sitlook: { face: 1, sp: [-96, -90], nk: -82, hd: -78, aN: [-26, -58, -50], aF: [-10, -46, -40], lN: [-8, 22, -70], lF: [5, 13, -74], order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'] },
  // lying as near as he can, one hand at the mouth with something in it
  talk: { face: 1, sp: [-3, -17], nk: -40, hd: -70, aN: [50, -66, -60], aF: [60, -72, -72], lN: [180, -60, -140], lF: [181, -118, -176], order: ['lF', 'aF', 'T', 'lN', 'neck', 'head', 'aN'] },
  // pressed together like a spring before it goes
  crouch: { face: 1, sp: [-74, -46], nk: -22, hd: -6, aN: [60, 2, 0], aF: [70, 18, 0], lN: [-36, 98, 0], lF: [-22, 94, 0], order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'] },
  // running, both feet off the ground
  run: { face: 1, sp: [-60, -54], nk: -44, hd: -36, aN: [150, 196, 190], aF: [-28, -64, -60], lN: [-14, 58, 0], lF: [148, 186, 250], order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'] },
  // both hands flat against something upright
  lean: { face: 1, sp: [-82, -76], nk: -66, hd: -58, aN: [-24, -8, -82], aF: [-4, 6, -82], lN: [102, 98, 0], lF: [116, 104, 0] },
  // holding it to the chest: mine
  hug: { face: 1, sp: [-90, -92], nk: -98, hd: -108, aN: [66, -62, -150], aF: [72, -48, -140], lN: [86, 92, 0], lF: [96, 90, 0] },
  // down for the run-up, the thing held out in front like a ram
  ready: { face: 1, sp: [-38, -24], nk: -8, hd: 8, aN: [18, 4, 0], aF: [30, 10, 0], lN: [-42, 112, 10], lF: [150, 112, 20], order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'] },
  // an arrow
  ram: { face: 1, sp: [-7, -3], nk: 0, hd: 4, aN: [-3, -1, 0], aF: [5, 2, 0], lN: [176, 180, 180], lF: [185, 179, 180], order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'] },
  // leaning back and letting it out
  mic: { face: 1, sp: [-98, -108], nk: -118, hd: -138, aN: [-58, -128, -150], aF: [-150, -104, -90], lN: [78, 100, 0], lF: [112, 84, 0] },
  // one leg up, both arms anywhere
  dance: { face: 1, sp: [-84, -100], nk: -80, hd: -62, aN: [-140, -62, -20], aF: [-18, -112, -160], lN: [88, 96, 0], lF: [-8, 44, -30], order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'] },
  // a hand at the mouth, calling
  shout: { face: 1, sp: [-84, -70], nk: -56, hd: -48, aN: [-48, -112, -120], aF: [100, 80, 90], lN: [96, 92, 0], lF: [110, 98, 0] },
}
export const mirror = p => { const m = a => 180 - a, o = { ...p, face: -(p.face ?? 1), sp: p.sp.map(m), nk: m(p.nk), hd: m(p.hd) }; for (const s of ['aN', 'aF', 'lN', 'lF']) if (p[s]) o[s] = p[s].map(m); return o }
export const pose = (name, at, more = {}) => ({ ...POSE[name], ...at, ...more })
