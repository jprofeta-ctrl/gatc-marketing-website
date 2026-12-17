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
      ['Availability Approvals','availability-approvals'], ['Employee Certifications',null],
      ['Upload Center','upload-center'], ['Menu Management','menu-management'],
      ['Quiz Generator','quiz-generator'], ['Announcements','manager-announcements']
    ]
  };
  let mode='phone', current=0, timer, interacted=false, touch=null, revision=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const cache=new Map();
  root.innerHTML = `<div class="sim-mode" role="group" aria-label="Preview device">
    <button type="button" data-mode="phone">Mobile App</button><button type="button" data-mode="desktop">Desktop App</button>
    </div><div class="preview-stage"><h3 class="preview-title"></h3>
    <div class="preview-frame"><div class="preview-images"></div>
    <p class="preview-unavailable" hidden>Preview unavailable in the live demo.</p></div>
    <div class="preview-controls"><button type="button" data-step="-1">Previous</button>
    <span class="preview-count"></span><button type="button" data-step="1">Next</button></div></div>`;
  const frame=root.querySelector('.preview-frame'), images=root.querySelector('.preview-images');
  const missing=root.querySelector('.preview-unavailable');
  function preload(file) {
    if (!file) return null;
    if (!cache.has(file)) { const img=new Image(); img.src='/images/demo/'+file+'.webp'; cache.set(file,img); }
    return cache.get(file);
  }
  function stop() { interacted=true; clearInterval(timer); }
  function show(index) {
    const list=slides[mode]; current=(index+list.length)%list.length;
    const [label,file]=list[current], id=++revision;
    root.querySelector('.preview-title').textContent=label;
    root.querySelector('.preview-count').textContent=(current+1)+' / '+list.length;
    root.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    frame.className='preview-frame '+mode;
    if (!file) { images.replaceChildren(); missing.hidden=false; return; }
    const image=preload(file);
    const display=()=>{
      if (id!==revision) return;
      missing.hidden=true;
      const next=image.cloneNode(); next.alt=label+' in the Harbor Table GATC demo';
      images.replaceChildren(next);
      if (!reduced.matches && next.animate) next.animate([{opacity:0.75},{opacity:1}],{duration:180});
    };
    if (image.complete && image.naturalWidth) display();
    else {
      image.addEventListener('load',display,{once:true});
      image.addEventListener('error',()=>{if(id===revision){images.replaceChildren();missing.hidden=false;}},{once:true});
    }
    preload(list[(current+1)%list.length][1]);
  }
  root.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{
    stop(); if(mode!==b.dataset.mode){mode=b.dataset.mode;show(0);}
  }));
  root.querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>{stop();show(current+Number(b.dataset.step));}));
  frame.addEventListener('touchstart',e=>{touch=[e.changedTouches[0].clientX,e.changedTouches[0].clientY];},{passive:true});
  frame.addEventListener('touchend',e=>{
    if(!touch)return;
    const dx=e.changedTouches[0].clientX-touch[0],dy=e.changedTouches[0].clientY-touch[1];
    if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.5){stop();show(current+(dx<0?1:-1));}
    touch=null;
  },{passive:true});
  root.addEventListener('focusin',stop);
  root.addEventListener('pointerdown',stop);
  function rotate(){clearInterval(timer);if(!interacted && !reduced.matches && !document.hidden)timer=setInterval(()=>show(current+1),2000);}
  document.addEventListener('visibilitychange',rotate);
  reduced.addEventListener('change',rotate);
  show(0);rotate();
})();

