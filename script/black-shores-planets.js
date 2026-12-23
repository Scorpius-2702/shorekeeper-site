const bsSpace = document.querySelector('.bs-space');
const orbitTime = 90;
const spaceRings = [
  { radius: 2.7, width: 0.62, turn: 1 / 0.55, phase: 0.9, stony: 0.5, shine: 0.3, dust: 1700, rocks: 90 },
  { radius: 4.7, width: 0.8, turn: 1 / 0.78, phase: 2.2, stony: 0.3, shine: 0.24, dust: 1900, rocks: 110 },
  { radius: 6.7, width: 0.95, turn: 1, phase: 0.2, stony: 0.15, shine: 0.2, dust: 2100, rocks: 130 }
];
const rockColors = { dark: [66, 64, 61], stony: [146, 124, 100] };
const planetKinds = {
  'Shorekeeper': 'shorekeeper',
  'Rover': 'rover',
  'Consultant': 'consultant',
  'Bloom Bearer': 'bloom',
  'Blake Bloom': 'blake',
  'Tethys System': 'tethys',
  'Anchor': 'anchor',
  'Modulation Device': 'modulation',
  'Black Shores Archipelago': 'archipelago',
  "Tethys' Deep": 'deep'
};
const emblemShapes = [
  [[163, 225, 159, 225, 56, 339, 56, 343, 109, 347, 127, 345], [145, 249, 147, 254, 123, 333, 119, 337, 72, 335, 70, 329]],
  [[-214, 189, -228, 201, -228, 207, -186, 286, -186, 247, -194, 219, -210, 191]],
  [[-342, 73, -443, 314, -263, 276, -269, 254, -277, 254, -376, 276, -388, 276, -395, 280, -415, 280, -372, 160, -340, 83]],
  [[66, 67, 31, 65, 17, 61, 11, 63, -169, 225, -177, 239, -177, 298]],
  [[334, 148, 244, 28, 234, 20, 309, 134, 305, 138, 293, 138, 137, 170, 129, 174, 78, 181, 52, 207, 52, 211, 133, 191, 145, 191, 208, 176, 332, 152]],
  [[-435, -79, -451, -75, -500, -49, -472, 75, -468, 69], [-447, -71, -445, -65, -466, 22, -468, 41, -474, 43, -494, -37, -494, -49]],
  [[319, -150, 313, -150, 190, -32, 246, 79, 242, 83, 106, 69, 82, 71, -177, 321, -177, 414, 117, 107, 100, 95, 100, 89, 269, 101, 220, 6, 220, 0, 342, -128]],
  [[-421, -176, -397, -110, -186, 408, -186, 320, -238, 213, -244, 213, -250, 221, -253, 219, -255, 176, -360, -41, -358, -47, -350, -37, -259, 146, -255, 146, -257, 108]],
  [[500, -280, 348, -249, 356, -247, 362, -250, 376, -250, 384, -254, 397, -254, 405, -258, 419, -258, 470, -270, 478, -268, 344, -146, 352, -140, 360, -144]],
  [[-350, -268, -346, -256, -334, -249, -319, -250, -309, -258, -269, -256, -299, -268, -307, -276, -309, -284, -322, -292, -338, -288, -346, -280]],
  [[269, -325, 194, -302, 190, -296, 194, -294, 236, -310, 240, -306, 182, -187, 182, -181, 194, -176, 210, -176, 246, -168, 265, -176, 273, -174, 167, -77, 182, -45, 186, -45, 305, -162, 283, -179, 200, -189, 196, -193, 210, -199]],
  [[-366, -355, -368, -339, -362, -329, -354, -325, -342, -325, -334, -329, -299, -312, -322, -335, -324, -355, -336, -367, -352, -367]],
  [[-281, -371, -291, -361, -295, -351, -291, -339, -279, -331, -265, -331, -238, -304, -253, -335, -250, -359, -259, -371]],
  [[-198, -410, -188, -393, -182, -393, -169, -400, -171, -406, -186, -406]],
  [[226, -377, 48, -335, 29, -327, 9, -316, -17, -290, -27, -274, -29, -282, -25, -288, -23, -314, -25, -325, -33, -339, -125, -414, -129, -410, -141, -375, -147, -367, -177, -369, -129, -349, -123, -349, -119, -355, -102, -310, -92, -308, -68, -314, -64, -312, -68, -306, -100, -288, -88, -241, -90, -239, -123, -276, -151, -268, -155, -270, -123, -302, -123, -341, -161, -325, -180, -274, -180, -243, -175, -229, -159, -213, -161, -211, -190, -223, -226, -217, -271, -189, -267, -181, -269, -178, -291, -178, -364, -132, -362, -128, -261, -65, -224, -65, -196, -79, -192, -77, -222, -43, -236, -10, -244, 178, -90, 41, -70, 4, -66, -16, -68, -36, -64, -41, -58, -24, -46, -4, -31, 10, -3, 22, 200, 41, 117, -136, 102, -152, 84, -162, 70, -166, 48, -166, 40, -170, 68, -176, 86, -183, 109, -199, 125, -215], [-119, -69, -117, -63, -143, -20, -111, 10, -113, 12, -149, 4, -157, 6, -192, 75, -196, 77, -198, 69, -194, 65, -175, -2, -200, -22, -163, -28], [72, -126, 74, -122, 56, -95, 56, -85, 111, -24, 107, -22, 36, -63, 29, -61, -5, -30, -7, -36, 13, -77, -23, -110, -17, -112, 17, -105, 35, -105], [-50, -152, -46, -148, -46, -136, -56, -126, -68, -126, -74, -134, -70, -146, -58, -154], [-218, -195, -216, -168, -212, -164, -175, -152, -167, -146, -173, -142, -218, -142, -226, -130, -234, -107, -240, -101, -246, -140, -250, -146, -281, -142, -297, -144, -240, -166, -224, -191], [125, -320, 66, -272, 66, -260, 78, -231, 76, -225, 42, -249, 36, -249, 7, -215, 3, -217, 27, -268, 19, -294, 21, -300, 52, -286, 121, -321]]
];
const planetSize = { width: 384, height: 192 };
const planetPixels = {};
let THREE = null;
let space = null;

