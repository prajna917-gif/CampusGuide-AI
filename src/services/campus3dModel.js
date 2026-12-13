// Exact Campus Building 3D geometry, rooms, and isometric/2D canvas renderer
// Ported from Campus Building 3D.html with lifecycle cleanup and resize fixes.

export const CX = 60;
export const CY = 26;
export const LANE = 24;
export const FH = 9;
export const WH = 7.8;

export const FN = ["Ground", "First", "Second", "Third"];

export const CATC = {
  cls: [59, 130, 246],
  lab: [20, 184, 166],
  dep: [168, 85, 247],
  adm: [245, 158, 11],
  pub: [236, 72, 153],
  fac: [100, 116, 139],
};

export const TCAT = {
  a: "pub",
  b: "pub",
  m: "pub",
  c: "cls",
  l: "lab",
  d: "dep",
  h: "dep",
  p: "adm",
  o: "adm",
  g: "adm",
  w: "fac",
  s: "fac",
  x: "fac",
  v: "fac",
  e: "fac",
};

export const CATN = {
  cls: "Classroom",
  lab: "Lab",
  dep: "Department / HOD",
  adm: "Office / admin",
  pub: "Public space",
  fac: "Facility",
};

const GL = {
  a: "p",
  b: "b",
  m: "p",
  c: "c",
  l: "l",
  d: "d",
  h: "d",
  p: "d",
  o: "o",
  g: "p",
  w: "w",
  s: "st",
  x: "x",
  v: "r",
  e: "r",
};

export const FD = [
  {
    y1: 37,
    spans: [39, 83],
    ends: "L",
    back: [
      ["Auditorium", "Auditorium", "a", 27.7],
      ["Principal", "Principal Office Chamber", "p", 13.3],
      ["Office", "Office", "o", 13.8],
      ["Staircase", "Staircase", "s", 9.3],
      ["Exam", "Exam Section", "o", 15.6],
      ["Accounts", "Account Section", "o", 14.1],
      ["Library", "Library", "b", 25.5],
    ],
    front: [
      ["Admission", "Student Admission", "g", 39, 54.5],
      ["Tap Cell", "Tap Cell", "g", 65, 83],
    ],
  },
  {
    y1: 45,
    spans: [24.7, 97.7],
    ends: "LR",
    back: [
      ["ECE HOD", "ECE HOD", "h", 9.9],
      ["ECE Lab", "ECE Lab", "l", 12.2],
      ["CSE Lab", "CSE Lab", "l", 11.2],
      ["CSE HOD", "CSE HOD", "h", 13.5],
      ["Staircase", "Staircase", "s", 30],
      ["301", "Classroom 301", "c", 8.9],
      ["302", "Classroom 302", "c", 10.9],
      ["303", "Classroom 303", "c", 5.7],
      ["CAD Lab", "CAD Lab", "l", 7.2],
      ["Link", "Passage to other block", "x", 4.2],
      ["Faculty Chamber", "Faculty Chamber", "o", 6.5],
    ],
    front: [
      ["Dean HOD", "Dean HOD", "h", 24.7, 39],
      ["Balcony", "Balcony", "v", 39, 80],
      ["Faculty", "Faculty", "o", 80, 97.7],
    ],
  },
  {
    y1: 45,
    spans: [25, 96],
    ends: "LR",
    back: [
      ["Physics Lab", "Physics Lab", "l", 16.2],
      ["ECE Lab", "ECE Lab", "l", 15.7],
      ["CSE Mega Lab", "CSE Mega Lab", "l", 15.6],
      ["Staircase", "Staircase", "s", 27.8],
      ["401", "Classroom 401", "c", 5.7],
      ["402", "Classroom 402", "c", 8.4],
      ["403", "Classroom 403", "c", 6.8],
      ["404", "Classroom 404", "c", 8.4],
      ["405", "Classroom 405", "c", 7.2],
      ["406", "Classroom 406", "c", 7.6],
    ],
    front: [
      ["HOD ECE", "HOD ECE", "h", 25, 37],
      ["Power Supply", "Lab Power Supply", "l", 37, 86.6],
      ["HOD AIML", "HOD AIML", "h", 86.6, 96],
    ],
  },
  {
    y1: 43,
    spans: [30.7, 82.2],
    ends: "R",
    back: [
      ["Chemistry Dept", "Chemistry Department", "d", 16],
      ["Faculty Room", "Faculty Room (Cabin)", "o", 17.6],
      ["Seminar Room", "Seminar Room", "m", 12.2],
      ["Staircase", "Staircase", "s", 30],
      ["501", "Classroom 501", "c", 6.4],
      ["502", "Classroom 502", "c", 8.3],
      ["503", "Classroom 503", "c", 8],
      ["504", "Classroom 504", "c", 8.3],
      ["506", "Classroom 506", "c", 6.1],
      ["Wash Room", "Wash Room", "w", 5.1],
    ],
    front: [
      ["Maths Dept", "Maths Department", "d", 30.7, 45.4],
      ["Cabin", "Cabin", "o", 45.4, 65.9],
      ["ECE Dept", "ECE Department", "d", 65.9, 82.2],
    ],
  },
];

export const ROOMS = [];
FD.forEach((fd, f) => {
  let tot = 0;
  let x = 2;
  fd.back.forEach((s) => {
    tot += s[3];
  });
  fd.back.forEach((s, idx) => {
    const w = (s[3] * 116) / tot;
    ROOMS.push({
      id: `f${f}-b-${idx}-${s[0]}`,
      f,
      x0: x,
      x1: x + w,
      y0: 2,
      y1: 20,
      s: s[0],
      n: s[1],
      t: s[2],
      cx: x + w / 2,
      cy: 11,
      back: true,
    });
    x += w;
  });
  fd.front.forEach((s, idx) => {
    ROOMS.push({
      id: `f${f}-f-${idx}-${s[0]}`,
      f,
      x0: s[3],
      x1: s[4],
      y0: 28,
      y1: fd.y1,
      s: s[0],
      n: s[1],
      t: s[2],
      cx: (s[3] + s[4]) / 2,
      cy: (28 + fd.y1) / 2,
      back: false,
    });
  });
});
ROOMS.push({
  id: "f0-entrance",
  f: 0,
  x0: 54.5,
  x1: 65,
  y0: 37,
  y1: 44,
  s: "Entrance",
  n: "Entrance",
  t: "e",
  cx: 59.75,
  cy: 41,
  nofloor: true,
});

export function findRoomByParam(raw) {
  if (!raw) return null;
  const cleaned = String(raw)
    .trim()
    .replace(/^r_/i, "")
    .replace(/[_-]+/g, " ")
    .toLowerCase();
  if (!cleaned) return null;
  return (
    ROOMS.find((r) => r.s.toLowerCase() === cleaned || r.n.toLowerCase() === cleaned) ||
    ROOMS.find((r) => r.n.toLowerCase().includes(cleaned) || r.s.toLowerCase().includes(cleaned)) ||
    null
  );
}

/* ---------- geometry ---------- */
const FL = [[], [], [], []];
const SLB = [[], [], [], []];
const ROOF = [];
const WT = [92, 96, 106];
const WS = [214, 204, 182];
const PT = [226, 128, 116];
const PS = [200, 98, 90];
const SS = [203, 102, 94];
const SF = [226, 214, 194];
const FU = { fur: true };
const BC = [238, 228, 206];
const BS = [200, 186, 160];

