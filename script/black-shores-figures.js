const figureNames = {
  Rover: 'star',
  Consultant: 'globe',
  'Bloom Bearer': 'flower',
  'Blake Bloom': 'emblem',
  'Tethys System': 'table',
  'City of Eternal Night': 'dome',
  Necrostar: 'hole',
  Anchor: 'anchor',
  Design: 'rods',
  Modulation: 'waves',
  'The Modulator': 'peak',
  'Black Shores Archipelago': 'isles'
};
const figureLooks = {
  globe: { tilt: 0.14, turn: 0.55, size: 1, dyes: [0.35, 0.78, 1, 0.28, 0.46, 1, 0.48, 0.4, 1] },
  flower: { tilt: 0.42, turn: 0.2, size: 1.12, dyes: [0.7, 0.82, 1, 0.52, 0.52, 1, 0.94, 0.5, 1] },
  emblem: { tilt: 0.05, turn: 0.42, size: 1, dyes: [0.62, 0.66, 1, 0.5, 0.36, 1, 0.88, 0.34, 0.9] },
  table: { tilt: 0.5, turn: 1.9, size: 1.04, dyes: [0.3, 0.9, 0.98, 0.18, 0.58, 1, 0.34, 0.42, 1] },
  dome: { tilt: 0.2, turn: 0.4, size: 1, dyes: [0.55, 0.74, 1, 0.38, 0.42, 1, 0.62, 0.34, 1] },
  hole: { tilt: 0.2, turn: 0.35, size: 1.12, dyes: [0.7, 0.88, 1, 0.3, 0.56, 1, 0.5, 0.3, 1] },
  anchor: { tilt: 0.24, turn: 0.3, size: 0.9, dyes: [0.3, 0.94, 0.92, 0.12, 0.62, 0.92, 0.22, 0.42, 1] },
  rods: { tilt: 0.46, turn: 0.38, size: 1.04, dyes: [0.4, 0.95, 0.86, 0.14, 0.66, 0.86, 0.24, 0.46, 1] },
  waves: { tilt: 0.4, turn: 0.42, size: 1.12, dyes: [0.36, 0.9, 1, 0.32, 0.5, 1, 0.8, 0.4, 1] },
  peak: { tilt: 0.34, turn: 0, size: 1.06, dyes: [0.36, 0.76, 1, 0.18, 0.44, 1, 0.4, 0.32, 1] },
  isles: { tilt: 0.36, turn: 0.35, size: 1.1, dyes: [0.5, 0.92, 0.92, 0.16, 0.6, 0.88, 0.26, 0.42, 0.96] },
  star: { tilt: 0.12, turn: 0.36, size: 1, dyes: [1, 0.8, 0.46, 1, 0.66, 0.28, 0.9, 0.5, 0.2] },
  lit: { tilt: 0.1, turn: 0.32, size: 1, dyes: [0.4, 0.78, 1, 0.3, 0.48, 1, 0.5, 0.42, 1] },
  hollow: { tilt: 0.1, turn: 0.32, size: 1, dyes: [0.4, 0.78, 1, 0.3, 0.48, 1, 0.5, 0.42, 1] }
};
const figureLap = Math.PI * 2;
const figureSwing = 0.22;

function figureNoise(x, y) {
  const spot = (i, j) => {
    const value = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
    return value - Math.floor(value);
  };
  const i = Math.floor(x);
  const j = Math.floor(y);
  const u = x - i;
  const v = y - j;
  const a = u * u * (3 - 2 * u);
  const b = v * v * (3 - 2 * v);
  const top = spot(i, j) * (1 - a) + spot(i + 1, j) * a;
  const low = spot(i, j + 1) * (1 - a) + spot(i + 1, j + 1) * a;
  return top * (1 - b) + low * b;
}

function figureRise(x, y) {
  return (
    figureNoise(x, y) * 0.55 +
    figureNoise(x * 2.1 + 7, y * 2.1 - 3) * 0.3 +
    figureNoise(x * 4.3 - 5, y * 4.3 + 11) * 0.15
  );
}