function waveNoise() {
  const waves = [];
  for (let i = 0; i < 7; i++) {
    waves.push({ size: 3 + Math.random() * 60, shift: Math.random() * Math.PI * 2, weight: 0.3 + Math.random() * 0.7 });
  }
  return (r) => {
    let sum = 0;
    let total = 0;
    for (const wave of waves) {
      sum += wave.weight * Math.sin(r * wave.size + wave.shift);
      total += wave.weight;
    }
    return 0.5 + 0.5 * sum / total;
  };
}

function bellRandom() {
  let u = 0;
  let v = 0;
  while (u === 0) {
    u = Math.random();
  }
  while (v === 0) {
    v = Math.random();
  }
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function hashCell(x, y, z, seed) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683) ^ Math.imul(seed, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

function valueNoise(x, y, z, seed) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const z0 = Math.floor(z);
  let u = x - x0;
  let v = y - y0;
  let w = z - z0;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  w = w * w * (3 - 2 * w);
  const a = hashCell(x0, y0, z0, seed);
  const b = hashCell(x0 + 1, y0, z0, seed);
  const c = hashCell(x0, y0 + 1, z0, seed);
  const d = hashCell(x0 + 1, y0 + 1, z0, seed);
  const e = hashCell(x0, y0, z0 + 1, seed);
  const f = hashCell(x0 + 1, y0, z0 + 1, seed);
  const g = hashCell(x0, y0 + 1, z0 + 1, seed);
  const h = hashCell(x0 + 1, y0 + 1, z0 + 1, seed);
  const ab = a + (b - a) * u;
  const cd = c + (d - c) * u;
  const ef = e + (f - e) * u;
  const gh = g + (h - g) * u;
  const bottom = ab + (cd - ab) * v;
  const top = ef + (gh - ef) * v;
  return bottom + (top - bottom) * w;
}

function layeredNoise(x, y, z, seed, octaves = 5) {
  let amount = 0.5;
  let scale = 1;
  let sum = 0;
  let total = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amount * valueNoise(x * scale, y * scale, z * scale, seed + i * 17);
    total += amount;
    amount *= 0.5;
    scale *= 2.03;
  }
  return sum / total;
}