function B(f, x0, y0, x1, y1, z0, z1, top, side, o) {
  o = o || {};
  FL[f].push({
    k: "b",
    x0,
    y0,
    x1,
    y1,
    z0,
    z1,
    top,
    side,
    zb: o.zb,
    only: o.only,
    fur: o.fur,
    cut: o.cut,
    o: o.o,
    cx: (x0 + x1) / 2,
    cy: (y0 + y1) / 2,
  });
}

function wall(f, ax, ay, bx, by, th, hp, o, cut) {
  const op = { zb: WH, o, cut };
  if (ay === by) {
    for (let s = ax; s < bx - 0.01; s += 8) {
      const e = Math.min(bx, s + 8);
      B(f, s, ay - th / 2, e, ay + th / 2, 0, hp, WT, WS, op);
    }
  } else {
    for (let s = ay; s < by - 0.01; s += 8) {
      const e = Math.min(by, s + 8);
      B(f, ax - th / 2, s, ax + th / 2, e, 0, hp, WT, WS, op);
    }
  }
}

function Wd(f, x0, y0, x1, y1, z0, z1) {
  B(f, x0, y0, x1, y1, z0, z1, [226, 186, 124], [178, 130, 72], FU);
}
function Ch(f, x0, y0, x1, y1) {
  B(f, x0, y0, x1, y1, 0, 0.8, [170, 118, 70], [122, 82, 46], FU);
}
function Dk(f, x0, y0, x1, y1, z0, z1) {
  B(f, x0, y0, x1, y1, z0, z1, [58, 64, 74], [34, 38, 46], FU);
}
function Cb(f, x0, y0, x1, y1, z1) {
  B(f, x0, y0, x1, y1, 0, z1, [200, 200, 206], [150, 150, 160], FU);
}
function bal(f, x0, y0, x1, y1, hp, hb) {
  FL[f].push({ k: "bal", x0, y0, x1, y1, hp, hb, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 });
}
function pil(f, x, y, z0) {
  B(f, x - 0.9, y - 0.9, x + 0.9, y + 0.9, z0, 4.5, PT, PS, { zb: WH, cut: true, o: [0, 1] });
}
function pillRow(f, xa, xb, y, gap, z0, nobal) {
  const n = Math.max(1, Math.round((xb - xa) / gap));
  let p = null;
  for (let i = 0; i <= n; i++) {
    const x = xa + (i * (xb - xa)) / n;
    pil(f, x, y, z0);
    if (p !== null && !nobal) bal(f, p + 0.9, y, x - 0.9, y, 1.2, 2.6);
    p = x;
  }
}
function Pl(f, x, y, z, s, fur) {
  FL[f].push({ k: "p", x, y, z: z || 0, s: s || 1, fur, cx: x, cy: y });
}
function win(f, x0, x1, y, z0, z1) {
  if (x1 - x0 < 1.2) return;
  B(f, x0, y, x1, y + 0.3, z0, z1, [52, 64, 82], [34, 44, 58], { only: "b" });
}
function flight(f, xa, xb, ys, n) {
  for (let i = 0; i < n; i++) {
    B(
      f,
      xa,
      ys - 1.5 * (i + 1),
      xb,
      ys - 1.5 * i,
      0,
      Math.min(4.4, (i + 1) * 0.4),
      i % 2 ? [214, 208, 194] : [236, 230, 216],
      [176, 168, 148],
      FU,
    );
  }
}

