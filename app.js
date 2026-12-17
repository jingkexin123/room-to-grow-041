'use strict';
(() => {
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const bar = $('#bar'), dialog = $('#viewer'), movie = $('#movie');
  const nav = all('nav a'), sections = all('main section, #photoEssay');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const compact = matchMedia('(max-width:720px)');
  const frame = $('.fixedFrame'), track = $('#extension'), slider = $('#slider');
  const playback = $('#motionPlay'), large = $('#large'), full = $('#full');
  const phases = [
    ['locked','锁定','Lock','初始锁定','Initial lock',0],
    ['loose','旋出','Out','五枚螺钉旋出','Five screws withdrawn',0],
    ['start','透视','Inside','套筒透明显示','Transparent sleeve',0],
    ['turn1','1 圈','1','调整垫转过一圈','One turn',2.5],
    ['turn2','2 圈','2','调整垫转过两圈','Two turns',5],
    ['turn3','3 圈','3','调整垫转过三圈','Three turns',7.5],
    ['end','4 圈','4','调整垫转过四圈','Four turns',10],
    ['relock','复锁','Relock','螺钉回装，恢复锁定','Screws reinstalled',10]
  ];
  const fittings = [
    ['内层螺钉 × 2','Inner screws × 2','两枚内层螺钉分别嵌入 M8 膨胀螺钉，动画中最先旋出。','Each inner screw fits inside an M8 expansion screw. The two inner screws come out first.'],
    ['M8 膨胀螺钉 × 2','M8 expansion screws × 2','两枚膨胀螺钉分别与可延长截骨段上的两个侧孔配合。','The two expansion screws fit into the side holes of the extension sleeve.'],
    ['骑缝螺丝 × 1','Collar locking screw × 1','骑缝螺丝位于滚花调整垫的侧孔。它最后旋出，随后调整垫开始旋转。','The last screw to come out sits in the side of the knurled adjustment collar. The collar then begins to turn.']
  ];
  const shots = {front:['正视','Front'],side:['侧视','Side'],iso:['等轴测','Isometric'],oblique:['斜向','Oblique'],joint:['股骨双髁','Femoral condyles'],insert:['聚乙烯衬垫','Tibial insert'],tray:['胫骨平台托','Tibial tray']};
  let en=false, view='iso', detail='joint', pin=0, step=0, timer=null, lastY=-1, manualStep=false;
  const tr = (zh,english) => en ? english : zh;
  const label = (el,content) => el.setAttribute('aria-label',content);
  const filename = key => 'images/'+key+((navigator.connection?.saveData || (compact.matches && (devicePixelRatio<2.2 || phases.some(p=>p[0]===key)))) ? '-sm' : '')+'.webp';
  const preload = new Map();
  function warm(keys) {
    keys.forEach(k => {
      const path=filename(k);
      if(preload.has(path)) return;
      const img=new Image();
      preload.set(path,img);
      img.src=path;
    });
  }
  const groups = new Map([[$('#views'),Object.keys(shots).slice(0,4)],[$('#joint'),Object.keys(shots).slice(4)],[track,phases.map(p=>p[0])]]);
  const near = new IntersectionObserver(entries=>{
    for(const entry of entries) if(entry.isIntersecting) {
      warm(groups.get(entry.target));
      near.unobserve(entry.target);
    }
  },{rootMargin:'50% 0px'});
  groups.forEach((_,el)=>near.observe(el));
  matchMedia('(max-width:920px)').addEventListener('change',()=>menu(false));
  function menu(open) {
    bar.classList.toggle('open',open);
    $('#hamburger').setAttribute('aria-expanded',String(open));
  }
  $('#hamburger').onclick=()=>menu(!bar.classList.contains('open'));
  document.addEventListener('click',e=>{if(!e.target.closest('.tools')) menu(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape') menu(false)});
  function changePhoto(el,key,animate) {
    el.alt=shots[key][Number(en)];
    if(el.getAttribute('src')===filename(key))return;
    el.src=filename(key);
    if(!animate || reduced.matches || document.hidden)return;
    el.classList.remove('swap');
    void el.offsetWidth;
    el.classList.add('swap');
  }
  function angle(key,animate=true) {
    view=key;
    $('.viewstage').dataset.angle=key;
    all('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===key)));
    all('#views [data-full]').forEach(b=>b.dataset.full=key);
    changePhoto($('#viewImg'),key,animate);
  }
  function part(key,animate=true) {
    detail=key;
    all('[data-detail]').forEach(b=>{
      b.parentElement.classList.toggle('chosen',b.dataset.detail===key);
      b.setAttribute('aria-expanded',String(b.dataset.detail===key));
    });
    $('#joint .zoom').dataset.full=key;
    changePhoto($('#jointImg'),key,animate);
  }
  function fitting(i) {
    pin=i;
    all('[data-pin]').forEach((b,n)=>{
      b.setAttribute('aria-pressed',String(n===pin));
      label(b,fittings[n][Number(en)]);
      all('.leaders path')[n].classList.toggle('active',n===pin);
    });
    $('#pinName').textContent=fittings[i][Number(en)];
    $('#pinText').textContent=fittings[i][2+Number(en)];
  }
  all('[data-view]').forEach(b=>b.onclick=()=>angle(b.dataset.view));
  all('[data-detail]').forEach(b=>b.onclick=()=>part(b.dataset.detail));
  all('[data-pin]').forEach(b=>b.onclick=()=>fitting(+b.dataset.pin));
  $('#viewsBar').addEventListener('keydown',event=>{
    const keys=Object.keys(shots).slice(0,4);
    const pos=keys.indexOf(view);
    const target={ArrowLeft:(pos+3)%4,ArrowRight:(pos+1)%4,Home:0,End:3}[event.key];
    if(target===undefined)return;
    event.preventDefault();
    angle(keys[target]);
    all('[data-view]')[target].focus({preventScroll:true});
  });
  $('.condyles').onclick=()=>part('joint',false);
  // A swipe also moves by one perspective, without intercepting vertical scrolling.
  let start=null;
  $('.artbutton').addEventListener('touchstart',e=>{start=e.touches[0]}, {passive:true});
  $('.artbutton').addEventListener('touchend',e=>{
    if(!start)return;
    const t=e.changedTouches[0], dx=t.clientX-start.clientX;
    if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(t.clientY-start.clientY)*1.4) {
      const keys=Object.keys(shots).slice(0,4);
      angle(keys[(keys.indexOf(view)+(dx<0?1:3))%4]);
    }
    start=null;
  },{passive:true});
  const ticks=phases.map((p,i)=>{
    const b=document.createElement('button');
    b.append(document.createElement('span'));
    b.onclick=()=>direct(i);
    $('#ticks').append(b);
    return b;
  });
  function state(i) {
    step=i;
    const [key,,,zh,english,mm]=phases[i];
    const text=tr(zh,english);
    const photo=$('#stepImage');
    if(photo.getAttribute('src')!==filename(key)) photo.src=filename(key);
    photo.alt=text;
    $('#stepName').textContent=text;
    $('#mm').textContent=mm;
    slider.value=i;
    slider.setAttribute('aria-valuetext',text+' · '+mm+' mm');
    slider.style.setProperty('--played',100*i/7+'%');
    ticks.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
    // Orthographic width 152 mm. The stem projects at 8 degrees elevation, 7 degrees roll from horizontal.
    const marker=$('.measure');
    marker.style.setProperty('--gap',100*mm/152*Math.cos(8*Math.PI/180)*Math.cos(7*Math.PI/180)+'%');
    marker.classList.toggle('active',mm>0);
  }
  function playLabel() {
    playback.setAttribute('aria-pressed',String(!!timer));
    playback.querySelector('use').setAttribute('href',timer?'#pause':'#play');
    playback.querySelector('span').textContent=timer?tr('暂停演示','Pause'):tr('播放演示','Play sequence');
  }
  function pause() {
    clearInterval(timer);timer=null;playLabel();
  }
  function direct(index) {
    pause();
    manualStep=true;
    state(index);
  }
  slider.oninput=()=>direct(+slider.value);
  playback.onclick=()=>{
    if(timer){pause();return}
    if(step===7)state(0);
    manualStep=true;
    warm(phases.map(p=>p[0]));
    timer=setInterval(()=>{
      state(step+1);
      if(step===7)pause();
    },1250);
    playLabel();
  };
  // Scroll-to-state never takes over the browser's native scroll or trackpad momentum.

  function sync() {
    const y=scrollY, edge=bar.offsetHeight+Math.min(innerHeight*.16,125);
    bar.classList.toggle('solid',y>24);
    const active=sections.filter(el=>el.getBoundingClientRect().top<=edge).pop() || sections[0];
    nav.forEach(a=>{
      if(a.hash==='#'+active.id)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
    $('#progress').style.transform='scaleX('+ Math.max(0,Math.min(1,y/Math.max(1,document.documentElement.scrollHeight-innerHeight))) +')';
    const rect=track.getBoundingClientRect(), distance=rect.height-frame.offsetHeight;
    if(Math.abs(y-lastY)>1) {
      if(timer && lastY>=0)pause();
      manualStep=false;
      lastY=y;
    }
    if(!manualStep && !reduced.matches && distance>10 && rect.top<=innerHeight && rect.bottom>=0) {
      const i=Math.round(Math.min(1,Math.max(0,-rect.top/distance))*7);
      if(step!==i)state(i);
    }
  }
  function requestSync(){sync()}
  addEventListener('scroll',requestSync,{passive:true});
  addEventListener('resize',requestSync);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  // Film and full-resolution viewing share a focus-trapped native dialog.
  const fallback=$('#fallback');
  const studyTabs=$('#studyTabs');
  const studies={
    cobalt:['冷蓝台面上的完整可延长假体', 'The full prosthesis on a cobalt blue surface', '冷蓝全貌', 'Cobalt'],
    daylight:['浅灰柔光下的完整可延长假体', 'The full prosthesis in soft daylight', '柔光全貌', 'Daylight'],
    profile:['侧面观察两端髓针与关节轮廓', 'A low side view of the joint and both stems', '侧面轮廓', 'Profile'],
    detail:['股骨双髁、聚乙烯衬垫与平台托特写', 'Close-up of the femoral condyles, insert and tibial tray', '关节特写', 'Joint'],
    condyles:['双髁镜面曲率与中间的圆柱面', 'Reflections along both femoral condyles and the cylinder between them', '股骨双髁', 'Femoral condyles'],
    base:['平台托底面的两枚防旋钉', 'Two anti-rotation pins beneath the tibial tray', '胫骨平台托', 'Tibial tray'],
    locking:['可延长截骨段侧面的两组螺钉', 'Two pairs of screws on the side of the extension sleeve', '锁定螺钉', 'Locking screws'],
    collar:['调整垫的交叉滚花与侧孔', 'Crosshatched knurling and lateral holes on the adjustment collar', '滚花调整垫', 'Adjustment collar'],
    tip:['股骨髓针末端与纵向凹槽', 'The tip and longitudinal groove of the femoral stem', '股骨髓针', 'Femoral stem']
  };
  function openViewer(title,film,study=false) {
    pause();menu(false);
    studyTabs.hidden=!study;
    $('#studyControls').hidden=!study;
    dialog.classList.toggle('studies',study);
    $('#modalName').textContent=title;
    movie.hidden=!film;full.hidden=film;
    fallback.hidden=true;full.classList.remove('big');
    dialog.showModal();
    $('#closeViewer').focus({preventScroll:true});
  }
  function showStudy(key) {
    full.classList.remove('big','portrait');
    full.dataset.angle=key;
    large.alt=studies[key][Number(en)];
    large.src='images/'+key+'.webp';
    full.scrollTo(0,0);
    const buttons=all('[data-study]');
    const index=Object.keys(studies).indexOf(key);
    $('#studyCaption').textContent=studies[key][2+Number(en)];
    $('#studyCount').textContent=String(index+1).padStart(2,'0')+' / '+String(buttons.length).padStart(2,'0');
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.study===key)));
    const current=buttons[index];
    const r=current.getBoundingClientRect(),rail=studyTabs.getBoundingClientRect();
    studyTabs.scrollLeft+=r.left-rail.left+(r.width-rail.width)/2;
  }
  function openStudy(key) {
    openViewer(tr('摄影图集','Studio gallery'),false,true);
    showStudy(key);
  }
  $('#studiesOpen').onclick=$('#allPhotos').onclick=()=>openStudy('cobalt');
  all('[data-photo]').forEach(b=>b.onclick=()=>openStudy(b.dataset.photo));
  all('[data-study]').forEach(b=>b.onclick=()=>showStudy(b.dataset.study));
  $('#prevStudy').onclick=()=>nextStudy(-1,false);
  $('#nextStudy').onclick=()=>nextStudy(1,false);
  function nextStudy(dir,focus) {
    const keys=Object.keys(studies);
    const index=(keys.indexOf(full.dataset.angle)+dir+keys.length)%keys.length;
    showStudy(keys[index]);
    if(focus)all('[data-study]')[index].focus({preventScroll:true});
  }
  dialog.addEventListener('keydown',event=>{
    if(studyTabs.hidden || full.classList.contains('big') || event.metaKey || event.altKey)return;
    const dir={ArrowLeft:-1,ArrowRight:1}[event.key];
    if(!dir)return;
    event.preventDefault();
    nextStudy(dir,true);
  });
  let studyStart=null;
  full.addEventListener('touchstart',e=>{
    studyStart=!studyTabs.hidden && !full.classList.contains('big') && e.touches.length===1 ? e.touches[0] : null;
  },{passive:true});
  full.addEventListener('touchend',e=>{
    if(!studyStart)return;
    const dx=e.changedTouches[0].clientX-studyStart.clientX, dy=e.changedTouches[0].clientY-studyStart.clientY;
    studyStart=null;
    if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.45)nextStudy(dx<0?1:-1,false);
  },{passive:true});
  all('[data-full]').forEach(b=>b.onclick=()=>{
    const key=b.dataset.full;
    large.src='images/'+key+'.webp';
    large.alt=shots[key][Number(en)];
    full.dataset.angle=key;
    full.classList.toggle('portrait',['front','side','iso','oblique'].includes(key));
    openViewer(large.alt,false);
    full.scrollTo(0,0);
  });
  function enlarge(x=.5,y=.5) {
    const zoomed=full.classList.toggle('big');
    if(zoomed) {
      full.scrollLeft=large.offsetWidth*x-full.clientWidth/2;
      full.scrollTop=large.offsetHeight*y-full.clientHeight/2;
    }
  }
  large.onclick=e=>{
    const rect=large.getBoundingClientRect();
    if(!studyTabs.hidden && !full.classList.contains('big')) {
      const scale=Math.min(rect.width/large.naturalWidth,rect.height/large.naturalHeight);
      const x=.5+(e.clientX-rect.left-rect.width/2)/(scale*large.naturalWidth);
      const y=.5+(e.clientY-rect.top-rect.height/2)/(scale*large.naturalHeight);
      if(x>=0 && x<=1 && y>=0 && y<=1)enlarge(x,y);
    }
    else if(full.classList.contains('portrait') && compact.matches)enlarge();
    else enlarge((e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height);
  };
  full.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();enlarge()}};
  function watch(key) {
    const excerpt=key==='motion', short=key==='short';
    const path=short?'media/short.mp4':'media/feature.mp4';
    const title=short?tr('电影短片','Short film'):excerpt?tr('延长机构 · 影片片段','Extension sequence'):tr('为成长预留空间','Room to Grow');
    openViewer(title,true);
    $('#videoLink').href=path;
    movie.poster=short?'images/short.jpg':'images/sequence.jpg';
    movie.onerror=()=>{if(dialog.open&&!movie.hidden)fallback.hidden=false};
    movie.ontimeupdate=()=>{
      if(excerpt && movie.currentTime>=58.84 && !movie.paused) {
        movie.pause();
        movie.ontimeupdate=null;
      }
    };
    movie.src=path;
    if(excerpt) {
      movie.onloadedmetadata=()=>{movie.currentTime=39.33};
    }
    movie.play().catch(()=>{if(movie.error)fallback.hidden=false});
  }
  all('[data-film]').forEach(b=>b.onclick=()=>watch(b.dataset.film));
  $('#closeViewer').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{
    movie.onloadedmetadata=movie.ontimeupdate=movie.onerror=null;
    movie.pause();movie.removeAttribute('src');movie.load();
    full.classList.remove('big');
    fallback.hidden=true;
  });
  const localized=all('[data-en]').map(el=>[el,el.textContent]);
  const descriptions=all('[data-alt]').map(el=>[el,el.alt]);
  const labels=Object.entries({'.brand':'Chunli Medical','#menu':'Sections','#hamburger':'Sections','#viewsBar':'Product angles','.artbutton':'Enlarge the prosthesis','.zoom':'Enlarge','#slider':'Extension sequence','footer a':'Back to top','#closeViewer':'Close'}).flatMap(([selector,value])=>all(selector).map(el=>[el,el.getAttribute('aria-label'),value]));
  function refresh() {
    document.documentElement.lang=en?'en':'zh-CN';
    document.title=tr('为成长预留空间 · 可延长假体 | 春立医疗','Room to Grow · Extendable prosthesis | Chunli Medical');
    localized.forEach(([el,zh])=>el.textContent=tr(zh,el.dataset.en));
    descriptions.forEach(([el,zh])=>el.alt=tr(zh,el.dataset.alt));
    labels.forEach(([el,zh,english])=>label(el,tr(zh,english)));
    all('[data-study]').forEach(b=>label(b,studies[b.dataset.study][2+Number(en)]));
    label($('#prevStudy'),tr('上一张','Previous photograph'));
    label($('#nextStudy'),tr('下一张','Next photograph'));
    label(studyTabs,tr('摄影图集','Studio gallery'));
    label($('#language'),tr('Switch to English','切换至中文'));
    $('#language span').textContent=tr('EN','中文');
    label(full,tr('点击图片切换原始尺寸','Select image to toggle native size'));
    ticks.forEach((b,n)=>{
      b.firstChild.textContent=phases[n][1+Number(en)];
      label(b,phases[n][3+Number(en)]);
    });
    angle(view,false);part(detail,false);fitting(pin);state(step);playLabel();requestSync();
  }
  $('#language').onclick=()=>{en=!en;menu(false);refresh()};
  compact.addEventListener('change',refresh);
  refresh();
  // Direct local review link. Normal visits open on the hero.
  if(location.hash==='#photos'){
    $('#views').scrollIntoView({behavior:'instant'});
    $('#studiesOpen').click();
  }
})();