function smoothStep(from, to, value) {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

function mixColor(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function hexColor(value) {
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function thinLine(value, width) {
  return 1 - smoothStep(0, width, Math.abs(value - 0.5));
}

const planetStyles = {
  shorekeeper: {
    radius: 0.52, tilt: 0.3, spin: 0.25, roughness: 0.5, lights: true, seed: 3,
    paint(x, y, z, lat, lon, out) {
      const depth = layeredNoise(x * 2.5, y * 2.5, z * 2.5, 3);
      let color = mixColor(hexColor(0x4f8fc8), hexColor(0x9fcff0), smoothStep(0.28, 0.72, depth));
      const warp = layeredNoise(x * 1.4, y * 1.4, z * 1.4, 6, 3);
      const cloud = layeredNoise(x * 1.5 + warp * 1.4, y * 6 + warp * 2.6, z * 1.5 + warp * 1.4, 10, 4);
      color = mixColor(color, hexColor(0xf5f9fd), smoothStep(0.58, 0.72, cloud) * 0.92);
      color = mixColor(color, hexColor(0xf2f7fc), smoothStep(0.88, 0.95, Math.abs(y)));
      out.color = color;
      if (cloud < 0.56 && hashCell(Math.floor(lon * 420), Math.floor(lat * 420), 3, 3) > 0.9965) {
        out.light = [190, 220, 255];
      }
    }
  },
  rover: {
    radius: 0.5, tilt: 0.4, spin: 0.35, roughness: 0.55, bump: true, seed: 5,
    paint(x, y, z, lat, lon, out) {
      const warp = layeredNoise(x * 2, y * 2, z * 2, 5, 4);
      const marble = layeredNoise(x * 1.6 + warp * 2.2, y * 1.6 + warp * 2.2, z * 1.6 + warp * 2.2, 7);
      let color = mixColor(hexColor(0x0f1014), hexColor(0x24252b), smoothStep(0.3, 0.7, layeredNoise(x * 4, y * 4, z * 4, 10, 4)));
      const veins = Math.max(thinLine(marble, 0.03), thinLine(marble + 0.18, 0.02) * 0.8, thinLine(marble - 0.2, 0.016) * 0.6);
      color = mixColor(color, hexColor(0xe2e3e8), veins * 0.95);
      const gold = layeredNoise(x * 2.2 - warp, y * 2.2 + warp, z * 2.2 - warp, 14, 4);
      color = mixColor(color, hexColor(0xd4b06a), thinLine(gold, 0.018));
      const center = [Math.cos(0.6) * Math.cos(1), Math.sin(0.6), Math.cos(0.6) * Math.sin(1)];
      const distance = Math.acos(Math.max(-1, Math.min(1, x * center[0] + y * center[1] + z * center[2])));
      const ripple = 0.5 + 0.5 * Math.cos(distance * 30);
      const reach = 1 - smoothStep(0.05, 0.75, distance);
      out.color = color;
      out.height = 0.5 + (ripple - 0.5) * reach * 0.5 + (marble - 0.5) * 0.35;
    }
  },
  consultant: {
    radius: 0.46, tilt: 0.35, spin: 0.5, roughness: 0.85, seed: 7,
    paint(x, y, z, lat, lon, out) {
      const land = layeredNoise(x * 1.8, y * 1.8, z * 1.8, 7, 6);
      let color = hexColor(0x1a2430);
      if (land > 0.5) {
        const palette = [0x8e7148, 0x5a6640, 0x6c6760, 0x86553a];
        const pick = layeredNoise(x * 1.1, y * 1.1, z * 1.1, 18, 2);
        color = hexColor(palette[Math.min(3, Math.floor(pick * 4))]);
        color = mixColor(color, color.map((value) => value * 0.75), layeredNoise(x * 7, y * 7, z * 7, 11, 3));
        color = mixColor(hexColor(0x3a4650), color, smoothStep(0.5, 0.53, land));
      }
      const cloud = layeredNoise(x * 3, y * 7, z * 3, 13, 4);
      out.color = mixColor(color, hexColor(0xe6e9ec), smoothStep(0.66, 0.8, cloud) * 0.7);
    }
  },
  bloom: {
    radius: 0.46, tilt: 0.2, spin: 0.45, roughness: 0.8, seed: 9,
    paint(x, y, z, lat, lon, out) {
      const land = layeredNoise(x * 1.7, y * 1.7, z * 1.7, 9, 6);
      let color = hexColor(0x1f5c66);
      if (land > 0.47) {
        color = mixColor(hexColor(0x3f6e3c), hexColor(0x7a9a52), layeredNoise(x * 5, y * 5, z * 5, 11, 4));
        const blossom = layeredNoise(x * 14, y * 14, z * 14, 17, 3);
        color = mixColor(color, hexColor(0xf1dbe2), smoothStep(0.62, 0.7, blossom) * 0.9);
        color = mixColor(hexColor(0xd9cfa8), color, smoothStep(0.47, 0.5, land));
      }
      const cloud = layeredNoise(x * 2.6, y * 6, z * 2.6, 15, 4);
      out.color = mixColor(color, hexColor(0xf4f6f8), smoothStep(0.64, 0.78, cloud) * 0.75);
    }
  },
  blake: {
    radius: 0.44, tilt: 0.45, spin: 0.8, roughness: 0.8, ring: 'blake', seed: 11,
    paint(x, y, z, lat, lon, out) {
      const turbulence = layeredNoise(x * 3, y * 9, z * 3, 11);
      const band = 0.5 + 0.5 * Math.sin((lat + (turbulence - 0.5) * 0.1) * 18 + Math.sin(lat * 5) * 1.5);
      const color = mixColor(hexColor(0x1a1626), hexColor(0x4a3f63), smoothStep(0.2, 0.85, band));
      out.color = mixColor(color, hexColor(0x8c84a8), smoothStep(0.8, 0.95, band) * 0.4);
    }
  },
  tethys: {
    radius: 0.5, tilt: 0.25, spin: 0.3, roughness: 0.7, lights: true, seed: 13,
    paint(x, y, z, lat, lon, out) {
      const height = layeredNoise(x * 1.6, y * 1.6, z * 1.6, 13, 6);
      const step = (height * 14) % 1;
      const contour = 1 - smoothStep(0, 0.07, Math.min(step, 1 - step));
      out.color = mixColor(mixColor(hexColor(0x0a1222), hexColor(0x1c2a44), height), hexColor(0x8fd3ff), contour * 0.55);
      out.light = [contour * 70, contour * 150, contour * 200];
      if (hashCell(Math.floor(lon * 140), Math.floor(lat * 140), 5, 13) > 0.988) {
        out.light = [230, 240, 255];
      }
    }
  },
  anchor: {
    radius: 0.44, tilt: 0.1, spin: 0.4, roughness: 0.45, seed: 15,
    paint(x, y, z, lat, lon, out) {
      let color = mixColor(hexColor(0xc9ccd1), hexColor(0xe4e6e9), layeredNoise(x * 3, y * 3, z * 3, 15, 3));
      const stripe = (Math.abs(lat) / (Math.PI / 12)) % 1;
      color = mixColor(color, hexColor(0x8e939b), (1 - smoothStep(0, 0.06, Math.min(stripe, 1 - stripe))) * 0.8);
      out.color = mixColor(color, hexColor(0xf6f7f8), smoothStep(1.3, 1.38, Math.abs(lat)));
    }
  },
  modulation: {
    radius: 0.44, tilt: 0.4, spin: 0.9, roughness: 0.75, ring: 'wave', seed: 17,
    paint(x, y, z, lat, lon, out) {
      const wave = lat + 0.07 * Math.sin(lon * 6) + 0.04 * Math.sin(lon * 13 + 1);
      const band = 0.5 + 0.5 * Math.sin(wave * 24);
      const color = mixColor(hexColor(0x20252e), hexColor(0x4a5566), smoothStep(0.3, 0.7, band));
      out.color = mixColor(color, hexColor(0x8fb8c8), smoothStep(0.94, 1, band) * 0.5);
    }
  },
  archipelago: {
    radius: 0.48, tilt: 0.3, spin: 0.4, roughness: 0.55, seed: 19,
    paint(x, y, z, lat, lon, out) {
      const land = layeredNoise(x * 2.4, y * 2.4, z * 2.4, 19, 6);
      let color = mixColor(hexColor(0x0b1c2e), hexColor(0x17324c), layeredNoise(x * 5, y * 5, z * 5, 20, 3));
      if (land > 0.56) {
        color = mixColor(hexColor(0x18181b), hexColor(0x2a2a2e), layeredNoise(x * 9, y * 9, z * 9, 21, 3));
      }
      color = mixColor(color, hexColor(0xe9eff3), (1 - smoothStep(0, 0.012, Math.abs(land - 0.56))) * 0.95);
      const mist = layeredNoise(x * 2, y * 5, z * 2, 25, 4);
      out.color = mixColor(color, hexColor(0xc9d3dc), smoothStep(0.6, 0.8, mist) * 0.55);
    }
  },
  deep: {
    radius: 0.44, tilt: 0.35, spin: 0.6, roughness: 0.7, bump: true, ring: 'data', seed: 23,
    paint(x, y, z, lat, lon, out) {
      const crust = layeredNoise(x * 2, y * 2, z * 2, 23);
      const warp = layeredNoise(x * 2, y * 2, z * 2, 27, 3);
      const crack = thinLine(layeredNoise(x * 3 + warp * 2, y * 3 + warp * 2, z * 3 + warp * 2, 31), 0.03);
      out.color = mixColor(mixColor(hexColor(0xc4d4e2), hexColor(0xe6eef5), crust), hexColor(0x132a46), crack);
      out.height = 0.6 - crack * 0.5 + (crust - 0.5) * 0.2;
    }
  },
  plain: {
    radius: 0.44, tilt: 0.2, spin: 0.4, roughness: 0.9, seed: 29,
    paint(x, y, z, lat, lon, out) {
      out.color = mixColor(hexColor(0x55585e), hexColor(0x9a9ca1), layeredNoise(x * 3, y * 3, z * 3, 29));
    }
  }
};

function paintTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function paintRows(kind, count) {
  const style = planetStyles[kind];
  const width = planetSize.width;
  const height = planetSize.height;
  if (planetPixels[kind] === undefined) {
    planetPixels[kind] = {
      row: 0,
      color: new ImageData(width, height),
      bump: style.bump ? new ImageData(width, height) : null,
      light: style.lights ? new ImageData(width, height) : null
    };
  }
  const state = planetPixels[kind];
  const last = Math.min(height, state.row + count);
  const out = {};
  for (; state.row < last; state.row++) {
    const lat = (0.5 - (state.row + 0.5) / height) * Math.PI;
    for (let column = 0; column < width; column++) {
      const lon = (column + 0.5) / width * Math.PI * 2;
      out.color = [0, 0, 0];
      out.height = 0.5;
      out.light = [0, 0, 0];
      style.paint(Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon), lat, lon, out);
      const k = (state.row * width + column) * 4;
      state.color.data[k] = out.color[0];
      state.color.data[k + 1] = out.color[1];
      state.color.data[k + 2] = out.color[2];
      state.color.data[k + 3] = 255;
      if (state.bump !== null) {
        state.bump.data.fill(out.height * 255, k, k + 3);
        state.bump.data[k + 3] = 255;
      }
      if (state.light !== null) {
        state.light.data[k] = out.light[0];
        state.light.data[k + 1] = out.light[1];
        state.light.data[k + 2] = out.light[2];
        state.light.data[k + 3] = 255;
      }
    }
  }
  return state.row >= height;
}

function warmPlanets(deadline) {
  const kinds = Object.keys(planetStyles);
  for (const kind of kinds) {
    let done = false;
    while (done === false && deadline.timeRemaining() > 2) {
      done = paintRows(kind, 4);
    }
    if (done === false) {
      whenIdle(warmPlanets);
      return;
    }
  }
}

function planetTexture(kind) {
  if (space.textures[kind] !== undefined) {
    return space.textures[kind];
  }
  paintRows(kind, planetSize.height);
  const state = planetPixels[kind];
  const toTexture = (image, color) => {
    const texture = paintTexture(planetSize.width, planetSize.height, (ctx) => {
      ctx.putImageData(image, 0, 0);
    });
    if (color === false) {
      texture.colorSpace = THREE.NoColorSpace;
    }
    texture.anisotropy = 4;
    return texture;
  };
  space.textures[kind] = {
    color: toTexture(state.color, true),
    bump: state.bump === null ? null : toTexture(state.bump, false),
    light: state.light === null ? null : toTexture(state.light, true)
  };
  return space.textures[kind];
}

function ringTexture(look) {
  const key = `ring-${look}`;
  if (space.textures[key] !== undefined) {
    return space.textures[key];
  }
  space.textures[key] = paintTexture(1024, 1024, (ctx) => {
    const scale = 512 / 2.3;
    for (let px = Math.floor(1.3 * scale); px < 512; px++) {
      const r = px / scale;
      const u = (r - 1.3) / 1;
      let color = [170, 206, 232];
      let alpha = (0.18 + 0.5 * (0.5 + 0.5 * Math.sin(r * 300) * Math.sin(r * 71))) * Math.pow(Math.sin(Math.PI * u), 0.6);
      if (look === 'blake') {
        const band = (u * 7) % 1;
        color = [226, 228, 236];
        alpha = (1 - smoothStep(0, 0.35, Math.abs(band - 0.5) * 2)) * 0.85 * (1 - smoothStep(0.92, 1, u));
      } else if (look === 'wave') {
        color = [150, 190, 206];
        alpha = (0.5 + 0.5 * Math.cos(u * u * 60)) * 0.75 * Math.pow(Math.sin(Math.PI * u), 0.4);
      }
      ctx.strokeStyle = `rgb(${color[0]} ${color[1]} ${color[2]} / ${alpha})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(512, 512, px, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
  space.textures[key].anisotropy = 8;
  return space.textures[key];
}

function buildDust() {
  const texture = paintTexture(1024, 1024, (ctx) => {
    const noises = spaceRings.map(() => waveNoise());
    const scale = 512 / 7.8;
    for (let px = 1; px < 512; px++) {
      const r = px / scale;
      let alpha = 0.025 * Math.exp(-Math.pow((r - 4.7) / 3.2, 2));
      for (let i = 0; i < spaceRings.length; i++) {
        const ring = spaceRings[i];
        const d = Math.abs(r - ring.radius) / (ring.width / 2);
        if (d < 1) {
          alpha += Math.pow(Math.cos(d * Math.PI / 2), 1.4) * (0.4 + 0.6 * noises[i](r)) * ring.shine;
        }
      }
      ctx.strokeStyle = `rgb(128 120 110 / ${Math.min(alpha, 1)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(512, 512, px, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
  texture.anisotropy = 8;
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(7.8, 160),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, side: THREE.DoubleSide })
  );
  disc.rotation.x = -Math.PI / 2;
  return disc;
}

function buildBelt(ring, dot) {
  const belt = new THREE.Group();
  const half = ring.width / 2;
  const dark = new THREE.Color(`rgb(${rockColors.dark.join(', ')})`);
  const stony = new THREE.Color(`rgb(${rockColors.stony.join(', ')})`);
  const pickRock = () => (Math.random() < ring.stony ? stony : dark);
  const spread = () => ring.radius + Math.max(-1, Math.min(1, bellRandom() * 0.42)) * half;

  const positions = new Float32Array(ring.dust * 3);
  const colors = new Float32Array(ring.dust * 3);
  for (let i = 0; i < ring.dust; i++) {
    const r = spread();
    const angle = Math.random() * Math.PI * 2;
    const base = pickRock();
    const light = 0.6 + Math.random() * 0.8;
    positions.set([r * Math.cos(angle), bellRandom() * 0.045, r * Math.sin(angle)], i * 3);
    colors.set([base.r * light, base.g * light, base.b * light], i * 3);
  }
  const dust = new THREE.BufferGeometry();
  dust.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  dust.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  belt.add(new THREE.Points(dust, new THREE.PointsMaterial({ size: 0.05, map: dot, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false })));

  const rocks = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(1, 0),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, flatShading: true }),
    ring.rocks
  );
  const matrix = new THREE.Matrix4();
  const turn = new THREE.Quaternion();
  const spin = new THREE.Euler();
  const size = new THREE.Vector3();
  const spot = new THREE.Vector3();
  const tint = new THREE.Color();
  for (let i = 0; i < ring.rocks; i++) {
    const r = spread();
    const angle = Math.random() * Math.PI * 2;
    const s = 0.016 + Math.pow(Math.random(), 3) * 0.07;
    spot.set(r * Math.cos(angle), bellRandom() * 0.05, r * Math.sin(angle));
    spin.set(Math.random() * 6.3, Math.random() * 6.3, Math.random() * 6.3);
    turn.setFromEuler(spin);
    size.set(s, s * (0.6 + Math.random() * 0.6), s * (0.7 + Math.random() * 0.5));
    matrix.compose(spot, turn, size);
    rocks.setMatrixAt(i, matrix);
    tint.copy(pickRock()).multiplyScalar(0.7 + Math.random() * 0.5);
    rocks.setColorAt(i, tint);
  }
  belt.add(rocks);
  return belt;
}

function buildEmblem() {
  const toPoints = (list) => {
    const points = [];
    for (let i = 0; i < list.length; i += 2) {
      points.push(new THREE.Vector2(list[i] / 500, -list[i + 1] / 500));
    }
    return points;
  };
  const shapes = [];
  for (const [outline, ...holes] of emblemShapes) {
    const shape = new THREE.Shape(toPoints(outline));
    for (const hole of holes) {
      shape.holes.push(new THREE.Path(toPoints(hole)));
    }
    shapes.push(shape);
  }
  const geometry = new THREE.ExtrudeGeometry(shapes, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.018, bevelSegments: 2, curveSegments: 1 });
  geometry.center();
  const emblem = new THREE.Mesh(geometry, [
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, metalness: 0.05 }),
    new THREE.MeshStandardMaterial({ color: 0xc9ccd2, roughness: 0.6, metalness: 0.05 })
  ]);
  emblem.scale.setScalar(1.5);
  emblem.layers.set(1);
  return emblem;
}