function furn(r) {
  const f = r.f;
  const w = r.x1 - r.x0;
  const y0 = r.y0;
  const D = r.y1 - r.y0;
  const t = r.t;

  if (t === "a") {
    B(f, r.x0 + 1, y0 + 0.4, r.x1 - 1, y0 + 5, 0, 1.2, [120, 84, 56], [84, 58, 38], FU);
    Dk(f, r.cx - 0.7, y0 + 2, r.cx + 0.7, y0 + 3.2, 1.2, 2.4);
    const ys = [y0 + 8, y0 + 11, y0 + 14, y0 + 17];
    const n = Math.floor((w - 3) / 2.3);
    const sp = (w - 2) / n;
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < n; i++) {
        const x = r.x0 + 1 + sp * (i + 0.5);
        if (Math.abs(x - r.cx) < 1.2) continue;
        B(f, x - 0.8, ys[j] - 0.6, x + 0.8, ys[j] + 0.6, 0, 1.1, [176, 48, 60], [116, 30, 40], FU);
      }
    }
  } else if (t === "p") {
    Cb(f, r.x0 + 1, y0 + 0.4, r.x1 - 1, y0 + 1.8, 3);
    Wd(f, r.cx - 3.2, y0 + 5, r.cx + 3.2, y0 + 8.5, 0, 1.3);
    Dk(f, r.cx - 0.8, y0 + 5.8, r.cx + 0.8, y0 + 6.8, 1.3, 2);
    Ch(f, r.cx - 0.8, y0 + 3, r.cx + 0.8, y0 + 4.2);
    Ch(f, r.cx - 3, y0 + 10, r.cx - 1.4, y0 + 11.2);
    Ch(f, r.cx + 1.4, y0 + 10, r.cx + 3, y0 + 11.2);
    B(f, r.x0 + 1, y0 + 13, r.x0 + 3, y0 + 17, 0, 1.1, [70, 74, 82], [44, 48, 56], FU);
  } else if (t === "o" || t === "d") {
    Cb(f, r.x0 + 1, y0 + 0.4, r.x1 - 1, y0 + 1.8, 2.8);
    const ys = D > 12 ? [y0 + 6, y0 + 10.5, y0 + 15] : [y0 + 5, y0 + 9];
    const n = Math.max(1, Math.floor((w - 1.6) / 4));
    const sp = (w - 1.6) / n;
    for (let j = 0; j < ys.length; j++) {
      for (let i = 0; i < n; i++) {
        const x = r.x0 + 0.8 + sp * (i + 0.5);
        Wd(f, x - 1.5, ys[j] - 0.8, x + 1.5, ys[j] + 0.8, 0, 1.1);
        Dk(f, x - 0.5, ys[j] - 0.4, x + 0.5, ys[j] + 0.2, 1.1, 1.9);
        Ch(f, x - 0.6, ys[j] + 1.2, x + 0.6, ys[j] + 2.2);
      }
    }
  } else if (t === "h") {
    Cb(f, r.x0 + 0.8, y0 + 0.4, r.x1 - 0.8, y0 + 1.6, 2.8);
    const dy = y0 + Math.min(7, D * 0.4);
    Wd(f, r.cx - 2.2, dy, r.cx + 2.2, dy + 2.2, 0, 1.3);
    Dk(f, r.cx - 0.6, dy + 0.4, r.cx + 0.6, dy + 1.2, 1.3, 2);
    Ch(f, r.cx - 0.6, dy - 1.6, r.cx + 0.6, dy - 0.4);
    Ch(f, r.cx - 1.8, dy + 3.2, r.cx - 0.6, dy + 4.4);
    Ch(f, r.cx + 0.6, dy + 3.2, r.cx + 1.8, dy + 4.4);
  } else if (t === "g") {
    B(f, r.x0 + 1, y0 + 2, r.x1 - 1, y0 + 3.8, 0, 1.3, [240, 232, 216], [196, 180, 148], FU);
    const n = Math.max(1, Math.floor((w - 2) / 5));
    const sp = (w - 2) / n;
    for (let i = 0; i < n; i++) {
      const x = r.x0 + 1 + sp * (i + 0.5);
      Wd(f, x - 1.4, y0 + 5.6, x + 1.4, y0 + 7.2, 0, 1.1);
      Dk(f, x - 0.5, y0 + 6, x + 0.5, y0 + 6.6, 1.1, 1.9);
      Ch(f, x - 0.6, y0 + 7.8, x + 0.6, y0 + 8.8);
    }
  } else if (t === "b") {
    B(f, r.x0 + 1, y0 + 0.4, r.x1 - 1, y0 + 2, 0, 4.2, [122, 86, 52], [86, 60, 36], FU);
    [y0 + 6, y0 + 10.5].forEach((yy) => {
      for (let x = r.x0 + 2; x < r.x1 - 8; x += 9.5) {
        B(f, x, yy, x + 7.5, yy + 1.2, 0, 3.4, [122, 86, 52], [86, 60, 36], FU);
        B(f, x, yy + 1.2, x + 7.5, yy + 1.5, 0, 3.4, [196, 90, 70], [140, 60, 46], FU);
      }
    });
    for (let x = r.x0 + 4; x < r.x1 - 6; x += 11) {
      Wd(f, x, y0 + 14.5, x + 6, y0 + 17, 0, 1.1);
      Ch(f, x + 0.8, y0 + 13, x + 2, y0 + 14.2);
      Ch(f, x + 4, y0 + 13, x + 5.2, y0 + 14.2);
    }
  } else if (t === "c") {
    B(f, r.x0 + 1.2, y0 + 0.4, r.x1 - 1.2, y0 + 1, 1.2, 3.6, [44, 84, 70], [70, 110, 94], FU);
    Wd(f, r.cx - 2, y0 + 3, r.cx + 2, y0 + 4.6, 0, 1.3);
    const n = Math.max(1, Math.floor((w - 1.6) / 3));
    const sp = (w - 1.6) / n;
    const ys = [y0 + 7, y0 + 10.5, y0 + 14];
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < n; i++) {
        const x = r.x0 + 0.8 + sp * (i + 0.5);
        Wd(f, x - 1.1, ys[j] - 0.7, x + 1.1, ys[j] + 0.7, 0, 1.1);
        Ch(f, x - 0.6, ys[j] + 1, x + 0.6, ys[j] + 2);
      }
    }
  } else if (t === "l") {
    const ys = D > 12 ? [y0 + 5, y0 + 10.5] : [y0 + 4, y0 + 9];
    ys.forEach((yy) => {
      B(f, r.x0 + 1.2, yy, r.x1 - 1.2, yy + 2.4, 0, 1.3, [196, 232, 228], [120, 170, 166], FU);
      for (let x = r.x0 + 2.4; x < r.x1 - 2; x += 3) {
        Dk(f, x - 0.6, yy + 0.6, x + 0.6, yy + 1.6, 1.3, 2.2);
        Ch(f, x - 0.5, yy + 3, x + 0.5, yy + 4);
      }
    });
  } else if (t === "m") {
    B(f, r.x0 + 1.2, y0 + 0.4, r.x1 - 1.2, y0 + 1, 1.2, 4.2, [235, 235, 240], [170, 170, 180], FU);
    const n = Math.max(2, Math.floor((w - 2) / 1.7));
    const sp = (w - 2) / n;
    [y0 + 5, y0 + 8, y0 + 11, y0 + 14].forEach((yy) => {
      for (let i = 0; i < n; i++) {
        const x = r.x0 + 1 + sp * (i + 0.5);
        B(f, x - 0.6, yy - 0.5, x + 0.6, yy + 0.5, 0, 1, [70, 110, 170], [44, 74, 120], FU);
      }
    });
  } else if (t === "w") {
    const n = 2;
    for (let i = 0; i <= n; i++) {
      B(
        f,
        r.x0 + 0.8 + ((w - 1.6) * i) / n - 0.15,
        y0,
        r.x0 + 0.8 + ((w - 1.6) * i) / n + 0.15,
        y0 + 5,
        0,
        3.2,
        [236, 238, 242],
        [190, 194, 204],
        FU,
      );
    }
    for (let i = 0; i < n; i++) {
      B(
        f,
        r.x0 + 0.8 + ((w - 1.6) * (i + 0.5)) / n - 0.8,
        y0 + 2.2,
        r.x0 + 0.8 + ((w - 1.6) * (i + 0.5)) / n + 0.8,
        y0 + 4,
        0,
        0.9,
        [250, 250, 252],
        [200, 204, 212],
        FU,
      );
    }
    B(f, r.x0 + 0.8, y0 + 11, r.x1 - 0.8, y0 + 12.6, 0, 1.3, [236, 238, 242], [190, 194, 204], FU);
  } else if (t === "v") {
    [y0 + 5, y0 + 8.5, y0 + 12].forEach((yy) => {
      B(f, r.x0 + 1.4, yy, r.x0 + 3.4, yy + 2, 0, 1, [96, 160, 100], [70, 120, 74], FU);
      B(f, r.x1 - 3.4, yy, r.x1 - 1.4, yy + 2, 0, 1, [96, 160, 100], [70, 120, 74], FU);
    });
  } else if (t === "s") {
    if (w < 15) {
      flight(f, r.x0 + 0.8, r.x1 - 0.8, 19.5, 11);
    } else {
      const fw = Math.min(8, (w - 4) / 3);
      flight(f, r.x0 + 1, r.x0 + 1 + fw, 19.5, 11);
      flight(f, r.cx - fw / 2, r.cx + fw / 2, 19.5, 11);
      flight(f, r.x1 - 1 - fw, r.x1 - 1, 19.5, 11);
    }
  }
}