const figureShapes = {
  globe({ share, put, random, ball }) {
    const tilt = 0.41;
    const lean = (x, y, z) => [x * Math.cos(tilt) - y * Math.sin(tilt), x * Math.sin(tilt) + y * Math.cos(tilt), z];
    const land = (x, y, z) => figureRise(x * 1.9 + z * 1.3 + 4, y * 2.2 - z * 1.1 + 9);
    share(0.46, (i, n) => {
      const y = 1 - (2 * (i + 0.5)) / n;
      const side = i * 2.399963;
      const far = Math.sqrt(1 - y * y);
      const [x, z] = [Math.cos(side) * far, Math.sin(side) * far];
      const ground = land(x, y, z);
      const coast = Math.exp(-Math.pow((ground - 0.5) / 0.022, 2));
      const over = skyStep(0.49, 0.53, ground);
      put(...lean(x * 0.8, y * 0.8, z * 0.8), 0.05 + over * 0.26 + coast * 0.62, 0.55 - over * 0.3);
    });
    share(0.13, (i, n) => {
      const ring = i % 9;
      const side = ((i * 9) / n) * figureLap;
      if (ring < 5) {
        const up = ((ring - 2) * Math.PI) / 6;
        put(
          ...lean(Math.cos(side) * Math.cos(up) * 0.805, Math.sin(up) * 0.805, Math.sin(side) * Math.cos(up) * 0.805),
          0.12,
          0.7
        );
      } else {
        const way = ((ring - 5) * Math.PI) / 4;
        put(
          ...lean(
            Math.cos(side) * Math.cos(way) * 0.805,
            Math.sin(side) * 0.805,
            Math.cos(side) * Math.sin(way) * 0.805
          ),
          0.12,
          0.7
        );
      }
    });
    const home = [0.36, 0.5, 0.79];
    const long = Math.hypot(...home);
    const from = home.map((part) => part / long);
    const goals = [
      [-0.72, 0.42, 0.55],
      [0.9, -0.12, 0.42],
      [-0.2, -0.62, 0.76],
      [-0.86, -0.18, -0.48],
      [0.62, -0.7, -0.35],
      [0.1, 0.86, -0.5],
      [0.94, 0.3, -0.16],
      [-0.42, 0.02, 0.9]
    ].map((goal) => goal.map((part) => part / Math.hypot(...goal)));
    share(0.3, (i, n) => {
      const goal = goals[i % goals.length];
      const t = Math.floor(i / goals.length) / Math.floor(n / goals.length);
      const dot = Math.min(Math.max(from[0] * goal[0] + from[1] * goal[1] + from[2] * goal[2], -1), 1);
      const wide = Math.acos(dot);
      const a = Math.sin((1 - t) * wide) / Math.sin(wide);
      const b = Math.sin(t * wide) / Math.sin(wide);
      const rise = 0.81 + Math.sin(Math.PI * t) * 0.2 * wide;
      const off = () => (random() + random() - 1) * 0.004;
      const spot = from.map((part, k) => (part * a + goal[k] * b) * rise + off());
      put(...lean(...spot), 0.34 + 0.5 * Math.pow(t, 3), 0.12 + 0.3 * (1 - t));
    });
    for (const goal of [from, ...goals]) {
      const near = goal === from ? 90 : 34;
      share(near / 15000, () => {
        const [x, y, z] = ball(goal === from ? 0.036 : 0.02);
        put(...lean(goal[0] * 0.815 + x, goal[1] * 0.815 + y, goal[2] * 0.815 + z), 0.95, 0);
      });
    }
  },

  flower({ share, put, random }) {
    const rows = [
      { count: 5, long: 0.55, wide: 0.27, open: 0.34, curl: 0.5, turn: 0, light: 0.72, hue: 0.05 },
      { count: 6, long: 0.82, wide: 0.36, open: 0.78, curl: 0.62, turn: 0.4, light: 0.5, hue: 0.32 },
      { count: 7, long: 1.04, wide: 0.42, open: 1.2, curl: 0.72, turn: 0.1, light: 0.36, hue: 0.62 }
    ];
    const foot = -0.3;
    rows.forEach(({ count, long, wide, open, curl, turn, light, hue }, row) => {
      share([0.19, 0.27, 0.35][row], (i) => {
        const petal = i % count;
        const kind = random();
        const u = kind < 0.24 ? Math.pow(random(), 0.8) : Math.pow(random(), 0.62);
        const edge = kind < 0.24 ? (random() < 0.5 ? -1 : 1) : 0;
        const vein = kind > 0.8;
        const shape = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.86) * 0.985 + 0.03), 0.72) * (1 - 0.18 * u);
        const v =
          edge !== 0
            ? edge * (0.985 + random() * 0.02)
            : vein
              ? (Math.round(random() * 6 - 3) / 3.6) * (0.35 + 0.65 * u)
              : random() * 2 - 1;
        const across = v * shape * wide;
        const bend = open + curl * u * u;
        let out = 0;
        let up = 0;
        const steps = 7;
        for (let s = 0; s < steps; s++) {
          const at = ((s + 0.5) / steps) * u;
          const angle = open * 0.35 + (bend - open * 0.35) * at;
          out += (Math.sin(angle) * u * long) / steps;
          up += (Math.cos(angle) * u * long) / steps;
        }
        const cup = (1 - v * v) * -0.1 * shape * long;
        out += cup * Math.cos(bend) + 0.03;
        up += -cup * Math.sin(bend);
        const side = turn + (petal / count) * figureLap;
        const x = Math.cos(side) * out - Math.sin(side) * across;
        const z = Math.sin(side) * out + Math.cos(side) * across;
        const glow = edge !== 0 ? 0.75 : vein ? 0.5 : 0.16 + 0.2 * random();
        put(
          x,
          foot + up,
          z,
          light * glow * (0.6 + 0.7 * u) * (edge !== 0 ? 1.5 : 1.25),
          hue + 0.32 * u * (0.4 + 0.6 * Math.abs(v))
        );
      });
    });
    share(0.045, (i) => {
      const side = i * 2.4;
      const t = random();
      const lean = 0.1 + 0.16 * ((i % 11) / 11);
      put(
        Math.cos(side) * lean * t,
        foot + 0.05 + t * (0.36 + 0.07 * Math.sin(i)),
        Math.sin(side) * lean * t,
        t > 0.9 ? 1 : 0.3,
        0
      );
    });
    share(0.055, (i, n) => {
      const t = i / n;
      const side = i * 2.4;
      const x = Math.sin(t * 2.4) * 0.05;
      put(x + Math.cos(side) * 0.012, foot - t * 0.62, Math.sin(side) * 0.012, 0.3 * (1 - t * 0.6), 0.7);
    });
    share(0.07, (i) => {
      const ring = i % 5;
      const far = 0.16 + ring * 0.17;
      const side = random() * figureLap;
      put(Math.cos(side) * far, foot - 0.62, Math.sin(side) * far, 0.3 / (1 + ring * 0.6), 0.5);
    });
  },

  emblem({ share, put, random, outline }) {
    const { line, inside } = outline(skyPetalLine, 1 / 330, -7, -102);
    const lay = (scale, x, y, z, turn, flat) => (px, py, pz) => {
      const sx = px * scale;
      return [
        x + sx * Math.cos(turn) + pz * Math.sin(turn),
        y + py * scale,
        z - sx * Math.sin(turn) + pz * Math.cos(turn) + flat
      ];
    };
    const big = lay(0.98, 0, 0.02, 0, 0, 0);
    share(0.36, (i, n) => {
      const [x, y] = line((i + random()) / n);
      const layer = i % 3;
      const off = (random() + random() - 1) * 0.006;
      put(...big(x + off, y + off, [0.045, -0.045, 0][layer]), layer === 2 ? 0.25 : 0.72, layer === 0 ? 0.04 : 0.4);
    });
    share(0.24, () => {
      const [x, y] = inside();
      const far = Math.hypot(x + 0.02, y + 0.02);
      put(
        ...big(x, y, (random() - 0.5) * 0.07 + 0.1 * Math.exp(-far * 5)),
        0.09 + 0.42 * Math.pow(random(), 3),
        0.25 + far * 0.7
      );
    });
    const spots = Array.from({ length: 16 }, (_, i) => {
      const side = ((i * 0.81917) % 1) * figureLap + 0.5;
      const far = 1.12 + 0.3 * ((i * 0.5497 + 0.3) % 1);
      return {
        x: Math.cos(side) * far,
        y: -0.6 + 1.35 * ((i * 0.67104 + 0.1) % 1),
        z: Math.sin(side) * far * 0.9,
        scale: 0.11 + 0.07 * ((i * 0.7548) % 1),
        turn: Math.sin(i * 2.1) * 0.7 - 0.42
      };
    });
    share(0.36, (i, n) => {
      const spot = spots[i % spots.length];
      const [x, y] = random() < 0.7 ? line(random()) : inside();
      put(...lay(spot.scale, spot.x, spot.y, spot.z, spot.turn, 0)(x, y, 0), 0.34, 0.5 + 0.3 * (spot.y + 0.4));
    });
  },

  table({ share, put, random, rod, hoop }) {
    const foot = -0.5;
    const tower = (cx, cz) => {
      const far = Math.hypot(cx, cz);
      const pick = figureNoise(cx * 31 + 5, cz * 27 - 8);
      return far > 0.2 && far < 0.66 && pick > 0.4 ? (pick - 0.32) * (0.98 - far) * 0.95 : 0;
    };
    const land = (x, z) => {
      const far = Math.hypot(x, z);
      return skyStep(0.6, 0.95, far) * figureRise(x * 3.1 + 3, z * 3.1 + 8) * 0.44 * (1 - skyStep(1, 1.12, far)) + foot;
    };
    share(0.3, (i, n) => {
      const wide = Math.floor(Math.sqrt(n * 1.27));
      const x = (((i % wide) + 0.5) / wide) * 2.2 - 1.1;
      const z = ((Math.floor(i / wide) + 0.5) / (n / wide)) * 2.2 - 1.1;
      if (Math.hypot(x, z) > 1.1) {
        const side = random() * figureLap;
        const rim = i % 3 === 0 ? 1.13 : 1.1;
        put(Math.cos(side) * rim, foot - (i % 3 === 0 ? 0.03 : 0), Math.sin(side) * rim, 0.5, 0.25);
        return;
      }
      const y = land(x, z);
      put(x, y, z, 0.13 + (y - foot) * 1.6, 0.78 - (y - foot) * 2.2);
    });
    share(0.34, () => {
      for (let tries = 0; tries < 60; tries++) {
        const cx = Math.round((random() * 2 - 1) * 6) / 9;
        const cz = Math.round((random() * 2 - 1) * 6) / 9;
        const high = tower(cx, cz);
        if (high <= 0) {
          continue;
        }
        const wall = Math.floor(random() * 4);
        const along = random() < 0.36 ? (random() < 0.5 ? -1 : 1) : random() * 2 - 1;
        const half = 0.034;
        const roof = random() < 0.16;
        const t = roof ? 1 : Math.floor(random() * 26) / 26;
        const x = roof ? (random() * 2 - 1) * half : wall < 2 ? along * half : wall === 2 ? half : -half;
        const z = roof ? (random() * 2 - 1) * half : wall < 2 ? (wall === 0 ? half : -half) : along * half;
        put(
          cx + x,
          foot + t * high,
          cz + z,
          Math.abs(along) === 1 ? 0.5 : roof ? 0.62 : 0.2 + 0.14 * t,
          0.45 - 0.36 * t
        );
        return;
      }
      put(0, foot, 0, 0.1, 0.5);
    });
    share(0.13, () => {
      const t = Math.pow(random(), 1.15);
      const side = random() * figureLap;
      const core = random() < 0.45;
      const far = core ? 0.03 * random() : 0.058 + 0.004 * random();
      put(
        Math.cos(side) * far,
        foot + t * 1.62,
        Math.sin(side) * far,
        (core ? 0.8 : 0.5) * (1 - 0.62 * t),
        core ? 0 : 0.35 + 0.3 * t
      );
    });
    for (const level of [0.1, 0.42, 0.78]) {
      hoop(0.026, [0, foot + 0.34 + level, 0], 0.082, 0.05, 0.62, 0.05);
    }
    share(0.05, () => {
      const side = random() * figureLap;
      const far = 0.07 + 0.3 * Math.pow(random(), 1.8);
      const up = Math.pow(random(), 1.4) * (0.34 - far * 0.6);
      put(Math.cos(side) * far, foot + up, Math.sin(side) * far, 0.75 * Math.exp(-far * 4), 0.15);
    });
    hoop(0.05, [0, foot + 1.24, 0], 0.98, 0, 0.36, 0.42);
    const marks = [
      [0.72, 0.52],
      [-0.55, 0.74],
      [-0.86, -0.38],
      [0.4, -0.86]
    ];
    for (const [x, z] of marks) {
      hoop(0.011, [x, foot + 1.24, z], 0.15, 0, 0.42, 0.25);
      hoop(0.006, [x, foot + 1.24, z], 0.065, 0, 0.6, 0.1);
      rod(0.012, [x, foot, z], [x, foot + 1.24, z], 0.22, 0.45);
    }
  },

  dome({ share, put, random, rod, hoop }) {
    const foot = -0.5;
    const high = 1.16;
    share(0.36, () => {
      const up = Math.pow(random(), 0.85);
      const side = random() * figureLap;
      const far = Math.sqrt(1 - up * up);
      const band = Math.exp(-Math.pow((up - 0.52 - 0.3 * Math.sin(side + 0.6)) / 0.17, 2));
      const milk = random() < 0.25 + 0.75 * band;
      const light = milk ? 0.14 + 0.78 * Math.pow(random(), 4) : 0.08 + 0.4 * Math.pow(random(), 6);
      put(
        Math.cos(side) * far * high,
        foot + up * high,
        Math.sin(side) * far * high,
        light,
        milk ? 0.25 + 0.7 * random() : 0.45
      );
    });
    for (let i = 0; i < 5; i++) {
      const up = Math.sin(((i + 0.4) / 5) * Math.PI * 0.47);
      hoop(0.011, [0, foot + up * high, 0], Math.sqrt(1 - up * up) * high, 0, i === 0 ? 0.3 : 0.15, 0.6);
    }
    share(0.09, (i, n) => {
      const line = i % 12;
      const t = (Math.floor(i / 12) + random()) / (n / 12);
      const side = (line / 12) * figureLap;
      put(
        Math.cos(side) * Math.cos(t * Math.PI * 0.5) * high,
        foot + Math.sin(t * Math.PI * 0.5) * high,
        Math.sin(side) * Math.cos(t * Math.PI * 0.5) * high,
        0.15,
        0.62
      );
    });
    const blocks = Array.from({ length: 86 }, (_, i) => {
      const side = i * 2.399963;
      const far = 0.12 + 0.8 * Math.sqrt((i + 0.5) / 86);
      return {
        x: Math.cos(side) * far,
        z: Math.sin(side) * far,
        high: (0.1 + 0.34 * Math.pow(random(), 2)) * (1.15 - far),
        half: 0.022 + 0.022 * random(),
        turn: random() * 1.5
      };
    });
    share(0.33, (i) => {
      const { x, z, high: tall, half, turn } = blocks[i % blocks.length];
      const wall = Math.floor(random() * 4);
      const along = random() < 0.42 ? (random() < 0.5 ? -1 : 1) : random() * 2 - 1;
      const px = wall < 2 ? along * half : wall === 2 ? half : -half;
      const pz = wall < 2 ? (wall === 0 ? half : -half) : along * half;
      const t = random() < 0.14 ? 1 : random();
      put(
        x + px * Math.cos(turn) - pz * Math.sin(turn),
        foot + t * tall,
        z + px * Math.sin(turn) + pz * Math.cos(turn),
        (Math.abs(along) === 1 ? 0.45 : 0.17) + 0.25 * t * t,
        0.4 - 0.3 * t
      );
    });
    for (const [x, z] of [
      [0.02, 0.02],
      [-0.46, 0.3],
      [0.5, 0.22],
      [-0.2, -0.52],
      [0.34, -0.42]
    ]) {
      const top = x === 0.02 ? 0.5 : 0.36;
      rod(0.01, [x, foot, z], [x, foot + top, z], 0.8, 0);
      hoop(0.007, [x, foot + top * 0.72, z], 0.05, 0.012, 0.6, 0.08);
      share(0.017, () => {
        const t = Math.pow(random(), 0.8);
        const side = random() * figureLap;
        const wide = 0.14 * t * Math.sqrt(random());
        const goal = Math.sqrt(1 - (x * x + z * z) / (high * high)) * high;
        put(
          x + Math.cos(side) * wide,
          foot + top + t * (goal - top),
          z + Math.sin(side) * wide,
          0.26 * (1 - 0.65 * t),
          0.2 + 0.3 * t
        );
      });
    }
  },

  hole({ share, put, random, ball }) {
    const tilt = 0.3;
    const lean = (x, y, z) => [x * Math.cos(tilt) - y * Math.sin(tilt), x * Math.sin(tilt) + y * Math.cos(tilt), z];
    share(0.6, () => {
      const t = Math.pow(random(), 1.7);
      const lane = Math.round(t * 26) / 26;
      const far = 0.42 + (0.6 * t + 0.4 * lane) * 0.82;
      const side = random() * figureLap;
      const clump = 0.55 + 0.45 * Math.sin(side * 2 + far * 9) * Math.sin(side * 5 - far * 17);
      const thick = (random() + random() - 1) * 0.02 * far;
      const heat = Math.pow(0.42 / far, 1.5);
      put(
        ...lean(Math.cos(side) * far, thick, Math.sin(side) * far),
        (0.12 + 0.75 * heat) * clump,
        0.05 + 0.85 * skyStep(0.42, 1.1, far)
      );
    });
    share(0.13, () => {
      const side = random() * figureLap;
      const far = 0.372 + 0.01 * (random() + random() - 1);
      put(Math.cos(side) * far, Math.sin(side) * far, 0, 0.8, 0, 1);
    });
    share(0.13, () => {
      const side = random() * Math.PI;
      const under = random() < 0.24;
      const far = 0.4 + 0.15 * Math.pow(random(), 1.8) * Math.sin(side);
      const x = Math.cos(side) * far;
      const y = Math.sin(side) * far * (under ? -0.94 : 1.02);
      put(
        x * Math.cos(tilt) - y * Math.sin(tilt),
        x * Math.sin(tilt) + y * Math.cos(tilt),
        0,
        (under ? 0.22 : 0.5) * (1 - (far - 0.4) * 3.2),
        0.12 + (far - 0.4) * 3,
        1
      );
    });
    share(0.1, (i) => {
      const arm = i % 4;
      const t = random();
      const far = 1.75 - 1.3 * Math.pow(t, 0.7);
      const side = arm * 1.62 + 0.4 + 3.1 * Math.pow(t, 1.6);
      const [x, y, z] = ball(0.05 * (1.2 - t));
      put(
        ...lean(Math.cos(side) * far + x, (1 - t) * (arm % 2 === 0 ? 0.62 : -0.5) + y, Math.sin(side) * far + z),
        0.1 + 0.4 * t,
        0.6
      );
    });
  },

  anchor({ share, put, random }) {
    const foot = -0.72;
    share(0.4, (i, n) => {
      const rings = 40;
      const ring = i % rings;
      const far = 0.08 + (ring / rings) * 1.28;
      const side = (Math.floor(i / rings) / (n / rings)) * figureLap + ring * 0.7;
      const rough = skyStep(0.34, 1.3, far);
      const high = (figureRise(Math.cos(side) * far * 4.6 + 9, Math.sin(side) * far * 4.6 + 4) - 0.5) * rough * 0.62;
      put(
        Math.cos(side) * far,
        foot + high,
        Math.sin(side) * far,
        0.34 - 0.2 * rough + Math.max(high, 0) * 1.3,
        0.3 + rough * 0.55
      );
    });
    const width = (y) =>
      y > 0.92
        ? 0.05 * (1 - (y - 0.92) / 0.16)
        : y > 0.5
          ? 0.05
          : y > 0.42
            ? 0.095
            : y > -0.32
              ? 0.062
              : y > -0.4
                ? 0.12
                : 0.085;
    share(0.36, () => {
      const y = foot + Math.pow(random(), 0.95) * 1.8;
      const side = (Math.floor(random() * 6) / 6 + (random() < 0.6 ? 0 : random() / 6)) * figureLap;
      const far = Math.max(width(y), 0.004);
      const seam = [-0.4, -0.32, 0.42, 0.5, 0.92].some((level) => Math.abs(y - level) < 0.012);
      put(Math.cos(side) * far, y, Math.sin(side) * far, seam ? 0.85 : 0.36, seam ? 0 : 0.22);
    });
    share(0.17, (i) => {
      const ring = i % 3;
      const side = random() * figureLap;
      const far = [0.44, 0.3, 0.2][ring];
      const gap = (side * 3) % figureLap < 0.5;
      put(
        Math.cos(side) * far,
        [-0.12, 0.24, 0.7][ring] + (random() < 0.5 ? 0 : 0.022),
        Math.sin(side) * far,
        gap ? 0.04 : 0.56,
        0.08 + ring * 0.08
      );
    });
    share(0.02, () => {
      put((random() - 0.5) * 0.02, 1.08 + random() * 0.03, (random() - 0.5) * 0.02, 1, 0);
    });
  },

  rods({ share, put, random }) {
    const spots = [];
    for (let q = -2; q <= 2; q++) {
      for (let r = Math.max(-2, -q - 2); r <= Math.min(2, -q + 2); r++) {
        spots.push({
          x: (q + r / 2) * 0.3,
          z: r * 0.26,
          top: 0.16 + 0.68 * figureNoise(q * 3.7 + 11, r * 4.1 + 6),
          half: 0.085
        });
      }
    }
    const foot = -0.78;
    share(0.62, (i) => {
      const { x, z, top, half } = spots[i % spots.length];
      const kind = random();
      const corner = Math.floor(random() * 6);
      const along = kind < 0.5 ? 0 : random();
      const a = (corner / 6) * figureLap;
      const b = ((corner + 1) / 6) * figureLap;
      const px = Math.cos(a) * (1 - along) + Math.cos(b) * along;
      const pz = Math.sin(a) * (1 - along) + Math.sin(b) * along;
      const t = kind > 0.86 ? 1 : random();
      const glow = kind > 0.86 ? 0.62 : kind < 0.5 ? 0.5 : 0.13;
      put(x + px * half, foot + t * (top - foot), z + pz * half, glow * (0.45 + 0.75 * t), 0.5 - 0.45 * t);
    });
    share(0.14, (i) => {
      const { x, z, top, half } = spots[i % spots.length];
      const side = random() * figureLap;
      const far = Math.sqrt(random()) * half * 0.82;
      put(x + Math.cos(side) * far, top + 0.002, z + Math.sin(side) * far, 0.12 + 0.3 * Math.pow(random(), 3), 0.18);
    });
    share(0.2, (i) => {
      const { x, z, half } = spots[i % spots.length];
      const side = random() * figureLap;
      const level = i % 2 === 0 ? -0.22 : foot;
      put(x + Math.cos(side) * half * 1.42, level, z + Math.sin(side) * half * 1.42, 0.3, 0.6);
    });
  },

  waves({ share, put, random }) {
    const lines = 46;
    share(0.97, (i, n) => {
      const line = i % lines;
      const each = Math.floor(n / lines);
      const x = (Math.floor(i / lines) / each) * 2.9 - 1.45;
      const z = (line / (lines - 1)) * 1.9 - 0.95;
      const edge = Math.exp(-Math.pow(x / 0.95, 4)) * Math.exp(-Math.pow(z / 0.78, 4));
      put(x, 0, z, 0.1 + 0.5 * edge, 0.75 - 0.55 * edge + 0.1 * random());
    });
  },

  peak({ share, put, random }) {
    const lines = 62;
    share(0.94, (i, n) => {
      const line = i % lines;
      const far = 0.035 + (line / lines) * 1.42;
      const each = n / lines;
      const side = ((Math.floor(i / lines) + 0.5) / each) * figureLap + line * 0.31;
      const high = Math.cos(far * 21) * 0.055 * skyStep(0.1, 0.4, far) + 0.92 * Math.exp(-Math.pow(far / 0.15, 1.05));
      put(
        Math.cos(side) * far,
        -0.5 + high,
        Math.sin(side) * far,
        0.14 + 0.24 * Math.exp(-far * 1.5) + Math.max(Math.cos(far * 21), 0) * 0.22,
        0.2 + far * 0.5
      );
    });
    share(0.02, () => {
      const y = random();
      put((random() - 0.5) * 0.01, 0.34 + y * 0.2, (random() - 0.5) * 0.01, 0.8 * (1 - y), 0);
    });
  },

  isles({ share, put, random, rod, hoop, plate }) {
    const sea = -0.5;
    const land = (x, z) => {
      const hill = 0.36 * Math.exp(-Math.pow(Math.hypot((x - 0.1) / 0.5, z / 0.34), 2.6));
      const low = 0.1 * Math.exp(-Math.pow(Math.hypot((x + 0.52) / 0.42, (z - 0.04) / 0.26), 2));
      const near = 0.1 * Math.exp(-Math.pow(Math.hypot((x - 0.02) / 0.13, (z - 0.56) / 0.1), 2));
      const far = 0.13 * Math.exp(-Math.pow(Math.hypot((x + 0.98) / 0.13, (z + 0.42) / 0.12), 2));
      return Math.max(hill, low, near, far) * (0.62 + 0.85 * figureRise(x * 8 + 3, z * 8 + 5)) - 0.034;
    };
    share(0.27, () => {
      for (let tries = 0; tries < 60; tries++) {
        const x = random() * 2.3 - 1.25;
        const z = random() * 1.5 - 0.75;
        const y = land(x, z);
        if (y > 0 && random() < 0.35 + y * 2.4) {
          const step = Math.abs(((y * 24) % 1) - 0.5) < 0.13;
          put(x, sea + y, z, (step ? 0.4 : 0.13) + y * 0.5, 0.62 - y * 0.9);
          return;
        }
      }
      put(0, sea, 0, 0, 0);
    });
    const top = sea + 0.3;
    const box = [
      [-0.16, 0.17],
      [0.4, 0.17],
      [0.4, -0.15],
      [-0.16, -0.15]
    ];
    box.forEach(([x, z], i) => {
      const [nx, nz] = box[(i + 1) % 4];
      const low = sea + Math.max(land(x, z), 0.02);
      rod(0.004, [x, Math.max(low, top - 0.08), z], [x, top + 0.2, z], 0.36, 0.24);
      rod(0.006, [x, top + 0.2, z], [nx, top + 0.2, nz], 0.5, 0.2);
      plate(0.011, [x, top - 0.02, z], [nx, top - 0.02, nz], [x, top + 0.2, z], 0.16, 0.45);
    });
    const roofs = [
      [0.02, 0.33, 0.2, 0.3, 0.17],
      [0.16, 0.27, 0.22, 0.28, 0.15],
      [0.27, 0.2, 0.2, 0.26, 0.15],
      [0.1, 0.12, 0.27, 0.3, 0.1]
    ];
    for (const [x, y, z, long, deep] of roofs) {
      const a = [x, top + y, z - deep];
      const b = [x + long, top + y - long * 0.46, z - deep];
      const c = [x - 0.02, top + y - 0.05, z + deep * 0.6];
      const d = [b[0] - 0.02, b[1] - 0.05, c[2]];
      plate(0.017, a, b, c, 0.32, 0.1);
      rod(0.0035, a, b, 0.7, 0.03);
      rod(0.0035, c, d, 0.7, 0.03);
      rod(0.002, a, c, 0.7, 0.03);
      rod(0.002, b, d, 0.7, 0.03);
    }
    const heart = [0.02, top + 0.2, -0.02];
    const spot = (level, side, far) => [
      heart[0] + Math.cos(side) * far,
      heart[1] + level,
      heart[2] + Math.sin(side) * far
    ];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * figureLap;
      const b = ((i + 1) / 8) * figureLap;
      rod(0.0028, spot(0, a, 0.125), spot(0.27, a, 0.125), 0.5, 0.14);
      rod(0.0017, spot(0.27, a, 0.125), spot(0.35, (a + b) / 2, 0.062), 0.75, 0);
      rod(0.0017, spot(0.27, b, 0.125), spot(0.35, (a + b) / 2, 0.062), 0.75, 0);
      for (const level of [0, 0.1, 0.19, 0.27]) {
        rod(0.0012, spot(level, a, 0.125), spot(level, b, 0.125), 0.45, 0.16);
      }
    }
    share(0.024, () => {
      const side = random() * figureLap;
      put(...spot(0.02 + 0.2 * Math.pow(random(), 1.6), side, 0.085 * Math.sqrt(random())), 0.75, 0.02);
    });
    const post = [-0.56, 0.02];
    const wide = (t) =>
      0.042 * (1 - 0.35 * t) * (t > 0.73 && t < 0.76 ? 0.55 : 1) * (t > 0.95 ? 1 - (t - 0.95) * 16 : 1);
    share(0.07, () => {
      const t = random();
      const wall = Math.floor(random() * 4);
      const along = random() < 0.55 ? (random() < 0.5 ? -1 : 1) : random() * 2 - 1;
      const half = wide(t);
      const x = wall < 2 ? along * half : wall === 2 ? half : -half;
      const z = wall < 2 ? (wall === 0 ? half : -half) : along * half;
      put(post[0] + x, sea + t * 1.36, post[1] + z, Math.abs(along) === 1 ? 0.62 : 0.2, 0.36 - 0.2 * t);
    });
    share(0.1, () => {
      const t = random();
      const x = 0.68 + 0.52 * t + 0.06 * Math.sin(t * 3);
      const y = sea + 0.52 * Math.pow(Math.sin(Math.PI * Math.min(0.32 + t * 0.7, 1)), 0.75) * (1 - 0.35 * t);
      const thick = 0.045 + 0.075 * Math.exp(-Math.pow((t - 0.1) / 0.24, 2));
      const side = random() * figureLap;
      const rough = 0.7 + 0.6 * figureNoise(t * 14, side * 2.2);
      put(
        x + Math.cos(side) * thick * rough * 0.7,
        y + Math.sin(side) * thick * rough * 0.6,
        0.3 + Math.cos(side + 1.2) * thick * rough,
        0.16 + 0.3 * Math.max(Math.sin(side), 0),
        0.6
      );
    });
    share(0.045, () => {
      const t = random();
      const leg = random() < 0.62;
      const rough = 0.7 + 0.5 * figureNoise(t * 9, leg ? 3 : 8);
      const side = random() * figureLap;
      const x = leg ? 0.69 + 0.03 * t : 1.16;
      put(
        x + Math.cos(side) * 0.07 * rough,
        sea + t * (leg ? 0.48 : 0.24),
        0.3 + Math.sin(side) * 0.08 * rough,
        0.18,
        0.62
      );
    });
    share(0.16, () => {
      const x = random() * 3 - 1.5;
      const lane = Math.round((random() * 2 - 1) * 30) / 30;
      const z = lane * 1.1;
      const y = land(x, z);
      const shore = Math.exp(-Math.pow((y + 0.012) / 0.01, 2));
      put(x, sea, z, y > 0 ? 0 : 0.08 + 0.55 * shore + 0.4 * Math.pow(random(), 9), 0.55);
    });
    share(0.03, (i, n) => {
      const t = i / n;
      const x = -0.1 - 0.95 * Math.pow(1 - t, 1.4) + 0.1 * Math.sin(t * 6.3);
      const z = 1.42 - 0.98 * t;
      put(x, sea + 0.008, z, (Math.floor(t * 26) % 2 === 0 ? 0.8 : 0) * (0.2 + 0.8 * t), -1);
    });
  },

  star({ share, put, random }) {
    const spread = (gold) => () => {
      const pick = Math.floor(random() * 6);
      const t = Math.pow(random(), 1.05);
      const side = random() * figureLap;
      const long = [0.68, 0.68, 0.98, 1.08, 0.42, 0.42][pick];
      const wide = 0.2 * Math.pow(1 - t, 2.1) * (0.35 + 0.65 * Math.sqrt(random()));
      const a = Math.cos(side) * wide;
      const b = Math.sin(side) * wide;
      const spots = [
        [t * long, a, b],
        [-t * long, a, b],
        [a, t * long, b],
        [a, -t * long, b],
        [a, b, t * long],
        [a, b, -t * long]
      ];
      put(...spots[pick], gold * (0.16 + 0.34 * Math.pow(1 - t, 2)), 0);
    };
    share(0.7, spread(1));
    share(0.28, (i, n) => {
      const t = Math.pow(i / n, 0.8);
      const side = 5.6 - t * 5.4;
      const far = 1.62 * Math.pow(1 - t, 0.72) + 0.02;
      const wide = 0.012 + 0.1 * Math.pow(1 - t, 1.4);
      put(
        Math.cos(side) * far + (random() - 0.5) * wide,
        -0.5 * Math.pow(1 - t, 0.9) + (random() - 0.5) * wide,
        Math.sin(side) * far + (random() - 0.5) * wide,
        0.04 + 0.4 * t * t,
        0
      );
    });
  },

  lit({ share, put, random, outline }) {
    const { line } = outline(starShape, 0.098, 0, 0.6);
    share(0.62, (i) => {
      const far = Math.pow(random(), 0.62);
      const [x, y] = line(random());
      const thick = 0.02 + 0.26 * (1 - far);
      put(x * far, y * far, i % 2 === 0 ? thick : -thick, 0.1 + 0.3 * Math.pow(1 - far, 2), 0.2 + 0.5 * far);
    });
    figureShapes.hollow({ share: (part, make) => share(part * 0.4, make), put, random, outline });
  },
  hollow({ share, put, random, outline }) {
    const { line } = outline(starShape, 0.098, 0, 0.6);
    share(0.34, (i, n) => {
      const [x, y] = line((i + random()) / n);
      const layer = i % 2 === 0 ? 0.05 : -0.05;
      const off = (random() + random() - 1) * 0.008;
      put(x + off, y + off, layer, 0.4, 0.45);
    });
    share(0.6, () => {
      const side = random() * figureLap;
      const far = 0.5 + 1.1 * Math.pow(random(), 0.7);
      const thick = (random() + random() + random() - 1.5) * 0.5 * (1.5 - far * 0.6);
      put(Math.cos(side) * far, thick, Math.sin(side) * far, 0.04 + 0.2 * Math.pow(random(), 3), 0.7);
    });
  },

  seed({ share, put, random, outline }) {
    const { line } = outline(starShape, 0.098, 0, 0.6);
    share(1, () => {
      const far = Math.sqrt(random());
      const [x, y] = line(random());
      put(x * far, y * far, (random() - 0.5) * 0.08, 0.22, 0.12, 1);
    });
  }
};

