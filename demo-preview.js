(() => {
  const root = document.getElementById('app-simulator');
  if (!root) return;
  const groups = {
    phone: [
      ['Daily work', [['Home Dashboard','home-dashboard'],['Pre-Shifts','pre-shifts'],['Announcements','announcements']]],
      ['Scheduling', [['My Schedule','my-schedule'],['Shift Trades','shift-trades'],['Time Off Requests','time-off'],['Availability','availability'],['My Tips','my-tips']]],
      ['Menu & training', [['Menu Guide','menu-guide'],['Menu Assistant','menu-assistant'],['Flashcards','flashcards'],['Quizzes','quizzes'],['Quiz Results','quiz-results']]],
      ['Account', [['Employee Documents','employee-documents'],['My Account','my-account']]]
    ],
    desktop: [
      ['Operations', [['Manager Dashboard','manager-dashboard'],['Schedule Builder','schedule-builder'],['Daily Roster','daily-roster'],['Manager Logbook','manager-logbook']]],
      ['People', [['Pending Requests','pending-requests'],['Employee Management','employee-management'],['Availability Approvals','availability-approvals'],['Employee Certifications',null]]],
      ['Content', [['Upload Center','upload-center'],['Menu Management','menu-management'],['Quiz Generator','quiz-generator'],['Announcements','manager-announcements']]]
    ]
  };
  let mode = 'phone', current = 0, group = 0, timer, interacted = false, touch;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  root.innerHTML = `<div class="sim-mode" role="group" aria-label="Preview device">
    <button type="button" data-mode="phone">Mobile App</button><button type="button" data-mode="desktop">Desktop App</button>
    </div><div class="preview-layout"><nav class="preview-nav" aria-label="Preview categories">
    <div class="preview-groups" role="group" aria-label="Feature groups"></div><div class="preview-categories"></div></nav>
    <div class="preview-stage"><h3 class="preview-title"></h3><div class="preview-frame">
    <div class="preview-images"></div><p class="preview-unavailable" hidden>Preview unavailable in the live demo.</p></div>
    <div class="preview-controls"><button type="button" data-step="-1">Previous</button><span class="preview-count"></span><button type="button" data-step="1">Next</button></div>
    </div></div>`;
  const nav = root.querySelector('.preview-nav'), groupBox = root.querySelector('.preview-groups');
  const categories = root.querySelector('.preview-categories'), frame = root.querySelector('.preview-frame');
  const images = root.querySelector('.preview-images'), title = root.querySelector('.preview-title');
  const missing = root.querySelector('.preview-unavailable');
  const list = () => groups[mode].flatMap(g => g[1]);
  const cache = new Map();
  function preload(name) {
    if (!name) return null;
    if (!cache.has(name)) {
      const image = new Image();
      image.src = '/images/demo/' + name + '.webp';
      cache.set(name, image);
    }
    return cache.get(name);
  }
  function stop() { interacted = true; clearInterval(timer); }
  function renderNav() {
    groupBox.replaceChildren(); categories.replaceChildren();
    groups[mode].forEach(([label], i) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = label;
      b.setAttribute('aria-pressed', String(i === group));
      b.addEventListener('click', () => { stop(); const offset = groups[mode].slice(0,i).reduce((n,g)=>n+g[1].length,0); show(offset); });
      groupBox.append(b);
    });
    groups[mode][group][1].forEach(([label]) => {
      const i = list().findIndex(x => x[0] === label);
      const b = document.createElement('button'); b.type = 'button'; b.textContent = label;
      b.setAttribute('aria-current', String(i === current));
      b.addEventListener('click', () => { stop(); show(i); }); categories.append(b);
    });
  }
  let revision = 0;
  function show(i) {
    const entries = list(); current = (i + entries.length) % entries.length;
    let offset = 0;
    const nextGroup = groups[mode].findIndex(g => { const found = current < offset + g[1].length; if (!found) offset += g[1].length; return found; });
    if (nextGroup !== group || !categories.children.length) { group = nextGroup; renderNav(); }
    else [...categories.children].forEach((b,j) => b.setAttribute('aria-current', String(offset+j === current)));
    root.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    const [label, file] = entries[current]; title.textContent = label;
    root.querySelector('.preview-count').textContent = (current+1) + ' / ' + entries.length;
    frame.className = 'preview-frame ' + mode;
    const id = ++revision;
    if (!file) { images.replaceChildren(); missing.hidden = false; return; }
    const image = preload(file);
    const display = () => {
      if (id !== revision) return;
      missing.hidden = true;
      const next = image.cloneNode(); next.alt = label + ' in the Harbor Table GATC demo';
      images.replaceChildren(next);
      if (!reduced.matches && next.animate) next.animate([{opacity:0.65},{opacity:1}],{duration:180});
    };
    if (image.complete && image.naturalWidth) display();
    else {
      image.addEventListener('load', display, {once:true});
      image.addEventListener('error', () => { if (id === revision) { images.replaceChildren(); missing.hidden = false; } }, {once:true});
    }
    preload(entries[(current+1)%entries.length][1]);
  }
  root.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => {
    stop(); if (mode === b.dataset.mode) return;
    mode = b.dataset.mode; group = 0; categories.replaceChildren(); show(0);
  }));
  root.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => { stop(); show(current + Number(b.dataset.step)); }));
  frame.addEventListener('touchstart', e => { touch = [e.changedTouches[0].clientX,e.changedTouches[0].clientY]; },{passive:true});
  frame.addEventListener('touchend', e => {
    if (!touch) return;
    const dx=e.changedTouches[0].clientX-touch[0], dy=e.changedTouches[0].clientY-touch[1];
    if (Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.5) { stop(); show(current+(dx<0?1:-1)); }
    touch=null;
  },{passive:true});
  root.addEventListener('focusin', stop);
  root.addEventListener('pointerdown', stop);
  function rotate() {
    clearInterval(timer);
    if (!interacted && !reduced.matches && !document.hidden) timer = setInterval(() => show(current+1),2000);
  }
  document.addEventListener('visibilitychange',rotate);
  reduced.addEventListener('change',rotate);
  renderNav(); show(0); rotate();
})();