function buildPlanet(entry, tape, orbit, phase) {
  const kind = planetKinds[entry.name] ?? 'plain';
  const style = planetStyles[kind];
  const maps = planetTexture(kind);
  const surface = new THREE.MeshStandardMaterial({ map: maps.color, roughness: style.roughness, metalness: 0 });
  if (maps.bump !== null) {
    surface.bumpMap = maps.bump;
    surface.bumpScale = 3;
  }
  if (maps.light !== null) {
    surface.emissiveMap = maps.light;
    surface.emissive = new THREE.Color(0xffffff);
    surface.emissiveIntensity = 0.7;
  }
  const group = new THREE.Group();
  const axis = new THREE.Group();
  axis.rotation.z = style.tilt;
  group.add(axis);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(style.radius, 64, 40), surface);
  axis.add(ball);

  let band = null;
  if (orbit === spaceRings.length - 1) {
    band = new THREE.MeshStandardMaterial({
      map: ringTexture(style.ring ?? 'data'),
      transparent: true,
      alphaTest: 0.15,
      side: THREE.DoubleSide,
      roughness: 1,
      metalness: 0,
      depthWrite: false
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(style.radius * 1.3, style.radius * 2.3, 192), band);
    ring.rotation.x = -Math.PI / 2;
    ring.castShadow = true;
    ring.receiveShadow = true;
    ball.castShadow = true;
    ball.receiveShadow = true;
    axis.add(ring);
  }

  const spark = maps.light === null ? null : new THREE.MeshBasicMaterial({ map: maps.light });

  return { group, ball, surface, band, spark, tape, orbit, phase, radius: style.radius, spin: style.spin, glow: maps.light === null ? 0 : 0.7, lift: 0, dim: 1 };
}