const figureLines = new Map();

function figureLine(shape) {
  if (figureLines.has(shape) === false) {
    const { path, total } = skyLine(shape);
    const spots = Array.from({ length: 241 }, (_, i) => path.getPointAtLength((total * i) / 240));
    figureLines.set(shape, spots);
  }
  return figureLines.get(shape);
}

function figureOutline(random, shape, scale, x, y) {
  const spots = figureLine(shape);
  const pen = document.createElement('canvas').getContext('2d');
  const area = new Path2D(shape);
  const box = {
    left: Math.min(...spots.map((spot) => spot.x)),
    top: Math.min(...spots.map((spot) => spot.y)),
    right: Math.max(...spots.map((spot) => spot.x)),
    low: Math.max(...spots.map((spot) => spot.y))
  };
  const place = (px, py) => [(px - x) * scale, (y - py) * scale];
  return {
    line: (t) => {
      const at = (t % 1) * 240;
      const i = Math.floor(at);
      const a = spots[i];
      const b = spots[i + 1];
      return place(a.x + (b.x - a.x) * (at - i), a.y + (b.y - a.y) * (at - i));
    },
    inside: () => {
      for (let i = 0; i < 80; i++) {
        const px = box.left + random() * (box.right - box.left);
        const py = box.top + random() * (box.low - box.top);
        if (pen.isPointInPath(area, px, py)) {
          return place(px, py);
        }
      }
      return [0, 0];
    }
  };
}

