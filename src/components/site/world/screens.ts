import * as THREE from 'three';

const loader = new THREE.TextureLoader();

export function picture(url: string) {
  const texture = loader.load(url);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;
  return texture;
}

const [width, height] = [640, 1340];

/** Draws one phone screen, and draws it again once the page's font has loaded. */
function screen(paint: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;
  const draw = () => {
    c.fillStyle = '#15171f';
    c.fillRect(0, 0, width, height);
    text(c, 'Raghvi', 44, 132, 46, '#f3f4f6', 600);
    paint(c);
    texture.needsUpdate = true;
  };
  draw();
  document.fonts.load('600 48px Archivo').then(draw, () => {});
  return texture;
}

function text(c: CanvasRenderingContext2D, value: string, x: number, y: number, size: number, color: string, weight = 500) {
  c.font = `${weight} ${size}px Archivo, Arial, sans-serif`;
  c.fillStyle = color;
  c.fillText(value, x, y);
}

function panel(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string, radius = 40) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, radius);
  c.fill();
}

function request(c: CanvasRenderingContext2D, y: number, lines: string[]) {
  c.font = '500 40px Archivo, Arial, sans-serif';
  const w = Math.max(...lines.map((line) => c.measureText(line).width)) + 64;
  panel(c, width - 40 - w, y, w, 44 + lines.length * 52, '#a99cff');
  lines.forEach((line, i) => text(c, line, width - 8 - w, y + 60 + i * 52, 40, '#0b0c0f'));
}

function buttons(c: CanvasRenderingContext2D, y: number, no: string, yes: string) {
  panel(c, 76, y, 220, 88, '#3a3f4e', 44);
  text(c, no, 126, y + 57, 36, '#f3f4f6', 600);
  panel(c, 316, y, 248, 88, '#a99cff', 44);
  text(c, yes, 366, y + 57, 36, '#0b0c0f', 600);
}

/** Example conversations. Each one is something Raghvi does; the names and times are made up. */
export const raghviScreens = () => [
  screen((c) => {
    request(c, 210, ['Kal shaam 4 baje Rahul', 'ke saath meeting rakh do']);
    panel(c, 40, 400, 560, 560, '#262a35');
    text(c, 'New meeting', 76, 474, 34, '#a99cff', 600);
    text(c, 'Meeting with Rahul', 76, 542, 46, '#ffffff', 600);
    text(c, 'Tomorrow', 76, 634, 38, '#c4c8d2');
    text(c, '4:00 to 4:30 pm', 76, 686, 38, '#c4c8d2');
    text(c, 'Google Meet link added', 76, 762, 38, '#c4c8d2');
    buttons(c, 826, 'Cancel', 'Confirm');
    text(c, 'Rakh doon?', 48, 1050, 42, '#f3f4f6');
  }),
  screen((c) => {
    panel(c, 40, 200, 470, 150, '#262a35');
    text(c, 'Ho gaya. Rahul ko', 76, 262, 40, '#f3f4f6');
    text(c, 'invite bhej diya.', 76, 314, 40, '#f3f4f6');
    request(c, 390, ['Link WhatsApp par', 'bhi bhej do']);
    panel(c, 40, 580, 560, 500, '#262a35');
    text(c, 'WhatsApp draft to Rahul', 76, 652, 34, '#3ddc97', 600);
    text(c, 'Kal shaam 4 baje milte', 76, 732, 40, '#ffffff');
    text(c, 'hain. Yeh raha meeting', 76, 786, 40, '#ffffff');
    text(c, 'ka link.', 76, 840, 40, '#ffffff');
    buttons(c, 946, 'Edit', 'Send');
  }),
  screen((c) => {
    request(c, 210, ['Aaj ka din kaisa hai?']);
    text(c, 'Today', 44, 420, 76, '#ffffff', 600);
    const rows: [string, string, string][] = [
      ['10:30', 'Standup call', '#a99cff'],
      ['1:00', 'Reply to the client mail', '#ffd21f'],
      ['4:00', 'Meeting with Rahul', '#a99cff'],
      ['6:00', 'Pay the electricity bill', '#ff8299'],
    ];
    rows.forEach(([time, title, color], i) => {
      const y = 470 + i * 156;
      panel(c, 40, y, 560, 136, '#262a35', 32);
      panel(c, 40, y + 28, 10, 80, color, 5);
      text(c, time, 76, y + 56, 34, '#c4c8d2');
      text(c, title, 76, y + 104, 38, '#ffffff', 600);
    });
    text(c, '2 meetings, 2 tasks', 44, 1172, 38, '#c4c8d2');
  }),
];

