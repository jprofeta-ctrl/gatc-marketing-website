(() => {
  const root = document.getElementById('app-simulator');
  if (!root) return;
  const slides = {
    phone: [
      ['Home Dashboard','home-dashboard'], ['Menu Guide','menu-guide'],
      ['Menu Assistant','menu-assistant'], ['Pre-Shifts','pre-shifts'],
      ['My Schedule','my-schedule'], ['Shift Trades','shift-trades'],
      ['Time Off Requests','time-off'], ['Availability','availability'],
      ['My Tips','my-tips'], ['Announcements','announcements'],
      ['Flashcards','flashcards'], ['Quizzes','quizzes'], ['Quiz Results','quiz-results'],
      ['Employee Documents','employee-documents'], ['My Account','my-account'],
      ['Study','training','/images/training.webp']
    ],
    desktop: [
      ['Manager Dashboard','manager-dashboard'], ['Schedule Builder','schedule-builder'],
      ['Daily Roster','daily-roster'], ['Manager Logbook','manager-logbook'],
      ['Pending Requests','pending-requests'], ['Employee Management','employee-management'],
      ['Availability Approvals','availability-approvals'], ['Upload Center','upload-center'],
      ['Menu Management','menu-management'], ['Quiz Generator','quiz-generator'],
      ['Announcements','manager-announcements']
    ]
  };
  let mode = 'phone', current = 0, timer, touch, revision = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cache = new Map();
  root.innerHTML = '<div class="sim-mode" role="group" aria-label="Preview device">' +
    '<button type="button" data-mode="phone">Mobile App</button><button type="button" data-mode="desktop">Desktop App</button></div>' +
    '<div class="preview-stage"><div class="preview-frame"><div class="preview-images"></div></div></div>';
  const frame = root.querySelector('.preview-frame'), images = root.querySelector('.preview-images');
  const buttons = root.querySelectorAll('[data-mode]');
  function load(slide) {
    const src = slide[2] || '/images/demo/' + slide[1] + '.webp';
    if (!cache.has(src)) {
      const img = new Image();
      img.alt = slide[0] + ' application preview';
      img.src = src;
      cache.set(src, img.decode().then(() => img, () => null));
    }
    return cache.get(src);
  }
  async function show(index) {
    const list = slides[mode], id = ++revision;
    current = (index + list.length) % list.length;
    const image = await load(list[current]);
    if (id !== revision) return;
    if (!image) {
      if (!images.firstChild) images.textContent = 'Preview unavailable.';
      return;
    }
    load(list[(current + 1) % list.length]);
    frame.className = 'preview-frame ' + mode;
    const crop = document.createElement('div');
    crop.className = 'preview-crop';
    const top = mode === 'desktop' ? 58 : image.naturalWidth === 430 ? 76 : 72;
    const ratio = image.naturalWidth / Math.max(1, image.naturalHeight - top);
    const target = mode === 'desktop' ? 1280 / 662 : 400 / 752;
    crop.style.width = Math.min(100, 100 * ratio / target) + '%';
    crop.style.aspectRatio = String(ratio);
    const visible = image.cloneNode();
    visible.style.marginTop = (-100 * top / image.naturalWidth) + '%';
    crop.append(visible);
    images.replaceChildren(crop);

  }
  function rotate() {
    clearInterval(timer);
    if (!reduced.matches && !document.hidden)
      timer = setInterval(() => show(current + 1), 2000);
  }
  function setMode(next) {
    mode = next;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    show(0);
    rotate();
  }
  buttons.forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
  frame.addEventListener('touchstart', e => {
    touch = [e.changedTouches[0].clientX, e.changedTouches[0].clientY];
  }, {passive:true});
  frame.addEventListener('touchend', e => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch[0], dy = e.changedTouches[0].clientY - touch[1];
    touch = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(current + (dx < 0 ? 1 : -1));
    rotate();
  }, {passive:true});
  document.addEventListener('visibilitychange', rotate);
  reduced.addEventListener('change', rotate);
  setMode('phone');
})();
