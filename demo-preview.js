(() => {
  const root = document.getElementById('app-simulator');
  if (!root) return;
  const slides = {
    phone: [
      "Home",
      "Pre-Shifts",
      "Employee Documents",
      "My Schedule",
      "Availability",
      "My Tips",
      "Study",
      "My Account",
      "Menu Assistant",
      "Time Off",
      "User Guide",
      "Menu Guide",
      "Starters",
      "Lunch",
      "Entrées",
      "Dinner",
      "Salads",
      "Desserts",
      "Cocktails",
      "Kids",
      "Non-Alcoholic",
      "Shift Requests",
      "Available for Pickup",
      "Flashcards",
      "Quizzes",
      "Quiz Results",
      "Notifications",
      "Announcements",
      "Daily Roster",
      "Generate Flashcards",
      "Tomato Burrata",
      "Crispy Calamari",
      "Citrus Salad",
      "Classic Caesar",
      "Harbor Burger",
      "Grilled Fish Tacos",
      "Roasted Salmon",
      "Wild Mushroom Risotto",
      "Steak Frites",
      "Rosemary Roast Chicken",
      "Chocolate Tart",
      "Vanilla Crème Brûlée",
      "Coastal Margarita",
      "Espresso Martini",
      "Strawberry Lemonade",
      "Kids’ Mac and Cheese",
      "Menu Quiz",
      "Salmon · Ingredients",
      "Burrata · Photo",
      "Menu Search",
    ],
    desktop: [
      "Manager Dashboard",
      "Schedule Builder",
      "Manager Logbook",
      "Menu Assistant",
      "Upload Center",
      "Menu Management",
      "Announcements",
      "Pre-Shifts",
      "Manager Account",
      "Study",
      "Manager Schedule",
      "Employee Management",
      "Signup Requests",
      "Login Activity",
      "Starters",
      "Lunch",
      "Entrées",
      "Dinner",
      "Salads",
      "Desserts",
      "Cocktails",
      "Kids",
      "Non-Alcoholic",
      "Pending Requests",
      "Pending Availability",
      "Quiz Generator",
      "Menu Upload",
      "Employee Certifications",
      "Notes",
      "Quizzes",
      "User Guide",
      "Auto-fill Week",
      "Print Schedule",
      "Salmon · Ingredients",
      "Tips Upload",
      "Schedule Upload",
      "Cocktail Upload",
      "Post Announcement",
    ],
  };
  let mode = 'phone', current = 0, timer, touch, revision = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cache = new Map();
  root.innerHTML = '<div class="sim-mode" role="group" aria-label="Preview device">' +
    '<button type="button" data-mode="phone">Mobile App</button><button type="button" data-mode="desktop">Desktop App</button></div>' +
    '<div class="preview-stage"><div class="preview-frame"><div class="preview-images"></div></div></div>';
  const frame = root.querySelector('.preview-frame'), images = root.querySelector('.preview-images');
  const buttons = root.querySelectorAll('[data-mode]');
  function finishTransition() {
    const visible = images.lastElementChild;
    if (!visible) return;
    visible.classList.remove('preview-enter');
    while (images.firstElementChild !== visible) images.firstElementChild.remove();
  }
  images.addEventListener('animationend', event => {
    if (event.animationName === 'preview-enter' && event.target === images.lastElementChild) {
      finishTransition();
    }
  });
  function load(device, index) {
    const prefix = device === 'desktop' ? 'D' : 'M';
    const number = String(index + 1).padStart(2, '0');
    const src = '/images/previews/' + prefix + number + '.webp';
    if (!cache.has(src)) {
      const img = new Image();
      img.alt = slides[device][index] + ' application preview';
      img.src = src;
      cache.set(src, img.decode().then(() => img, () => {
        cache.delete(src);
        return null;
      }));
      if (cache.size > 3) cache.delete(cache.keys().next().value);
    }
    return cache.get(src);
  }
  async function show(index) {
    const device = mode, count = slides[device].length, id = ++revision;
    current = (index + count) % count;
    const image = await load(device, current);
    if (id !== revision) return;

    load(device, (current + 1) % count);
    if (!image) {
      if (!images.firstElementChild) images.textContent = 'Preview unavailable.';
      return;
    }

    finishTransition();
    const previous = images.lastElementChild;
    const fade = previous && previous !== image &&
      frame.classList.contains(device) && !reduced.matches;
    frame.className = 'preview-frame ' + device;
    if (fade) {
      image.classList.add('preview-enter');
      images.append(image);
    } else {
      images.replaceChildren(image);
    }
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
  reduced.addEventListener('change', () => {
    finishTransition();
    rotate();
  });
  setMode('phone');
})();