function buildSpace() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: bsSpace, antialias: true, alpha: true });
  } catch (error) {
    console.warn('WebGL is not available, Black Shores keeps the CSS tapes', error);
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.autoClear = false;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(29, 2, 0.1, 100);

  const shade = new THREE.AmbientLight(0xffffff, 0.05);
  const core = new THREE.PointLight(0xfff4e8, 3.4, 0, 0);
  core.castShadow = true;
  core.shadow.mapSize.set(1024, 1024);
  core.shadow.camera.near = 0.5;
  core.shadow.camera.far = 12;
  core.shadow.bias = -0.002;
  core.shadow.normalBias = 0.01;
  const emblemFill = new THREE.AmbientLight(0x8a9ac0, 0.7);
  emblemFill.layers.set(1);
  const emblemKey = new THREE.DirectionalLight(0xfff1d6, 1.6);
  emblemKey.position.set(5, 9, 10);
  emblemKey.layers.set(1);
  scene.add(shade, core, emblemFill, emblemKey);

  scene.add(buildDust());
  const dot = paintTexture(64, 64, (ctx) => {
    const fade = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    fade.addColorStop(0, 'rgb(255 255 255 / 1)');
    fade.addColorStop(0.45, 'rgb(255 255 255 / 0.5)');
    fade.addColorStop(1, 'rgb(255 255 255 / 0)');
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 64, 64);
  });
  const belts = [];
  for (const ring of spaceRings) {
    const belt = buildBelt(ring, dot);
    scene.add(belt);
    belts.push(belt);
  }
  const emblem = buildEmblem();
  scene.add(emblem);

  const built = {
    renderer,
    scene,
    camera,
    belts,
    emblem,
    planets: [],
    textures: {},
    target: new THREE.Vector3(0, -1.4, 0),
    view: new THREE.Vector3(0, 8.95, 19.5).normalize(),
    spot: new THREE.Vector3(),
    distance: 21.5,
    width: 0,
    height: 0,
    angle: 0,
    speed: 1,
    clock: 0,
    inView: true,
    ray: new THREE.Raycaster(),
    pointer: new THREE.Vector2(),
    aim: null,
    aimTape: null,
    glow: buildGlow()
  };
  built.ray.layers.enableAll();
  new ResizeObserver(() => {
    fitSpace();
    renderSpace(driftClock / 1000);
  }).observe(bsStage);
  new IntersectionObserver((items) => {
    built.inView = items[0].isIntersecting;
  }).observe(bsStage);
  return built;
}