function buildFigure(name, count) {
  const random = skyRandom(97 + name.length * 13);
  const dots = new Float32Array(count * 6);
  let at = 0;
  const put = (x, y, z, light, hue = 0, fix = 0) => {
    if (at < count) {
      dots.set([x, y, z, light, hue, fix], at * 6);
      at += 1;
    }
  };
  const share = (part, make) => {
    const total = Math.max(1, Math.round(part * count));
    for (let i = 0; i < total; i++) {
      make(i, total);
    }
  };
  const ball = (far) => {
    const up = random() * 2 - 1;
    const side = random() * figureLap;
    const r = Math.cbrt(random()) * far;
    const flat = Math.sqrt(1 - up * up) * r;
    return [Math.cos(side) * flat, up * r, Math.sin(side) * flat];
  };
  const jag = (wide) => (random() + random() - 1) * wide;
  const rod = (part, a, b, light, hue) => {
    share(part, (i, n) => {
      const t = (i + random()) / n;
      put(
        a[0] + (b[0] - a[0]) * t + jag(0.003),
        a[1] + (b[1] - a[1]) * t + jag(0.003),
        a[2] + (b[2] - a[2]) * t + jag(0.003),
        light,
        hue
      );
    });
  };
  const hoop = (part, [x, y, z], far, thick, light, hue) => {
    share(part, () => {
      const side = random() * figureLap;
      const wide = far + jag(0.004);
      put(
        x + Math.cos(side) * wide,
        y + (random() - 0.5) * thick,
        z + Math.sin(side) * wide,
        light * (0.6 + 0.6 * random()),
        hue
      );
    });
  };
  const plate = (part, a, b, c, light, hue) => {
    share(part, () => {
      const u = random();
      const v = random();
      const spot = a.map((from, k) => from + (b[k] - from) * u + (c[k] - from) * v);
      put(...spot, light * (0.5 + random()), hue);
    });
  };
  const outline = (...parts) => figureOutline(random, ...parts);
  figureShapes[name]({ share, put, random, ball, rod, hoop, plate, outline });
  return dots;
}

