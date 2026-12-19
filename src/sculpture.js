const stage = document.querySelector('figure canvas');
const poster = document.querySelector('#poster');
const motion = document.querySelector('#motion');
const names = ['Сфера', 'Волна', 'Орбита'];
const tau = 2 * Math.PI;
const { sin, cos } = Math;
let shape = 0;
let rotation = 0;
let frame;
let previousTime;

function point(type, a, b) {
  if (type === 0) {
    const radius = 1 + .14 * sin(3 * a + 4 * b) * cos(b);
    return [radius * cos(a) * cos(b), radius * sin(b), radius * sin(a) * cos(b)];
  }
  if (type === 1) {
    const radius = .75 + .32 * cos(b + 3 * a);
    return [radius * cos(a), .39 * sin(b + 3 * a) + .27 * sin(2 * a), radius * sin(a)];
  }
  const radius = .72 + .34 * cos(b);
  return [radius * cos(a), .34 * sin(b) + .32 * sin(3 * a), radius * sin(a)];
}

// Cache the surface samples so dragging only requires projection.
const meshes = names.map((_, type) => Array.from({ length: 112 }, (_, row) => {
  const b = type ? row * tau / 112 : (row / 111 - .5) * Math.PI;
  return Array.from({ length: 145 }, (_, col) => point(type, tau * col / 144, b));
}));

function paint(canvas, type, angle) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  const scale = Math.min(w, h) * .369;
  ctx.resetTransform();
  ctx.clearRect(0, 0, w, h);
  ctx.translate(w / 2, h / 2);
  ctx.scale(scale, scale);
  const color = getComputedStyle(document.documentElement).getPropertyValue('--thread');
  const ink = opacity => 'rgba(' + color + ',' + opacity + ')';
  const glow = ctx.createRadialGradient(.2, .28, 0, 0, 0, 1.16);
  glow.addColorStop(0, ink(.27));
  glow.addColorStop(1, ink(0));
  ctx.fillStyle = glow;
  ctx.fillRect(-1.3, -1.3, 2.6, 2.6);
  ctx.lineWidth = .003;
  ctx.strokeStyle = ink(.34);
  ctx.beginPath();
  ctx.ellipse(0, 0, 1.3, .64, -.6, 0, tau);
  ctx.stroke();
  for (const [x,y,size] of [[-.94,-.77,.078],[.94,.76,.055],[1.13,-.65,.035],[-1.15,.42,.032]]) {
    ctx.fillStyle = ink(.86);
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    for (const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]) ctx.quadraticCurveTo(x,y,x+dx*size,y+dy*size);
    ctx.fill();
  }
  ctx.rotate(-.43);
  const tilt = type === 0 ? .42 : .72;
  const c = cos(angle), s = sin(angle);
  for (const line of meshes[type]) {
    ctx.beginPath();
    let depth = 0;
    for (const [x,y,z] of line) {
      const u = x*c - z*s, v = z*c + x*s;
      const d = y*sin(tilt) + v*cos(tilt);
      const perspective = 1 + d * .13;
      ctx.lineTo(u * perspective, (y*cos(tilt) - v*sin(tilt)) * perspective);
      depth += d;
    }
    ctx.lineWidth = .0052;
    ctx.strokeStyle = ink(.53 + depth / line.length * .4);
    ctx.stroke();
  }
}
function redraw() {
  paint(stage, shape, rotation);
  paint(poster, 1, .9);
}
const resize = new ResizeObserver(entries => {
  for (const { target, contentRect } of entries) {
    const ratio = Math.min(devicePixelRatio, 2);
    target.width = Math.round(contentRect.width * ratio);
    target.height = Math.round(contentRect.height * ratio);
  }
  redraw();
});
resize.observe(stage);
resize.observe(poster);

function select(step) {
  shape = (shape + step + names.length) % names.length;
  document.querySelector('output').textContent = '0' + (shape + 1) + ' / ' + names[shape];
  paint(stage, shape, rotation);
}
document.querySelector('#prev').onclick = () => select(-1);
document.querySelector('#next').onclick = () => select(1);
function spin(now) {
  rotation += Math.min(50, now - previousTime) * .00045;
  previousTime = now;
  paint(stage, shape, rotation);
  frame = requestAnimationFrame(spin);
}
function setPlaying(play) {
  cancelAnimationFrame(frame);
  previousTime = performance.now();
  frame = play ? requestAnimationFrame(spin) : null;
  motion.textContent = play ? 'Ⅱ' : '▷';
  motion.setAttribute('aria-label', play ? 'Остановить вращение' : 'Включить вращение');
}
motion.onclick = () => setPlaying(!frame);
new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) setPlaying(false);
}).observe(stage);
stage.onpointerdown = event => {
  setPlaying(false);
  stage.setPointerCapture(event.pointerId);
  const start = rotation;
  stage.onpointermove = move => {
    rotation = start + (move.clientX - event.clientX) * tau / stage.clientWidth;
    paint(stage, shape, rotation);
  };
};
stage.onlostpointercapture = () => { stage.onpointermove = null };