function fitSpace() {
  const width = bsStage.clientWidth;
  const height = bsStage.clientHeight;
  if (space === null || width === 0 || height === 0) {
    return;
  }
  space.width = width;
  space.height = height;
  space.renderer.setSize(width, height, false);
  if (space.glow !== null) {
    const size = space.renderer.getDrawingBufferSize(space.glow.size);
    space.glow.base.setSize(size.x, size.y);
    space.glow.source.setSize(size.x, size.y);
    space.glow.bloom.setSize(size.x, size.y);
  }
  const camera = space.camera;
  camera.aspect = width / height;
  camera.clearViewOffset();
  const edges = [
    new THREE.Vector3(7.6, 0, 0),
    new THREE.Vector3(-7.6, 0, 0),
    new THREE.Vector3(0, 0, 7.8),
    new THREE.Vector3(0, 0, -7.6),
    new THREE.Vector3(0, 1.7, 0)
  ];
  const project = (distance) => {
    camera.position.copy(space.view).multiplyScalar(distance).add(space.target);
    camera.lookAt(space.target);
    camera.updateMatrixWorld();
    return edges.map((edge) => edge.clone().project(camera));
  };
  let shift = 0;
  for (let pass = 0; pass < 3; pass++) {
    let near = 6;
    let far = 60;
    for (let i = 0; i < 24; i++) {
      const distance = (near + far) / 2;
      const fits = project(distance).every((spot) => Math.abs(spot.x) <= 0.9 && Math.abs(spot.y) <= 0.88);
      if (fits) {
        far = distance;
      } else {
        near = distance;
      }
    }
    space.distance = far;
    const heights = project(far).map((spot) => spot.y);
    shift -= (Math.max(...heights) + Math.min(...heights)) / 2 * height / 2;
    camera.setViewOffset(width, height, 0, shift, width, height);
  }
}