const figurePlace = `#version 300 es
precision highp float;
layout(location = 0) in vec4 from;
layout(location = 1) in vec2 fromKind;
layout(location = 2) in vec4 to;
layout(location = 3) in vec2 toKind;
uniform vec2 size;
uniform vec4 stand;
uniform vec4 turn;
uniform float form;
uniform float grain;
uniform float show;
uniform float pit;
uniform float glow;
uniform float mirror;
uniform float lid;
uniform vec4 page;
uniform vec2 wave;
uniform vec3 dyes[6];
uniform vec3 base;
${skyRim}
out vec3 tint;
out float soft;

vec3 dye(float hue, int set) {
  vec3 c = mix(vec3(0.92, 0.98, 1.0), dyes[set], smoothstep(0.0, 0.42, hue));
  c = mix(c, dyes[set + 1], smoothstep(0.36, 0.70, hue));
  return mix(c, dyes[set + 2], smoothstep(0.64, 1.0, hue));
}

void main() {
  float seed = fract(float(gl_VertexID) * 0.61803399);
  float other = fract(float(gl_VertexID) * 0.75487767);
  float t = clamp(form * 1.55 - 0.55 * seed, 0.0, 1.0);
  t = t * t * (3.0 - 2.0 * t);
  float air = sin(3.14159 * t);
  vec3 p = mix(from.xyz, to.xyz, t);
  float fix = mix(fromKind.y, toKind.y, t);
  p += air * vec3(sin(seed * 41.0 + p.y * 2.0), 0.6 * cos(other * 57.0), sin(other * 91.0 + p.x * 2.0)) * 0.16;
  if (wave.x > 0.0) {
    float edge = exp(-pow(abs(p.x) / 0.95, 4.0)) * exp(-pow(abs(p.z) / 0.78, 4.0));
    float lane = p.z * 2.2;
    float beat = sin(p.x * wave.y + lane) * 0.6 + sin(p.x * wave.y * 1.9 - lane * 1.7 + 1.0) * 0.32;
    p.y += (beat + sin(p.x * wave.y * 0.41 + lane * 0.6) * 0.4) * edge * 0.34 * wave.x * t;
  }
  vec3 q = mix(vec3(p.x * turn.y + p.z * turn.x, p.y, p.z * turn.y - p.x * turn.x), p, fix);
  vec3 r = mix(vec3(q.x, q.y * turn.w - q.z * turn.z, q.z * turn.w + q.y * turn.z), p, fix);
  float near = 3.6 / (3.6 - r.z);
  float far = length(r.xy * near);
  vec2 at = stand.xy + r.xy * near * stand.z;
  float light = mix(from.w, to.w, t) * (1.0 - 0.45 * air);
  light *= mix(0.42, 1.12, smoothstep(-1.1, 1.0, r.z));
  if (pit > 0.0 && fix < 0.5) {
    light *= mix(1.0, smoothstep(pit * 0.93, pit * 1.02, far), step(r.z, 0.02));
  }
  float wide = mix(0.74 + 0.7 * pow(other, 5.0), 1.0 + 1.2 * pow(other, 5.0), glow);
  wide *= grain * mix(0.74, 1.36, smoothstep(-1.0, 1.0, r.z));
  float shown = show;
  if (mirror > 0.0) {
    at.y = stand.w + (stand.w - at.y) * 0.82;
    if (at.y > stand.w + 2.0 || (t > 0.5 ? toKind.x : fromKind.x) < -0.5) {
      shown = 0.0;
    }
    float down = max(stand.w - at.y, 0.0) / stand.z;
    at.x += sin(at.y * 0.09 / grain + seed * 0.9) * (1.5 + 9.0 * down) * grain;
    at.y += (seed - 0.5) * (2.0 + 22.0 * down) * grain;
    shown *= mirror * exp(-down * 2.1);
    wide *= 1.25;
  }
  vec2 word = max(abs(at - page.xy) - page.zw, 0.0) / (22.0 * grain);
  shown *= 1.0 - exp(-dot(word, word));
  if (gate.w > 0.001) {
    shown *= 1.0 - smoothstep(-16.0, -4.0, starRim((at - gate.xy) / gate.z) * gate.z);
  }
  shown *= mix(1.0, 1.0 - smoothstep(pit * 0.965, pit * 0.99, far), glow);
  shown *= 1.0 - smoothstep(lid - 46.0 * grain, lid, at.y);
  vec3 paint = mix(dye(fromKind.x, 0), dye(toKind.x, 3), t);
  float hue = mix(fromKind.x, toKind.x, t);
  vec3 line = mix(base, paint * vec3(0.46, 0.38, 0.60), smoothstep(0.12, 0.55, hue));
  vec3 ink = (1.0 - line) * min(light * 2.3 + 0.12, 0.97) * smoothstep(0.004, 0.03, light);
  tint = mix(ink, paint * light * 1.25, glow) * shown;
  soft = wide;
  gl_PointSize = wide * 5.0 + 1.0;
  gl_Position = max(tint.r, tint.b) < 0.004 ? vec4(2.0, 2.0, 0.0, 1.0) : vec4(at / size * 2.0 - 1.0, 0.0, 1.0);
}`;

