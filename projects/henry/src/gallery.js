const photos = [
  ['rail-sunset', 'Golden hour', 'Park', 'Henry balancing on a curved rail in golden light'],
  ['forest-powder', 'Fresh powder', 'Forest', 'Henry skiing through deep snow between trees'],
  ['alpine-park', 'Above the peaks', 'Park', 'Curved rail against a mountain skyline'],
  ['air-grab', 'Mid-flight', 'Park', 'Skier reaching for a ski in mid-air'],
  ['winter-portrait', 'Between runs', 'Forest', 'Henry at the edge of a snowy forest'],
  ['rail-line', 'The approach', 'Park', 'A long rail on a snow-covered slope'],
  ['forest-jump', 'Tree line', 'Forest', 'Henry jumping between trees'],
  ['mountain-roof', 'High line', 'Park', 'Skier crossing a rooftop in the mountains'],
  ['rooftop-slide', 'Roof slide', 'Park', 'Skier sliding along a snow-covered roof']
].map(([file, title, group, alt]) => ({ src: 'assets/' + file + '.png', title, group, alt }));

const viewer = document.querySelector('dialog');
const grid = document.querySelector('.grid');
const number = n => String(n).padStart(2, '0');

function carousel(root, image, caption, items) {
  let index = 0;
  function show(next, list = items) {
    items = list;
    index = (next + items.length) % items.length;
    const photo = items[index];
    image.src = photo.src;
    image.alt = photo.alt;
    caption.textContent = number(index + 1) + ' / ' + number(items.length) + ' · ' + photo.title;
  }
  root.querySelectorAll('[data-step]').forEach(button => {
    button.onclick = () => show(index + Number(button.dataset.step));
  });
  root.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      show(index + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  let start;
  root.addEventListener('touchstart', event => { start = event.touches[0] }, { passive: true });
  root.addEventListener('touchend', event => {
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > Math.max(50, Math.abs(end.clientY - start.clientY))) {
      show(index + (dx < 0 ? 1 : -1));
    }
  });
  return show;
}

carousel(document.querySelector('.hero'), document.querySelector('#scene'),
  document.querySelector('#caption'), photos.slice(0, 3));
const preview = carousel(viewer, viewer.querySelector('img'), viewer.querySelector('small'), photos);

function render(group) {
  const list = photos.filter(photo => group === 'All' || photo.group === group);
  grid.replaceChildren(...list.map((photo, index) => {
    const button = document.createElement('button');
    const image = new Image();
    image.loading = 'lazy';
    image.alt = photo.alt;
    image.src = photo.src;
    button.append(image, photo.title + ' ↗');
    button.onclick = () => {
      preview(index, list);
      viewer.showModal();
    };
    return button;
  }));
}

const filters = document.querySelectorAll('.filters button');
filters.forEach(button => {
  button.onclick = () => {
    filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    render(button.textContent);
  };
});
render('All');