function renderSpace(seconds) {
  if (space === null || space.width === 0 || !space.inView || !bsSection.classList.contains('has-space') || narrowScreen.matches) {
    return;
  }
  const delta = Math.min(Math.max(seconds - space.clock, 0), 0.05);
  space.clock = seconds;
  let ease = 0.12;
  if (reduceMotion) {
    ease = 1;
  }
  const target = hudTape === null ? 1 : 0;
  space.speed += (target - space.speed) * ease * 0.5;
  const step = reduceMotion ? 0 : delta * space.speed;
  space.angle += step * Math.PI * 2 / orbitTime;

  const camera = space.camera;
  camera.position.copy(space.view).multiplyScalar(space.distance).add(space.target);
  camera.position.x -= tilt.y * 0.35;
  camera.position.y -= tilt.x * 0.27;
  camera.lookAt(space.target);
  camera.updateMatrixWorld();

  if (!reduceMotion) {
    space.emblem.rotation.y = 0.55 * Math.sin(seconds * 0.32);
  }
  for (let i = 0; i < space.belts.length; i++) {
    space.belts[i].rotation.y = -space.angle * spaceRings[i].turn;
  }

  const lens = Math.tan(camera.fov * Math.PI / 360);
  for (const planet of space.planets) {
    const ring = spaceRings[planet.orbit];
    const angle = planet.phase + space.angle * ring.turn;
    const hovered = planet.tape === hudTape;
    planet.lift += ((hovered ? 1 : 0) - planet.lift) * ease;
    const dim = hudTape !== null && !hovered ? 0.5 : 1;
    planet.dim += (dim - planet.dim) * ease;
    const scale = 1 + 0.6 * planet.lift;

    planet.group.position.set(ring.radius * Math.cos(angle), 0, ring.radius * Math.sin(angle));
    planet.group.scale.setScalar(scale);
    planet.ball.rotation.y += step * planet.spin * 0.6;
    planet.surface.color.setScalar(planet.dim);
    planet.surface.emissiveIntensity = planet.glow * planet.dim;
    if (planet.band !== null) {
      planet.band.opacity = planet.dim;
    }

    const spot = space.spot.copy(planet.group.position).project(camera);
    const distance = camera.position.distanceTo(planet.group.position);
    const size = Math.max(planet.radius * scale / (distance * lens) * space.height, 44);
    planet.tape.style.setProperty('--planet-x', `${(spot.x * space.width / 2).toFixed(1)}px`);
    planet.tape.style.setProperty('--planet-y', `${(-spot.y * space.height / 2).toFixed(1)}px`);
    planet.tape.style.setProperty('--planet-size', `${size.toFixed(1)}px`);
  }

  space.renderer.setRenderTarget(space.glow === null ? null : space.glow.base);
  space.renderer.clear();
  camera.layers.set(1);
  space.renderer.render(space.scene, camera);
  space.renderer.shadowMap.needsUpdate = true;
  camera.layers.set(0);
  space.renderer.render(space.scene, camera);
  if (space.glow !== null) {
    renderGlow();
  }
}

function clearSpace() {
  bsSection.classList.remove('has-space');
  if (space === null) {
    return;
  }
  for (const planet of space.planets) {
    space.scene.remove(planet.group);
    planet.group.traverse((part) => {
      if (part.geometry) {
        part.geometry.dispose();
      }
      if (part.material) {
        part.material.dispose();
      }
    });
    if (planet.spark !== null) {
      planet.spark.dispose();
    }
  }
  space.planets = [];
  space.aimTape = null;
  bsStage.classList.remove('is-pointing');
}

function fillSpace(sector) {
  if (THREE === null || narrowScreen.matches) {
    return;
  }
  if (space === null) {
    space = buildSpace();
    if (space === null) {
      return;
    }
  }
  const tapes = bsWorld.querySelectorAll('.tape');
  const featured = [];
  const others = [];
  for (let i = 0; i < sector.entries.length; i++) {
    if (sector.entries[i].featured === true) {
      featured.push(i);
    } else {
      others.push(i);
    }
  }
  const half = Math.ceil(others.length / 2);
  const orbits = [featured, others.slice(0, half), others.slice(half)];
  for (let o = 0; o < orbits.length; o++) {
    for (let k = 0; k < orbits[o].length; k++) {
      const index = orbits[o][k];
      const phase = spaceRings[o].phase + k * Math.PI * 2 / orbits[o].length;
      const planet = buildPlanet(sector.entries[index], tapes[index], o, phase);
      space.scene.add(planet.group);
      space.planets.push(planet);
    }
  }
  space.angle = 0;
  space.speed = 1;
  space.clock = driftClock / 1000;
  bsSection.classList.add('has-space');
  fitSpace();
  renderSpace(driftClock / 1000);
}

function refreshWorld() {
  if (currentSector === -1 || readerTape !== null) {
    return;
  }
  hideHud();
  fillWorld(sectorData[currentSector]);
}