const figurePaint = `#version 300 es
precision mediump float;
in vec3 tint;
in float soft;
uniform highp float glow;
out vec4 color;
void main() {
  float r = length(gl_PointCoord - 0.5) * (soft * 5.0 + 1.0) / soft;
  float light = max(exp(-r * r * 1.5) + 0.09 * exp(-r * 1.3) - 0.004, 0.0);
  color = vec4(tint * mix(1.0 - smoothstep(0.70, 1.30, r), light, glow), 1.0);
}`;

const figureMove = {
  show: skySpring(0, 8.2, 0.003),
  form: skySpring(1, 4.6, 0.002),
  turn: skySpring(0, 3.2, 0.0006),
  lean: skySpring(0, 5, 0.0006),
  tilt: skySpring(0.2, 5, 0.0006),
  size: skySpring(1, 5),
  pit: skySpring(0, 5),
  wave: skySpring(0, 5),
  beat: skySpring(8, 5, 0.01),
  x: skySpring(0, 5, 0.05),
  y: skySpring(0, 5, 0.05),
  wide: skySpring(1, 5, 0.05),
  water: skySpring(0, 5, 0.05)
};
const figureNow = { name: '', count: 0, from: null, to: null, dyes: [] };
const figureStore = new Map();

function figureStage() {
  return bsLayer !== 'reader' || bsReader.classList.contains('has-image') ? null : skyPlan.stand;
}