function buildFloor(f) {
  const fd = FD[f];
  const sp = fd.spans;
  const y1 = fd.y1;
  const edges = {};
  const fe = {};

  wall(f, 0, 1, 120, 1, 2, 6, [0, -1], true);
  wall(f, 1, 2, 1, 28.9, 2, 6, [-1, 0], true);
  wall(f, 119, 2, 119, 28.9, 2, 6, [1, 0], true);

  ROOMS.forEach((r) => {
    if (r.f !== f || r.t === "e") return;
    if (r.back) {
      edges[r.x0.toFixed(2)] = 1;
      edges[r.x1.toFixed(2)] = 1;
      if (r.t !== "s") {
        wall(f, r.x0, 20, r.cx - 2, 20, 1, 2.2);
        wall(f, r.cx + 2, 20, r.x1, 20, 1, 2.2);
        win(f, r.x0 + 1, r.cx - 2.6, 20.5, 2, 5.8);
        win(f, r.cx + 2.6, r.x1 - 1, 20.5, 2, 5.8);
      }
      furn(r);
    } else {
      fe[r.x0.toFixed(2)] = 1;
      fe[r.x1.toFixed(2)] = 1;
      if (r.t !== "v") {
        wall(f, r.x0, 28, r.cx - 2, 28, 1.5, 4.5);
        wall(f, r.cx + 2, 28, r.x1, 28, 1.5, 4.5);
        wall(f, r.x0, r.y1, r.x1, r.y1, 1.5, 6, [0, 1], true);
        if (r.x1 - r.x0 > 14) {
          win(f, r.x0 + 1.5, r.cx - 1, r.y1 + 0.8, 2, 5.8);
          win(f, r.cx + 1, r.x1 - 1.5, r.y1 + 0.8, 2, 5.8);
        } else {
          win(f, r.x0 + 1.5, r.x1 - 1.5, r.y1 + 0.8, 2, 5.8);
        }
      } else {
        bal(f, r.x0, r.y1, r.x1, r.y1, 1.2, 2.6);
        pillRow(f, r.x0, r.x1, r.y1, 8, 0, true);
      }
      furn(r);
    }
  });

  Object.keys(edges).forEach((k) => {
    const x = +k;
    if (x <= 2.01 || x >= 117.99) return;
    wall(f, x, 2, x, 20, 1, 4.5);
  });

  Object.keys(fe).forEach((k) => {
    const x = +k;
    let o = null;
    if (Math.abs(x - sp[0]) < 0.05) o = [-1, 0];
    else if (Math.abs(x - sp[1]) < 0.05) o = [1, 0];
    wall(f, x, 28, x, y1, 1.5, 6, o, !!o);
  });

  pillRow(f, 2, sp[0], 28, 7.6, 0);
  pillRow(f, sp[1], 118, 28, 7.6, 0);

  if (f === 0) {
    pillRow(0, 25, 52, 45, 9, -3, true);
    pillRow(0, 67, 98, 45, 9, -3, true);
  }

  if (fd.ends.indexOf("L") >= 0) {
    for (let i = 0; i < 6; i++) {
      B(
        f,
        8 - 1.2 * (i + 1),
        21,
        8 - 1.2 * i,
        27.5,
        0,
        (i + 1) * 0.5,
        i % 2 ? [214, 208, 194] : [236, 230, 216],
        [176, 168, 148],
        FU,
      );
    }
  }
  if (fd.ends.indexOf("R") >= 0) {
    for (let i = 0; i < 6; i++) {
      B(
        f,
        112 + 1.2 * i,
        21,
        112 + 1.2 * (i + 1),
        27.5,
        0,
        (i + 1) * 0.5,
        i % 2 ? [214, 208, 194] : [236, 230, 216],
        [176, 168, 148],
        FU,
      );
    }
  }

  [
    [30, 22],
    [90, 22],
    [60, 27],
  ].forEach((p) => {
    Pl(f, p[0], p[1], 0, 1, true);
  });

  const sb = (x0, y0, x1, y1, z0, z1, top, side) => ({
    k: "b",
    x0,
    y0,
    x1,
    y1,
    z0,
    z1,
    top,
    side,
    cx: (x0 + x1) / 2,
    cy: (y0 + y1) / 2,
  });

  if (f === 0) {
    SLB[0].push(
      sb(0, 0, 120, 28.9, -3, 0, [217, 208, 189], [224, 212, 180]),
      sb(38.25, 28.9, 83.75, 37.75, -3, 0, [217, 208, 189], [224, 212, 180]),
    );
    for (let i = 0; i < 3; i++) {
      SLB[0].push(
        sb(54.5, 37.75 + i * 1.75, 65, 39.5 + i * 1.75, -3, -(i + 1) * 0.9, [226, 220, 205], [214, 202, 172]),
      );
    }
  } else {
    SLB[f].push(
      sb(0, 0, 120, 28.9, -1.2, 0, SF, SS),
      sb(sp[0] - 0.75, 28.9, sp[1] + 0.75, y1 + 0.75, -1.2, 0, SF, SS),
    );
  }
}

for (let f0 = 0; f0 < 4; f0++) buildFloor(f0);
[
  [18, 42],
  [30, 46],
  [90, 46],
  [102, 42],
  [8, 34],
  [112, 34],
].forEach((p) => {
  Pl(0, p[0], p[1], -3, 2.2, false);
});

(() => {
  const s = FD[3].spans;
  ROOF.push(
    { k: "b", x0: -1, y0: -1, x1: 121, y1: 29.9, z0: -1.2, z1: 0, top: [205, 200, 192], side: SS, cx: 60, cy: 14.5 },
    {
      k: "b",
      x0: s[0] - 1.5,
      y0: 29.9,
      x1: s[1] + 1.5,
      y1: 44.8,
      z0: -1.2,
      z1: 0,
      top: [205, 200, 192],
      side: SS,
      cx: (s[0] + s[1]) / 2,
      cy: 37,
    },
  );
  const sg = [
    [-0.5, -0.5, 120.5, -0.5],
    [-0.5, -0.5, -0.5, 29.4],
    [120.5, -0.5, 120.5, 29.4],
    [-0.5, 29.4, s[0] - 1, 29.4],
    [s[1] + 1, 29.4, 120.5, 29.4],
    [s[0] - 1, 29.4, s[0] - 1, 44.3],
    [s[1] + 1, 29.4, s[1] + 1, 44.3],
    [s[0] - 1, 44.3, s[1] + 1, 44.3],
  ];
  sg.forEach((g) => {
    const L = Math.hypot(g[2] - g[0], g[3] - g[1]);
    const n = Math.ceil(L / 12);
    for (let i = 0; i < n; i++) {
      ROOF.push({
        k: "bal",
        x0: g[0] + ((g[2] - g[0]) * i) / n,
        y0: g[1] + ((g[3] - g[1]) * i) / n,
        x1: g[0] + ((g[2] - g[0]) * (i + 1)) / n,
        y1: g[1] + ((g[3] - g[1]) * (i + 1)) / n,
        hp: 1.6,
        hb: 1.6,
        cx: g[0] + ((g[2] - g[0]) * (i + 0.5)) / n,
        cy: g[1] + ((g[3] - g[1]) * (i + 0.5)) / n,
      });
    }
  });
  ROOF.push(
    { k: "b", x0: 16, y0: 5, x1: 23, y1: 12, z0: 0, z1: 3.2, top: [150, 152, 158], side: [120, 122, 130], cx: 19.5, cy: 8.5 },
    { k: "b", x0: 96, y0: 5, x1: 103, y1: 12, z0: 0, z1: 3.2, top: [150, 152, 158], side: [120, 122, 130], cx: 99.5, cy: 8.5 },
  );
})();

/* ---------- navigation helpers ---------- */
function pt(f, x, y, say) {
  return { f, x, y, say };
}

export function buildRoute(dot, d) {
  const o = [pt(dot.f, dot.x, dot.y, "")];
  const inP = dot.f === 0 && dot.x > 54.5 && dot.x < 65 && dot.y > 28;
  if (Math.abs(dot.y - LANE) > 1) {
    o.push(pt(dot.f, inP ? 59.75 : dot.x, LANE, inP ? "Walk up the passage into the corridor" : "Leave " + dot.name));
  }
  if (dot.f !== d.f) {
    const l0 = o[o.length - 1];
    if (Math.abs(l0.x - 60) > 0.5) o.push(pt(dot.f, 60, LANE, "Walk to the staircase"));
    o.push(pt(dot.f, 60, 16, "Go to the foot of the stairs"));
    o.push(pt(d.f, 60, 16, "Take the stairs to the " + FN[d.f].toLowerCase() + " floor"));
    o.push(pt(d.f, 60, LANE, "Leave the stairs"));
  }
  const l = o[o.length - 1];
  if (Math.abs(l.x - d.cx) > 0.5) {
    o.push(pt(d.f, d.cx, LANE, "Walk along the corridor to the " + (d.cx < l.x ? "left" : "right")));
  }
  o.push(
    pt(
      d.f,
      d.cx,
      d.cy,
      d.t === "e" ? "Head out through the entrance" : d.t === "s" ? "Go to the staircase" : "Turn into " + d.n,
    ),
  );
  return o;
}