function buildGlow() {
  if (glowKit === null) {
    return null;
  }
  const base = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  const source = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
  const blend = new glowKit.FullScreenQuad(new THREE.ShaderMaterial({
    uniforms: {
      tBase: { value: base.texture },
      tGlow: { value: source.texture }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }`,
    fragmentShader: `
      uniform sampler2D tBase;
      uniform sampler2D tGlow;
      varying vec2 vUv;
      vec3 toScreen(vec3 color) {
        color = max(color, vec3(0.0));
        return mix(color * 12.92, 1.055 * pow(color, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), color));
      }
      void main() {
        vec4 base = texture2D(tBase, vUv);
        vec3 plain = base.a > 0.0001 ? base.rgb / base.a : vec3(0.0);
        vec3 color = toScreen(plain) * base.a + toScreen(texture2D(tGlow, vUv).rgb);
        gl_FragColor = vec4(color, base.a);
      }`
  }));
  return {
    base,
    source,
    blend,
    bloom: new glowKit.UnrealBloomPass(new THREE.Vector2(1, 1), 1.6, 0.6, 0),
    dark: new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide }),
    size: new THREE.Vector2()
  };
}

function renderGlow() {
  const glow = space.glow;
  const renderer = space.renderer;
  const swaps = [];
  space.scene.traverse((part) => {
    if (part.isMesh) {
      swaps.push([part, part.material]);
      part.material = glow.dark;
    }
  });
  for (const planet of space.planets) {
    if (planet.spark !== null) {
      planet.spark.color.setScalar(planet.surface.emissiveIntensity * 1.4);
      planet.ball.material = planet.spark;
    }
  }
  space.camera.layers.enableAll();
  renderer.setRenderTarget(glow.source);
  renderer.setClearColor(0x000000, 1);
  renderer.clear();
  renderer.render(space.scene, space.camera);
  renderer.setClearColor(0x000000, 0);
  space.camera.layers.set(0);
  for (const [part, material] of swaps) {
    part.material = material;
  }
  glow.bloom.render(renderer, null, glow.source, 0, false);
  renderer.setRenderTarget(null);
  renderer.clear();
  glow.blend.render(renderer);
}

function pickPlanet(point) {
  const box = bsSpace.getBoundingClientRect();
  space.pointer.set((point.x - box.left) / box.width * 2 - 1, -(point.y - box.top) / box.height * 2 + 1);
  space.ray.setFromCamera(space.pointer, space.camera);
  const targets = [space.emblem];
  for (const planet of space.planets) {
    targets.push(planet.group);
  }
  const hits = space.ray.intersectObjects(targets, true);
  if (hits.length === 0) {
    return null;
  }
  let part = hits[0].object;
  while (part.parent !== space.scene) {
    part = part.parent;
  }
  return space.planets.find((planet) => planet.group === part) ?? null;
}

function aimSpace() {
  if (space === null || space.aim === null || readerTape !== null || bsHud.classList.contains('is-expanding') || !bsSection.classList.contains('has-space') || narrowScreen.matches) {
    return;
  }
  const planet = pickPlanet(space.aim);
  const tape = planet === null ? null : planet.tape;
  bsStage.classList.toggle('is-pointing', tape !== null);
  if (tape === space.aimTape) {
    return;
  }
  if (space.aimTape !== null) {
    space.aimTape.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
  }
  space.aimTape = tape;
  if (tape !== null) {
    tape.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
  }
}

bsStage.addEventListener('pointermove', (event) => {
  if (event.pointerType !== 'mouse' || space === null) {
    return;
  }
  space.aim = { x: event.clientX, y: event.clientY };
  aimSpace();
});

bsStage.addEventListener('pointerleave', () => {
  if (space === null) {
    return;
  }
  space.aim = null;
  bsStage.classList.remove('is-pointing');
  if (space.aimTape !== null) {
    const tape = space.aimTape;
    space.aimTape = null;
    tape.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
  }
});

bsStage.addEventListener('click', (event) => {
  if (space === null || readerTape !== null || !bsSection.classList.contains('has-space') || narrowScreen.matches || event.target.closest('.tape, .bs-reader') !== null) {
    return;
  }
  const planet = pickPlanet({ x: event.clientX, y: event.clientY });
  if (planet !== null) {
    space.aimTape = null;
    bsStage.classList.remove('is-pointing');
    planet.tape.click();
  }
});

let threeLoading = null;
let glowKit = null;

function loadGlow() {
  const addons = 'https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/postprocessing/';
  return Promise.all([import(addons + 'UnrealBloomPass.js'), import(addons + 'Pass.js')])
    .then(([bloom, pass]) => {
      glowKit = { UnrealBloomPass: bloom.UnrealBloomPass, FullScreenQuad: pass.FullScreenQuad };
    })
    .catch((error) => {
      console.warn('Bloom did not load, Black Shores shows the planets without glow', error);
    });
}

function loadThree() {
  if (threeLoading !== null) {
    return;
  }
  threeLoading = import('https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js')
    .then((module) => {
      THREE = module;
      return loadGlow();
    })
    .then(() => {
      refreshWorld();
    })
    .catch((error) => {
      console.warn('three.js did not load, Black Shores keeps the CSS tapes', error);
    });
}

narrowScreen.addEventListener('change', () => {
  refreshWorld();
  if (narrowScreen.matches === false) {
    loadThree();
  }
});

window.addEventListener('load', () => {
  if (narrowScreen.matches === false) {
    whenIdle(warmPlanets);
    loadThree();
  }
});