function figureOf(entry, section) {
  if (entry.name !== 'Rover' && (section === undefined || hasRecords(section) === false)) {
    return 'hollow';
  }
  return figureNames[plainName(section?.title)] ?? figureNames[entry.name] ?? 'lit';
}

function figureBuffer(dots, buffer = skyInk.gl.createBuffer()) {
  const { gl } = skyInk;
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, dots, gl.STATIC_DRAW);
  return { dots, buffer };
}

function storedFigure(name) {
  if (figureStore.has(name) === false) {
    figureStore.set(name, figureBuffer(buildFigure(name, figureNow.count)));
  }
  return figureStore.get(name);
}

function countFigures() {
  const count = skyPlan.tall ? 14000 : 24000;
  if (figureNow.count === count) {
    return;
  }
  for (const { buffer } of figureStore.values()) {
    skyInk.gl.deleteBuffer(buffer);
  }
  figureStore.clear();
  Object.assign(figureNow, { name: '', count, from: null, to: null });
}

function readyFigures() {
  if (skyInk.on === false || bsFrame !== 0) {
    return;
  }
  countFigures();
  const entries = sectorData[currentSector]?.entries ?? [];
  const names = entries.flatMap((entry) => entry.sections.map((section) => figureOf(entry, section)));
  const next = ['seed', ...names].find((name) => figureStore.has(name) === false);
  if (next !== undefined) {
    whenIdle(() => {
      if (bsFrame === 0) {
        storedFigure(next);
        readyFigures();
      }
    });
  }
}

