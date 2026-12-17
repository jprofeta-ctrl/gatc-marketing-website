const preview = document.getElementById('feature-preview');
const previewImage = document.getElementById('feature-preview-image');
const previewTitle = document.getElementById('feature-preview-title');
const buttons = [...document.querySelectorAll('[data-feature-preview]')];
let opener = null, current = 0;
const style = document.createElement('style');
style.textContent = '.gallery-nav{display:flex;align-items:center;justify-content:center;gap:12px;padding:10px;flex-wrap:wrap}.gallery-nav button{border:0;border-radius:12px;background:#087f83;color:white;padding:10px 15px;font:600 14px Arial;cursor:pointer;min-height:44px}.gallery-nav select{max-width:100%;min-height:44px;border:1px solid #b6c9ce;border-radius:12px;background:white;color:#142c40;padding:8px}.gallery-dots{display:flex;justify-content:center;gap:2px;width:100%}.gallery-dots button{padding:0;min-height:24px;width:24px;background:transparent;color:#78969b}.gallery-dots button[aria-current=true]{color:#087f83;font-size:22px}.feature-preview-button,#feature-preview-image{touch-action:pan-y}';
document.head.append(style);
function title(i){return buttons[i].closest('.feature').querySelector('h3').textContent;}
function nav(change, dots=false){
 const bar=document.createElement('div');bar.className='gallery-nav';
 const make=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);return b;};
 const select=document.createElement('select');select.setAttribute('aria-label','Choose feature screenshot');
 buttons.forEach((_,i)=>select.add(new Option(title(i),i)));
 select.value=current;select.addEventListener('change',()=>change(Number(select.value)));
 bar.append(make('‹ Previous',()=>change(current-1)),select,make('Next ›',()=>change(current+1)));
 if(dots){const row=document.createElement('div');row.className='gallery-dots';buttons.forEach((_,i)=>{const b=make('●',()=>change(i));b.setAttribute('aria-label',title(i));b.dataset.index=i;row.append(b);});bar.append(row);}
 return bar;
}
function normalize(i){return (i+buttons.length)%buttons.length;}
function sync(){document.querySelectorAll('.gallery-nav select').forEach(s=>s.value=current);document.querySelectorAll('.gallery-dots button').forEach(b=>b.setAttribute('aria-current',String(Number(b.dataset.index)===current)));}
function inline(i){current=normalize(i);const d=buttons[current].closest('details');buttons.forEach(b=>{if(b.closest('details')!==d)b.closest('details').open=false;});d.open=true;sync();d.scrollIntoView({block:'start',behavior:'instant'});}
function modal(i){current=normalize(i);const img=buttons[current].querySelector('img');previewTitle.textContent=title(current)+' · '+(current+1)+' / '+buttons.length;previewImage.src=img.currentSrc||img.src;previewImage.alt=img.alt;sync();}
function swipe(el,change){let start=null, suppress=false;el.addEventListener('touchstart',e=>{start=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null;suppress=false;},{passive:true});el.addEventListener('touchend',e=>{if(!start)return;const t=e.changedTouches[0],dx=t.clientX-start[0],dy=t.clientY-start[1];start=null;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5){suppress=true;change(current+(dx<0?1:-1));}},{passive:true});el.addEventListener('click',e=>{if(suppress){e.preventDefault();e.stopImmediatePropagation();suppress=false;}},true);}
buttons.forEach((button,i)=>{const d=button.closest('details');button.before(nav(inline,true));d.addEventListener('toggle',()=>{if(d.open&&!preview.open){current=i;sync();}});swipe(button,inline);button.addEventListener('click',()=>{opener=button;modal(i);preview.showModal();});});
previewImage.before(nav(modal,true));swipe(previewImage,modal);
preview.addEventListener('keydown',e=>{if(e.target.tagName==='SELECT')return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();modal(current+(e.key==='ArrowRight'?1:-1));}});
preview.addEventListener('click',e=>{if(e.target===preview)preview.close();});
preview.addEventListener('close',()=>{previewImage.removeAttribute('src');if(opener){inline(current);buttons[current].focus({preventScroll:true});}opener=null;});
sync();
