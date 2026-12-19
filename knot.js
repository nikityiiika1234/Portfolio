const studio = document.querySelector('#studio');
const canvas = studio.querySelector('canvas');
const ctx = canvas.getContext('2d');
const turn = Math.PI * 2;
let angle = 0.3;
let drag;

function draw() {
  const scale = canvas.width / 9.2;
  ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
  ctx.clearRect(-5, -5, 10, 10);
  const rings = [];
  // Project a trefoil and paint its circular slices from back to front.
  for (let n = 0; n < 380; n++) {
    const t = turn * n / 380;
    const x = Math.sin(t) + 2 * Math.sin(2 * t);
    const y = Math.cos(t) - 2 * Math.cos(2 * t);
    const z = -Math.sin(3 * t);
    const u = x * Math.cos(angle) + z * Math.sin(angle);
    const depth = z * Math.cos(angle) - x * Math.sin(angle);
    rings.push({ x: u, y: y * .86 - depth * .51, z: y * .51 + depth * .86 });
  }
  ctx.fillStyle = '#f8f8f3';
  ctx.strokeStyle = '#243fff';
  ctx.lineWidth = .018;
  for (const ring of rings.sort((a, b) => a.z - b.z)) {
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, .68, 0, turn);
    ctx.fill();
    ctx.stroke();
  }
}

studio.hidden = false;
new ResizeObserver(() => {
  canvas.width = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2));
  canvas.height = Math.round(canvas.width / 1.2);
  draw();
}).observe(canvas);
studio.querySelector('button').addEventListener('click', () => {
  angle += turn / 12;
  draw();
});
canvas.onpointerdown = event => {
  canvas.setPointerCapture(event.pointerId);
  drag = { start: event.clientX, angle };
};
canvas.onpointermove = event => {
  if (!drag) return;
  angle = drag.angle + (event.clientX - drag.start) * turn / canvas.clientWidth;
  draw();
};
canvas.onlostpointercapture = () => { drag = null };

