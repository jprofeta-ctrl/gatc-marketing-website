(() => {
  const root = document.getElementById('app-simulator');
  if (!root) return;
  const slides = {
    phone: [
      ['Home Dashboard','home-dashboard'], ['Pre-Shifts','pre-shifts'],
      ['Announcements','announcements'], ['My Schedule','my-schedule'],
      ['Shift Trades','shift-trades'], ['Time Off Requests','time-off'],
      ['Availability','availability'], ['My Tips','my-tips'],
      ['Menu Guide','menu-guide'], ['Menu Assistant','menu-assistant'],
      ['Flashcards','flashcards'], ['Quizzes','quizzes'], ['Quiz Results','quiz-results'],
      ['Employee Documents','employee-documents'], ['My Account','my-account']
    ],
    desktop: [
      ['Manager Dashboard','manager-dashboard'], ['Schedule Builder','schedule-builder'],
      ['Daily Roster','daily-roster'], ['Manager Logbook','manager-logbook'],
      ['Pending Requests','pending-requests'], ['Employee Management','employee-management'],
      ['Availability Approvals','availability-approvals'],
      ['Upload Center','upload-center'], ['Menu Management','menu-management'],
      ['Quiz Generator','quiz-generator'], ['Announcements','manager-announcements']
    ]
  };
  let mode = 'phone', current = 0, timer, touch, revision = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cache = new Map();
  root.innerHTML = `<div class="sim-mode" role="group" aria-label="Preview device">
    <button type="button" data-mode="phone">Mobile App</button><button type="button" data-mode="desktop">Desktop App</button>
    </div><div class="preview-stage"><h3 class="preview-title"></h3>
    <div class="preview-frame"><div class="preview-images"></div></div></div>`;
  const frame = root.querySelector('.preview-frame');
  const images = root.querySelector('.preview-images');
  const title = root.querySelector('.preview-title');
  const buttons = root.querySelectorAll('[data-mode]');

  function preload([label, file]) {
    if (!cache.has(file)) {
      const image = new Image();
      image.alt = label + ' in the Harbor Table GATC demo';
      image.src = '/images/demo/' + file + '.webp';
      cache.set(file, image.decode().then(() => image, () => null));
    }
    return cache.get(file);
  }

  async function show(index) {
    const list = slides[mode];
    const id = ++revision;
    current = (index + list.length) % list.length;
    const [label, file] = list[current];
    const ready = preload(list[current]);
    preload(list[(current + 1) % list.length]);
    const image = await ready;
    if (id !== revision || !image) return;
    frame.className = 'preview-frame ' + mode;
    title.textContent = label;
    // The Daily Roster capture already starts below the demo switch.
    const cropTop = file === 'daily-roster' ? 0 : mode === 'desktop' ? 58 : image.naturalWidth === 430 ? 76 : 72;
    const cropped = document.createElement('div');
    cropped.className = 'preview-crop';
    const ratio = image.naturalWidth / (image.naturalHeight - cropTop);
    const frameRatio = mode === 'desktop' ? 1280 / 662 : 400 / 752;
    cropped.style.width = Math.min(100, 100 * ratio / frameRatio) + '%';
    cropped.style.aspectRatio = String(ratio);
    image.style.marginTop = (-100 * cropTop / image.naturalWidth) + '%';
    cropped.append(image);
    images.replaceChildren(cropped);
  }

  function rotate() {
    clearInterval(timer);
    if (!reduced.matches && !document.hidden) {
      timer = setInterval(() => show(current + 1), 2000);
    }
  }

  buttons.forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
    button.addEventListener('click', () => {
      if (mode === button.dataset.mode) return;
      mode = button.dataset.mode;
      buttons.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
      show(0);
      rotate();
    });
  });
  frame.addEventListener('touchstart', event => {
    touch = [event.changedTouches[0].clientX, event.changedTouches[0].clientY];
  }, {passive:true});
  frame.addEventListener('touchend', event => {
    if (!touch) return;
    const dx = event.changedTouches[0].clientX - touch[0];
    const dy = event.changedTouches[0].clientY - touch[1];
    touch = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      show(current + (dx < 0 ? 1 : -1));
      rotate();
    }
  }, {passive:true});
  document.addEventListener('visibilitychange', rotate);
  reduced.addEventListener('change', rotate);
  show(0);
  rotate();
})();