export function routeDist(l) {
  let s = 0;
  for (let i = 1; i < l.length; i++) {
    if (l[i].f === l[i - 1].f) s += Math.hypot(l[i].x - l[i - 1].x, l[i].y - l[i - 1].y);
  }
  return Math.round(s * 0.75);
}

export function buildRouteDetails(fromRoom, toRoom) {
  const startDot = fromRoom
    ? { x: fromRoom.cx, y: fromRoom.cy, f: fromRoom.f, name: fromRoom.n }
    : { x: 59.75, y: 34, f: 0, name: "Entrance" };
  const path = buildRoute(startDot, toRoom);
  const meters = routeDist(path);
  const steps = [];
  let floorChanges = 0;

  for (let i = 1; i < path.length; i++) {
    const prev = path[i - 1];
    const curr = path[i];
    const isFloorChange = prev.f !== curr.f;
    if (isFloorChange) floorChanges += 1;
    const segMeters = isFloorChange
      ? 0
      : Math.round(Math.hypot(curr.x - prev.x, curr.y - prev.y) * 0.75);
    steps.push({
      text: curr.say || `Move to ${FN[curr.f]} floor`,
      fromFloor: prev.f,
      toFloor: curr.f,
      isFloorChange,
      distanceMeters: segMeters,
    });
  }

  return {
    path,
    meters: Math.max(5, meters),
    timeSec: Math.max(20, Math.round(Math.max(5, meters) * 1.2)),
    floorChanges,
    steps,
  };
}