/** A word on a clear background, for the side of a small model. */
export function label(value: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 256;
  const c = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;
  const draw = () => {
    c.clearRect(0, 0, 384, 256);
    c.textAlign = 'center';
    text(c, value, 192, 160, 96, '#0b0c0f', 700);
    texture.needsUpdate = true;
  };
  draw();
  document.fonts.load('700 96px Archivo').then(draw, () => {});
  return texture;
}

/**
 * A drawing of the transcoding pipeline as a dashboard, with example jobs. It is not a picture of
 * the real CMS. The three qualities are the ones StreamPlay's public player offers.
 */
export function transcoding() {
  const [w, h] = [1280, 800];
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;
  const clamp = (n: number) => Math.min(1, Math.max(0, n));
  const start = 0.2;
  /** When each quality is ready, as a share of one round. */
  const done = [0.66, 0.54, 0.42];
  const names = ['720p', '480p', '360p'];

  const paint = (turn: number) => {
    c.fillStyle = '#14161d';
    c.fillRect(0, 0, w, h);
    text(c, 'Transcoding', 56, 100, 60, '#ffffff', 600);
    text(c, 'Example data', 1050, 94, 28, '#9aa0ae');

    const step = turn < start ? 0 : turn < done[0] ? 1 : turn < 0.78 ? 2 : 3;
    ['Upload', 'Transcode', 'Package', 'Publish'].forEach((name, i) => {
      const x = 56 + i * 298;
      const isNow = i === step;
      panel(c, x, 146, 274, 104, isNow ? '#ffd21f' : '#232733', 24);
      const color = isNow ? '#0b0c0f' : i < step ? '#3ddc97' : '#9aa0ae';
      text(c, name, x + 22, 210, 35, color, 600);
      if (i < step) {
        c.strokeStyle = color;
        c.lineWidth = 7;
        c.lineCap = c.lineJoin = 'round';
        c.beginPath();
        c.moveTo(x + 226, 198);
        c.lineTo(x + 236, 208);
        c.lineTo(x + 254, 186);
        c.stroke();
      }
    });

    panel(c, 56, 280, 730, 464, '#1c1f29', 28);
    text(c, 'Micro drama, episode 4', 92, 350, 38, '#ffffff', 600);
    names.forEach((name, i) => {
      const y = 430 + i * 104;
      const part = clamp((turn - start) / (done[i] - start));
      const isReady = part === 1;
      text(c, name, 92, y + 14, 38, '#ffffff', 600);
      panel(c, 212, y - 14, 370, 26, '#333947', 13);
      if (part > 0.04) panel(c, 212, y - 14, 370 * part, 26, isReady ? '#3ddc97' : '#ffd21f', 13);
      text(c, isReady ? 'Ready' : `${Math.round(part * 100)}%`, 612, y + 13, 34, isReady ? '#3ddc97' : '#c4c8d2', 600);
    });

    panel(c, 810, 280, 414, 464, '#1c1f29', 28);
    text(c, 'Queue', 846, 350, 38, '#ffffff', 600);
    const jobs = [
      ['Episode 4', ['Uploading', 'Working', 'Packaging', 'Live'][step], step === 3 ? '#3ddc97' : '#ffd21f'],
      ['Episode 5', 'Waiting', '#9aa0ae'],
      ['Reel', 'Waiting', '#9aa0ae'],
    ];
    jobs.forEach(([name, state, color], i) => {
      const y = 430 + i * 104;
      text(c, name, 846, y + 6, 34, '#ffffff', 600);
      text(c, state, 846, y + 46, 30, color);
    });
    texture.needsUpdate = true;
  };
  let last = -1;
  /** Five drawings a second are enough for the bars. */
  const update = (turn: number) => {
    const frame = Math.floor(turn * 60);
    if (frame === last) return;
    last = frame;
    paint(turn);
  };
  update(0);
  document.fonts.load('600 48px Archivo').then(() => (last = -1), () => {});
  return { texture, update, done, seconds: 12 };
}