function dotAt(from, to, form, i, out) {
  const seed = (i * 0.61803399) % 1;
  const other = (i * 0.75487767) % 1;
  const part = skyStep(0, 1, form * 1.55 - 0.55 * seed);
  const air = Math.sin(Math.PI * part) * 0.16;
  const at = i * 6;
  for (let k = at; k < at + 6; k++) {
    out[k] = skyMix(from[k], to[k], part);
  }
  out[at] += air * Math.sin(seed * 41 + out[at + 1] * 2);
  out[at + 2] += air * Math.sin(other * 91 + out[at] * 2);
  out[at + 1] += air * 0.6 * Math.cos(other * 57);
}

function keptFigure() {
  const { from, to, count } = figureNow;
  const { at } = figureMove.form;
  if (at === 1) {
    return to;
  }
  const dots = new Float32Array(count * 6);
  for (let i = 0; i < count; i++) {
    dotAt(from.dots, to.dots, at, i, dots);
  }
  skyInk.kept ??= skyInk.gl.createBuffer();
  return figureBuffer(dots, skyInk.kept);
}

function linkFigure() {
  const { gl, dots } = skyInk;
  gl.bindVertexArray(dots);
  [figureNow.from, figureNow.to].forEach(({ buffer }, i) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(i * 2);
    gl.enableVertexAttribArray(i * 2 + 1);
    gl.vertexAttribPointer(i * 2, 4, gl.FLOAT, false, 24, 0);
    gl.vertexAttribPointer(i * 2 + 1, 2, gl.FLOAT, false, 24, 16);
  });
  gl.bindVertexArray(null);
}

function aimFigure(jump = false) {
  const { show, lean } = figureMove;
  const stage = figureStage();
  show.to = stage === null ? 0 : 1;
  show.pull = stage === null ? 13 : 7;
  if (stage === null) {
    lean.to = 0;
    return;
  }
  for (const [name, value] of Object.entries(stage)) {
    figureMove[name].to = value;
    if (jump || show.at < 0.02) {
      skySnap(figureMove[name]);
    }
  }
}

function showFigure(jump = false) {
  if (skyInk.filled === false || figureStage() === null) {
    return;
  }
  countFigures();
  const { show, form, turn, tilt, size, pit, wave } = figureMove;
  const entry = sectorData[currentSector].entries[currentEntry];
  const name = figureOf(entry, entry.sections[readerTrack]);
  const fresh = figureNow.to === null || show.at < 0.02;
  if (fresh === false && figureNow.name === name) {
    return;
  }
  const look = figureLooks[name];
  const before = figureNow.dyes.slice(0, 9);
  const dyes = fresh ? look.dyes : before.map((value, i) => skyMix(value, figureNow.dyes[i + 9], form.at));
  const from = fresh ? storedFigure('seed') : keptFigure();
  Object.assign(figureNow, { name, from, to: storedFigure(name), dyes: [...dyes, ...look.dyes] });
  linkFigure();
  Object.assign(form, { at: 0, to: 1, speed: 0 });
  tilt.to = look.tilt;
  size.to = look.size;
  pit.to = name === 'hole' ? 0.36 : 0;
  wave.to = name === 'waves' ? 1 : 0;
  if (fresh) {
    [tilt, size, pit, wave].forEach((move) => skySnap(move));
    skySnap(turn, look.turn - figureSwing * 2.5);
  } else {
    turn.at = look.turn + wrapAngle(turn.at - look.turn);
    turn.speed = -figureSwing * turn.pull * Math.E;
  }
  turn.to = look.turn;
  if (jump || reduceMotion) {
    [form, turn, tilt, size, pit, wave].forEach((move) => skySnap(move));
  }
}

function figureRadius() {
  return figureMove.wide.at * figureMove.size.at;
}

function drawFigure() {
  const { show, form, turn, lean, tilt, pit, wave, beat, x, y, wide, water } = figureMove;
  if (show.at < 0.004 || figureNow.to === null) {
    return;
  }
  const { gl, kits, ratio, canvas, dots } = skyInk;
  const { count } = figureNow;
  const kit = kits.figure;
  const high = canvas.height;
  const side = turn.at + lean.at;
  const warm = skyWarm.at;
  gl.useProgram(kit.program);
  gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_COLOR);
  sendGate(kit);
  kit.set('size', canvas.width, high);
  kit.set('stand', x.at * ratio, high - y.at * ratio, figureRadius() * ratio, high - water.at * ratio);
  kit.set('turn', Math.sin(side), Math.cos(side), Math.sin(tilt.at), Math.cos(tilt.at));
  kit.set('form', form.at);
  kit.set('grain', ratio * Math.max(wide.at / 250, 0.8));
  kit.set('base', skyMix(0.02, 0.27, warm), skyMix(0.07, 0.13, warm), skyMix(0.2, 0.03, warm));
  kit.set('lid', high - skyPlan.lid * ratio);
  kit.set('pit', pit.at);
  kit.set('wave', wave.at, beat.at);
  kit.set('page', ...pageSpot());
  kit.set('glow', 0);
  kit.set('show', show.at);
  gl.uniform3fv(kit.place('dyes'), figureNow.dyes);
  gl.bindVertexArray(dots);
  if (currentSector !== 3) {
    kit.set('mirror', 0.44);
    gl.drawArrays(gl.POINTS, 0, count);
  }
  kit.set('mirror', 0);
  gl.drawArrays(gl.POINTS, 0, count);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
  if (pit.at > 0.02) {
    kit.set('glow', 1);
    kit.set('show', show.at * 0.9);
    gl.drawArrays(gl.POINTS, 0, count);
  }
}

bsReader.addEventListener('pointermove', (event) => {
  if (bsLayer !== 'reader' || reduceMotion || event.pointerType !== 'mouse') {
    return;
  }
  const x = event.clientX - bsSection.getBoundingClientRect().left;
  figureMove.lean.to = ((x - skyPlan.stand.x) / skyPlan.W) * 0.34;
  figureMove.beat.to = 4 + (x / skyPlan.W) * 12;
  wakeBs();
});