/* ---------- canvas renderer ---------- */
export function createCampus3DController(canvas, callbacks) {
  const ctx = canvas.getContext("2d");
  let a = 0.35;
  let tilt = 0.95;
  let zm = 1;
  let panX = 0;
  let panY = 0;
  let flat = false;
  let k = 0;
  let roofOn = true;
  let dirty = true;
  let chips = [];
  let ca = 1;
  let sa = 0;
  let st = 1;
  let ct = 0;
  let S = 1;
  let cx = 0;
  let cy = 0;
  let px = 0;
  let py = 0;
  let ZO = 0;
  let vf = -1;
  let bm = true;
  let sel = null;
  let dot = { x: 59.75, y: 34, f: 0, name: "Entrance" };
  let nav = null;
  let rt = null;
  let tt = 0;
  let last = 0;
  let lw = 0;
  let lh = 0;
  let rafId = 0;
  let destroyed = false;

  const inv = () => {
    dirty = true;
  };

  const P = (x, y, z) => {
    const dx = x - CX;
    const dy = y - CY;
    px = cx + (dx * ca - dy * sa) * S;
    py = cy + (dx * sa + dy * ca) * S * st - ((z || 0) + ZO) * S * ct;
  };

  const rgb = (c, s) =>
    `rgb(${Math.round(Math.min(255, c[0] * s))},${Math.round(Math.min(255, c[1] * s))},${Math.round(
      Math.min(255, c[2] * s),
    )})`;

  const poly = (pts, z, fill, al) => {
    ctx.globalAlpha = al == null ? 1 : al;
    ctx.fillStyle = fill;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      P(pts[i][0], pts[i][1], z);
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  };

  const rect = (x0, y0, x1, y1) => [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ];

  const drawBox = (b) => {
    if (b.only && (b.only === "b") !== bm) return;
    if (b.fur && bm) return;
    const z0 = b.z0;
    let z1 = bm && b.zb != null ? b.zb : b.z1;
    if (b.cut && !bm && k < 0.5 && b.o[0] * sa + b.o[1] * ca > 0.25) z1 = Math.min(z1, 1.3);
    const fs = [
      [0, 1, b.x0, b.y1, b.x1, b.y1],
      [0, -1, b.x1, b.y0, b.x0, b.y0],
      [1, 0, b.x1, b.y1, b.x1, b.y0],
      [-1, 0, b.x0, b.y0, b.x0, b.y1],
    ];
    if (z1 > z0) {
      for (let i = 0; i < 4; i++) {
        const f = fs[i];
        if (f[0] * sa + f[1] * ca <= 0.001) continue;
        const sh = Math.min(1.02, 0.6 + 0.4 * Math.max(0, -f[0] * 0.45 + f[1] * 0.9));
        ctx.fillStyle = rgb(b.side, sh);
        ctx.beginPath();
        P(f[2], f[3], z0);
        ctx.moveTo(px, py);
        P(f[4], f[5], z0);
        ctx.lineTo(px, py);
        P(f[4], f[5], z1);
        ctx.lineTo(px, py);
        P(f[2], f[3], z1);
        ctx.lineTo(px, py);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.fillStyle = rgb(b.top, 1);
    ctx.beginPath();
    P(b.x0, b.y0, z1);
    ctx.moveTo(px, py);
    P(b.x1, b.y0, z1);
    ctx.lineTo(px, py);
    P(b.x1, b.y1, z1);
    ctx.lineTo(px, py);
    P(b.x0, b.y1, z1);
    ctx.lineTo(px, py);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.2)";
    ctx.lineWidth = 0.6;
    ctx.stroke();
  };

  const drawBal = (b) => {
    const h = bm ? b.hb : b.hp;
    const L = Math.hypot(b.x1 - b.x0, b.y1 - b.y0);
    const n = Math.max(1, Math.round(L / 1.1));
    const hz = 0.5;
    const horiz = b.y0 === b.y1;
    const e = 0.22;
    const rail = (z0, z1) =>
      drawBox(
        horiz
          ? { x0: b.x0, y0: b.y0 - e, x1: b.x1, y1: b.y0 + e, z0, z1, top: BC, side: BS }
          : { x0: b.x0 - e, y0: b.y0, x1: b.x0 + e, y1: b.y1, z0, z1, top: BC, side: BS },
      );
    rail(0, hz);
    ctx.strokeStyle = rgb(BC, 0.96);
    ctx.lineWidth = Math.max(1, S * 0.3);
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      P(b.x0 + (b.x1 - b.x0) * t, b.y0 + (b.y1 - b.y0) * t, hz);
      ctx.moveTo(px, py);
      P(b.x0 + (b.x1 - b.x0) * t, b.y0 + (b.y1 - b.y0) * t, h - 0.45);
      ctx.lineTo(px, py);
    }
    ctx.stroke();
    rail(h - 0.45, h);
  };

  const drawPlant = (o) => {
    const r = S * 1.5 * o.s;
    P(o.x, o.y, o.z);
    const bx = px;
    const by = py;
    ctx.fillStyle = "#7a5a40";
    ctx.beginPath();
    ctx.ellipse(bx, by, r * 0.45, r * 0.22, 0, 0, 7);
    ctx.fill();
    P(o.x, o.y, o.z + 1.6 * o.s);
    const tx = px;
    const ty = py;
    ctx.strokeStyle = "#5a4630";
    ctx.lineWidth = 1.5 * o.s;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    [
      [0, 0, "#2f7d3b", 1],
      [-0.55, 0.15, "#3a9148", 0.8],
      [0.55, 0.15, "#3a9148", 0.8],
      [0, -0.5, "#4aa85a", 0.7],
    ].forEach((c) => {
      ctx.fillStyle = c[2];
      ctx.beginPath();
      ctx.arc(tx + c[0] * r, ty + c[1] * r - r * 0.4, r * 0.6 * c[3], 0, 7);
      ctx.fill();
    });
  };

  const drawAny = (o) => {
    if (o.k === "b") drawBox(o);
    else if (o.k === "bal") drawBal(o);
    else if (!(o.fur && bm)) drawPlant(o);
  };

  const sorted = (list) =>
    list
      .map((o) => ({ o, d: (o.cx - CX) * sa + (o.cy - CY) * ca }))
      .sort((p, q) => p.d - q.d);

  const glyph = (t, x, y, r) => {
    ctx.save();
    ctx.translate(x, y);
    const u = r / 11;
    ctx.scale(u, u);
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1.8;
    ctx.lineJoin = "round";
    ctx.beginPath();
    if (t === "p") {
      ctx.arc(0, -3, 3, 0, 7);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-6, 6);
      ctx.quadraticCurveTo(-6, 0, 0, 0);
      ctx.quadraticCurveTo(6, 0, 6, 6);
      ctx.closePath();
      ctx.fill();
    } else if (t === "d") {
      ctx.rect(-5, -6, 10, 12);
      ctx.fill();
      ctx.fillStyle = "#3F5F8A";
      [
        [-3, -4],
        [1, -4],
        [-3, 0],
        [1, 0],
      ].forEach((p) => ctx.fillRect(p[0], p[1], 2, 2));
      ctx.fillRect(-1, 3, 2, 3);
    } else if (t === "o") {
      ctx.rect(-6, -3, 12, 9);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-3, -3);
      ctx.lineTo(-3, -6);
      ctx.lineTo(3, -6);
      ctx.lineTo(3, -3);
      ctx.stroke();
    } else if (t === "b") {
      ctx.moveTo(0, -4);
      ctx.quadraticCurveTo(-4, -6, -7, -4);
      ctx.lineTo(-7, 5);
      ctx.quadraticCurveTo(-4, 3, 0, 5);
      ctx.quadraticCurveTo(4, 3, 7, 5);
      ctx.lineTo(7, -4);
      ctx.quadraticCurveTo(4, -6, 0, -4);
      ctx.moveTo(0, -4);
      ctx.lineTo(0, 5);
      ctx.stroke();
    } else if (t === "c") {
      ctx.moveTo(0, -5);
      ctx.lineTo(7, -1.5);
      ctx.lineTo(0, 2);
      ctx.lineTo(-7, -1.5);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-4, 1);
      ctx.lineTo(-4, 4);
      ctx.quadraticCurveTo(0, 6.5, 4, 4);
      ctx.lineTo(4, 1);
      ctx.stroke();
    } else if (t === "l") {
      ctx.moveTo(-2, -6);
      ctx.lineTo(2, -6);
      ctx.lineTo(2, -2);
      ctx.lineTo(6, 5);
      ctx.lineTo(-6, 5);
      ctx.lineTo(-2, -2);
      ctx.closePath();
      ctx.fill();
    } else if (t === "st") {
      ctx.moveTo(-6, 5);
      ctx.lineTo(-6, 2);
      ctx.lineTo(-2, 2);
      ctx.lineTo(-2, -1);
      ctx.lineTo(2, -1);
      ctx.lineTo(2, -4);
      ctx.lineTo(6, -4);
      ctx.stroke();
    } else if (t === "w") {
      ctx.font = "700 9px system-ui,sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("WC", 0, 1);
    } else if (t === "x") {
      ctx.moveTo(-6, 0);
      ctx.lineTo(6, 0);
      ctx.moveTo(2, -4);
      ctx.lineTo(6, 0);
      ctx.lineTo(2, 4);
      ctx.stroke();
    } else {
      ctx.arc(0, 0, 4, 0, 7);
      ctx.stroke();
    }
    ctx.restore();
  };

  const icon = (r, x, y, rad) => {
    ctx.fillStyle = "#3F5F8A";
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, 7);
    ctx.fill();
    ctx.strokeStyle = rgb(CATC[TCAT[r.t]], 1);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, 7);
    ctx.stroke();
    glyph(GL[r.t], x, y, rad);
  };

  const label = (s, x, y, fs) => {
    ctx.font = `600 ${fs}px system-ui,sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(20,22,26,.9)";
    ctx.fillStyle = "#fff";
    let ls = [s];
    const i = s.lastIndexOf(" ");
    if (i > 0 && s.length > 8) ls = [s.slice(0, i), s.slice(i + 1)];
    ls.forEach((l, j) => {
      ctx.strokeText(l, x, y + j * (fs + 1));
      ctx.fillText(l, x, y + j * (fs + 1));
    });
  };

  const lineR = (list, col, w) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (let i = 1; i < list.length; i++) {
      const A = list[i - 1];
      const Bq = list[i];
      if (A.f !== Bq.f) continue;
      if (!bm && A.f !== vf) continue;
      ZO = bm ? A.f * FH : 0;
      P(A.x, A.y, 0.5);
      const x0 = px;
      const y0 = py;
      P(Bq.x, Bq.y, 0.5);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(px, py);
      ctx.stroke();
    }
    ZO = 0;
  };

  const drawFloor = (f) => {
    ZO = bm ? f * FH : 0;
    sorted(SLB[f]).forEach((e) => drawBox(e.o));
    poly(rect(2, 20.5, 118, 28.9), 0, "#E5DECD");
    if (f === 0) poly(rect(54.5, 28.9, 65, 37.75), 0, "#E5DECD");
    ctx.strokeStyle = "rgba(120,108,84,.16)";
    ctx.lineWidth = 1;
    for (let x = 8; x < 118; x += 6) {
      P(x, 20.5, 0);
      const gx = px;
      const gy = py;
      P(x, 28.9, 0);
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(px, py);
      ctx.stroke();
    }
    ROOMS.forEach((r) => {
      if (r.f !== f || r.nofloor) return;
      poly(rect(r.x0, r.y0, r.x1, r.y1), 0, "#E2D3B2");
      poly(rect(r.x0, r.y0, r.x1, r.y1), 0, rgb(CATC[TCAT[r.t]], 1), 0.28);
    });
    if (!bm && sel && sel.f === f && !sel.nofloor) {
      poly(rect(sel.x0, sel.y0, sel.x1, sel.y1), 0, "#FF7A45", 0.6);
    }
    sorted(FL[f]).forEach((e) => drawAny(e.o));
    ZO = 0;
  };

  const draw = () => {
    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    if (!W || !H) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    bm = vf < 0;
    const targetW = Math.round(W * dpr);
    const targetH = Math.round(H * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = ctx.createRadialGradient(W / 2, H * 0.5, 20, W / 2, H * 0.5, Math.max(W, H) * 0.7);
    g.addColorStop(0, "#2B2E34");
    g.addColorStop(1, "#17181B");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    const A = a * (1 - k);
    const t = tilt + (Math.PI / 2 - tilt) * k;
    ca = Math.cos(A);
    sa = Math.sin(A);
    st = Math.sin(t);
    ct = Math.cos(t);
    ZO = 0;

    let mn = 1e9;
    let mx = -1e9;
    let ny = 1e9;
    let my = -1e9;
    const ymax = vf <= 0 ? 64 : 50;
    const zt = bm ? (roofOn ? 4 * FH + 2 : 4 * FH + 9) : 9;
    [
      [-4, -4],
      [124, -4],
      [-4, ymax],
      [124, ymax],
    ].forEach((p) => {
      const dx = p[0] - CX;
      const dy = p[1] - CY;
      const rx = dx * ca - dy * sa;
      const ry = dx * sa + dy * ca;
      mn = Math.min(mn, rx);
      mx = Math.max(mx, rx);
      ny = Math.min(ny, ry);
      my = Math.max(my, ry);
    });
    const top = ny * st - zt * ct;
    const bot = my * st;
    S = Math.min((W * 0.94) / (mx - mn), (H * 0.86) / (bot - top)) * zm;
    cx = W / 2 - ((mn + mx) / 2) * S + panX;
    cy = H * 0.5 - ((top + bot) / 2) * S + panY;

    if (vf <= 0) {
      poly(rect(-14, -8, 134, 66), -3, "#35503D");
      poly(rect(-14, 50, 134, 62), -3, "#46494F");
      poly(rect(54.5, 43.1, 65, 50), -3, "#B9B3A2");
      ctx.strokeStyle = "rgba(255,255,255,.45)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([8, 8]);
      P(-14, 56, -3);
      const rx0 = px;
      const ry0 = py;
      P(134, 56, -3);
      ctx.beginPath();
      ctx.moveTo(rx0, ry0);
      ctx.lineTo(px, py);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (bm) {
      for (let i = 0; i < 4; i++) drawFloor(i);
      if (roofOn) {
        ZO = 4 * FH;
        sorted(ROOF).forEach((e) => drawAny(e.o));
        ZO = 0;
      }
    } else {
      drawFloor(vf);
    }

    if (rt) {
      lineR(rt, "#fff", 8);
      lineR(rt, "#3B82F6", 4.5);
      if (nav) lineR(rt.slice(0, nav.i).concat([{ x: dot.x, y: dot.y, f: dot.f }]), "#8A93A5", 4.5);
    }

    const rr = Math.max(8, Math.min(14, S * 2.2));
    const fs = Math.max(9, Math.min(12, S * 1.9));
    chips = [];
    if (bm) {
      P(124, 14, 4.6);
      const cy0 = py;
      const cx0 = px;
      const P1 = py;
      P(124, 14, FH + 4.6);
      const gap = Math.max(30, P1 - py);
      for (let i = 0; i < 4; i++) {
        px = cx0;
        py = cy0 - i * gap;
        chips.push({ f: i, x: px, y: py });
        ctx.fillStyle = "#3F5F8A";
        ctx.beginPath();
        ctx.arc(px, py, 13, 0, 7);
        ctx.fill();
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.font = "700 13px system-ui,sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(i ? String(i) : "G", px, py + 0.5);
      }
    } else {
      ROOMS.forEach((r) => {
        if (r.f !== vf) return;
        P(r.cx, r.cy, r.t === "e" ? 4.5 : 3.5);
        icon(r, px, py, rr);
        label(r.s, px, py + rr + fs * 0.9, fs);
      });
      if (sel && sel.f === vf) {
        P(sel.cx, sel.cy, 0);
        const bx = px;
        const by = py;
        P(sel.cx, sel.cy, 16);
        ctx.strokeStyle = "#FF5A36";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(px, py);
        ctx.stroke();
        ctx.fillStyle = "#FF5A36";
        ctx.beginPath();
        ctx.arc(px, py, 7, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, 7);
        ctx.fill();
      }
    }

    if (bm || dot.f === vf) {
      ZO = bm ? dot.f * FH : 0;
      P(dot.x, dot.y, 0.8);
      ZO = 0;
      const pr = (tt * 1.2) % 1;
      const dr = Math.max(5, S * 1.3);
      ctx.fillStyle = `rgba(59,130,246,${0.3 * (1 - pr)})`;
      ctx.beginPath();
      ctx.arc(px, py, dr * 1.8 + dr * 2.4 * pr, 0, 7);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(px, py, dr * 1.4, 0, 7);
      ctx.fill();
      ctx.fillStyle = "#3B82F6";
      ctx.beginPath();
      ctx.arc(px, py, dr, 0, 7);
      ctx.fill();
    }

    const th = Math.atan2(sa, ca * st);
    ctx.fillStyle = "rgba(20,22,26,.8)";
    ctx.strokeStyle = "#4a4f5a";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(W - 34, 34, 22, 0, 7);
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.translate(W - 34, 30);
    ctx.rotate(th);
    ctx.fillStyle = "#EF4444";
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(-5, -1);
    ctx.lineTo(5, -1);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#fff";
    ctx.font = "600 10px system-ui,sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("N", W - 34, 44);
  };

  const emitNavUpdate = () => {
    if (!callbacks.onNavChange) return;
    if (!nav) {
      callbacks.onNavChange(null);
      return;
    }
    if (nav.done) {
      callbacks.onNavChange({ done: true, targetName: sel?.n || "", text: `You have arrived at ${sel?.n || ""}`, metersLeft: 0 });
      return;
    }
    const g = rt[nav.i];
    const rest = [{ f: dot.f, x: dot.x, y: dot.y }].concat(rt.slice(nav.i));
    callbacks.onNavChange({
      done: false,
      targetName: sel?.n || "",
      text: g?.say || "",
      metersLeft: routeDist(rest),
    });
  };

  const step = (dt) => {
    if (!nav || nav.done) return;
    const g = rt[nav.i];
    if (!g) return;
    if (g.f !== dot.f) {
      nav.wait -= dt;
      if (nav.wait <= 0) {
        dot.f = g.f;
        if (vf >= 0) {
          vf = g.f;
          callbacks.onFloorChange?.(vf);
        }
        nav.wait = 0.9;
        callbacks.onDotChange?.({ ...dot });
        inv();
      }
      return;
    }
    const dx = g.x - dot.x;
    const dy = g.y - dot.y;
    const d = Math.hypot(dx, dy);
    const s = 24 * dt;
    if (d <= s) {
      dot.x = g.x;
      dot.y = g.y;
      nav.i++;
      if (nav.i >= rt.length) {
        nav.done = true;
        dot.name = sel.n;
        callbacks.onDotChange?.({ ...dot });
        callbacks.onModeChange?.("done");
      }
    } else {
      dot.x += (dx / d) * s;
      dot.y += (dy / d) * s;
    }
    emitNavUpdate();
  };

  const loop = (ts) => {
    if (destroyed) return;
    const dt = Math.min(0.05, (ts - last) / 1000 || 0);
    last = ts;
    tt += dt;
    const kt = flat ? 1 : 0;
    if (Math.abs(kt - k) > 0.002) {
      k += (kt - k) * Math.min(1, dt * 8);
      dirty = true;
    } else if (k !== kt) {
      k = kt;
      dirty = true;
    }
    if (canvas.clientWidth !== lw || canvas.clientHeight !== lh) {
      lw = canvas.clientWidth;
      lh = canvas.clientHeight;
      dirty = true;
    }
    step(dt);
    if (dirty || vf >= 0 || nav) {
      dirty = false;
      draw();
    }
    rafId = requestAnimationFrame(loop);
  };

  const clampZ = (v) => Math.max(0.6, Math.min(4, v));
  const reset = () => {
    a = 0.35;
    tilt = 0.95;
    zm = 1;
    panX = 0;
    panY = 0;
    inv();
  };

  const tap = (x, y) => {
    const r = canvas.getBoundingClientRect();
    const X = x - r.left;
    const Y = y - r.top;
    const W = r.width;
    if (Math.hypot(X - (W - 34), Y - 34) < 24) {
      reset();
      return;
    }
    if (bm) {
      for (let c = 0; c < chips.length; c++) {
        if (Math.hypot(chips[c].x - X, chips[c].y - Y) < 18) {
          vf = chips[c].f;
          callbacks.onFloorChange?.(vf);
          inv();
          return;
        }
      }
      for (let f = 3; f >= 0; f--) {
        const z = f * FH + 3;
        const rx = (X - cx) / S;
        const ry = (Y - cy + z * S * ct) / (S * st);
        const gx = rx * ca + ry * sa + CX;
        const gy = -rx * sa + ry * ca + CY;
        const sp = FD[f].spans;
        if (
          gx >= 0 &&
          gx <= 120 &&
          ((gy >= 0 && gy <= 28.9) || (gx >= sp[0] && gx <= sp[1] && gy >= 28.9 && gy <= FD[f].y1 + 0.8))
        ) {
          vf = f;
          callbacks.onFloorChange?.(vf);
          inv();
          return;
        }
      }
      return;
    }
    let best = null;
    let bd = 1e9;
    ROOMS.forEach((o) => {
      if (o.f !== vf) return;
      ZO = 0;
      P(o.cx, o.cy, o.t === "e" ? 4.5 : 3.5);
      const d = Math.hypot(px - X, py - Y);
      if (d < bd) {
        bd = d;
        best = o;
      }
    });
    if (best && bd < 20) {
      chooseRoom(best);
      return;
    }
    const rx2 = (X - cx) / S;
    const ry2 = (Y - cy) / (S * st);
    const gx2 = rx2 * ca + ry2 * sa + CX;
    const gy2 = -rx2 * sa + ry2 * ca + CY;
    for (let i = 0; i < ROOMS.length; i++) {
      const o = ROOMS[i];
      if (o.f === vf && gx2 >= o.x0 && gx2 <= o.x1 && gy2 >= o.y0 && gy2 <= o.y1) {
        chooseRoom(o);
        return;
      }
    }
  };

  const ptrs = {};
  let pinch = 0;
  let moved = 0;
  const pd = () => {
    const ids = Object.keys(ptrs);
    if (ids.length < 2) return 0;
    const p = ptrs[ids[0]];
    const r = ptrs[ids[1]];
    return Math.hypot(p.x - r.x, p.y - r.y);
  };

  const onPointerDown = (e) => {
    if (e.target !== canvas) return;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch (_) {}
    ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (Object.keys(ptrs).length === 1) moved = 0;
    else {
      moved = 99;
      pinch = pd();
    }
  };

  const onPointerMove = (e) => {
    const p = ptrs[e.pointerId];
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    if (Object.keys(ptrs).length === 1) {
      moved += Math.abs(dx) + Math.abs(dy);
      if (flat) {
        panX += dx;
        panY += dy;
      } else {
        a += dx * 0.008;
        tilt = Math.max(0.4, Math.min(1.3, tilt - dy * 0.004));
      }
    } else {
      const n = pd();
      if (pinch && n) zm = clampZ((zm * n) / pinch);
      pinch = n;
      panX += dx / 2;
      panY += dy / 2;
    }
    inv();
  };

  const onPointerUp = (e) => {
    if (!ptrs[e.pointerId]) return;
    const single = Object.keys(ptrs).length === 1;
    delete ptrs[e.pointerId];
    pinch = pd();
    if (single && moved < 6 && e.type === "pointerup") tap(e.clientX, e.clientY);
  };

  const onWheel = (e) => {
    e.preventDefault();
    zm = clampZ(zm * (e.deltaY < 0 ? 1.1 : 0.9));
    inv();
  };

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);
  canvas.addEventListener("wheel", onWheel, { passive: false });

  const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => inv()) : null;
  if (resizeObserver) resizeObserver.observe(canvas);

  function chooseRoom(r) {
    sel = r;
    vf = r.f;
    rt = null;
    nav = null;
    callbacks.onSelectRoom?.(r);
    callbacks.onFloorChange?.(vf);
    callbacks.onModeChange?.("idle");
    emitNavUpdate();
    inv();
  }

  rafId = requestAnimationFrame(loop);

  return {
    setFloor(nextFloor) {
      vf = nextFloor;
      callbacks.onFloorChange?.(vf);
      inv();
    },
    setFlat(nextFlat) {
      flat = nextFlat;
      inv();
    },
    setRoof(nextRoof) {
      roofOn = nextRoof;
      inv();
    },
    zoomIn() {
      zm = clampZ(zm * 1.25);
      inv();
    },
    zoomOut() {
      zm = clampZ(zm / 1.25);
      inv();
    },
    chooseRoom,
    previewDirections() {
      if (!sel) return null;
      rt = buildRoute(dot, sel);
      vf = dot.f;
      callbacks.onFloorChange?.(vf);
      callbacks.onModeChange?.("preview");
      inv();
      return {
        meters: routeDist(rt),
        hasStairs: dot.f !== sel.f,
      };
    },
    startNavigation() {
      if (!rt || rt.length === 0) return;
      dot.x = rt[0].x;
      dot.y = rt[0].y;
      vf = dot.f;
      nav = { i: 1, wait: 0.9, done: false };
      if (rt.length <= 1) {
        nav.done = true;
        dot.name = sel.n;
        callbacks.onDotChange?.({ ...dot });
        callbacks.onModeChange?.("done");
        emitNavUpdate();
      } else {
        callbacks.onFloorChange?.(vf);
        callbacks.onModeChange?.("nav");
        emitNavUpdate();
      }
      inv();
    },
    endNavigation() {
      nav = null;
      rt = null;
      callbacks.onModeChange?.("idle");
      emitNavUpdate();
      inv();
    },
    dismissBanner() {
      nav = null;
      emitNavUpdate();
      inv();
    },
    setHere(room) {
      const target = room || sel;
      if (!target) return;
      dot = { x: target.cx, y: target.cy, f: target.f, name: target.n };
      rt = null;
      nav = null;
      callbacks.onDotChange?.({ ...dot });
      callbacks.onModeChange?.("idle");
      emitNavUpdate();
      inv();
    },
    showRoute(fromRoom, toRoom, showAllFloors = false) {
      if (!toRoom) return null;
      if (fromRoom) {
        dot = { x: fromRoom.cx, y: fromRoom.cy, f: fromRoom.f, name: fromRoom.n };
      } else {
        dot = { x: 59.75, y: 34, f: 0, name: "Entrance" };
      }
      sel = toRoom;
      rt = buildRoute(dot, sel);
      nav = null;
      vf = showAllFloors ? -1 : dot.f;
      callbacks.onDotChange?.({ ...dot });
      callbacks.onSelectRoom?.(sel);
      callbacks.onFloorChange?.(vf);
      callbacks.onModeChange?.("preview");
      emitNavUpdate();
      inv();
      return {
        meters: routeDist(rt),
        hasStairs: dot.f !== sel.f,
      };
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(rafId);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("wheel", onWheel);
      if (resizeObserver) resizeObserver.disconnect();
    },
  };
}
