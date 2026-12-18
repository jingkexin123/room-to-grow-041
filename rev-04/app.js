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
  const fittings = [
    ['内层螺钉 × 2','Inner screws × 2','两枚内层螺钉分别嵌入 M8 膨胀螺钉，动画中最先旋出。','Each inner screw fits inside an M8 expansion screw. The two inner screws come out first.'],
    ['M8 膨胀螺钉 × 2','M8 expansion screws × 2','两枚膨胀螺钉分别与可延长截骨段上的两个侧孔配合。','The two expansion screws fit into the side holes of the extension sleeve.'],
    ['骑缝螺钉 × 1','Collar locking screw × 1','骑缝螺钉位于滚花调整垫的侧孔。它最后旋出，随后调整垫开始旋转。','The last screw to come out sits in the side of the knurled adjustment collar. The collar then begins to turn.']
  ];
  const shots = {front:['正视','Front'],back:['背视','Rear'],side:['侧视','Side'],iso:['等轴测','Isometric'],oblique:['斜向','Oblique'],joint:['股骨双髁','Femoral condyles'],insert:['聚乙烯衬垫','Tibial insert'],tray:['胫骨平台托','Tibial tray']};
  let en=false, view='iso', detail='joint', pin=0;
  const tr = (zh,english) => en ? english : zh;
  const label = (el,content) => el.setAttribute('aria-label',content);
  let theme=document.documentElement.dataset.theme;
  const photoDir=()=>theme+'/';
  // Each studio has its own rendered product and its own ground.
  const assetURL=name=>name+'?v=rev04-d3-n1';
  function showAsset(img,name){
    if(img.dataset.asset===name)return false;
    img.dataset.asset=name;
    img.src=assetURL(name);
    return true;
  }
  function showFramed(img) {
    const key=img.dataset.framed;
    const stem=photoDir()+key;
    if(img.sizes)img.srcset=assetURL(stem+'-sm.webp')+' 1200w, '+assetURL(stem+'-art.webp')+' 2560w';
    showAsset(img,filename(key));
  }
  const filename = key => photoDir()+key+(compact.matches && devicePixelRatio<2.2 ? '-sm' : '-art')+'.webp';
  const preload = new Map();
  function warm(keys) {
    keys.forEach(k => {
      const path=filename(k);
      if(preload.has(path)) return;
      const img=new Image();
      preload.set(path,img);
      img.src=assetURL(path);
    });
  }
  const groups = new Map([[$('#views'),Object.keys(shots).slice(0,5)],[$('#joint'),Object.keys(shots).slice(5)]]);
  const nearby=new Set();
  const near = new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(isIntersecting){
        nearby.add(target);
        warm(groups.get(target));
      }else nearby.delete(target);
    }
  },{rootMargin:'50% 0px'});
  groups.forEach((_,el)=>near.observe(el));

  function menu(open) {
    bar.classList.toggle('open',open);
    $('#hamburger').setAttribute('aria-expanded',String(open));
  }
  $('#hamburger').onclick=()=>menu(!bar.classList.contains('open'));
  document.addEventListener('click',e=>{if(!e.target.closest('.tools')) menu(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape') menu(false)});
  function changePhoto(el,key,animate) {
    el.alt=shots[key][Number(en)];
    if(!showAsset(el,filename(key)))return;
    if(!animate || reduced.matches || document.hidden)return;
    el.classList.remove('swap');
    void el.offsetWidth;
    el.classList.add('swap');
  }
  // From the projected part centres and the silhouette of each 3840 px original.
  const contours = {"front": [[0.345629, 0.397685], [0.603995, 0.559259]], "back": [[0.345629, 0.383796], [0.603994, 0.536111]], "side": [[0.345629, 0.401852], [0.603995, 0.576852]], "iso": [[0.359946, 0.35787], [0.603447, 0.604167]], "oblique": [[0.395863, 0.430093], [0.660207, 0.45787]]};
  const stage=$('.viewstage'), overview=$('#viewImg');
  function leaders() {
    const w=stage.clientWidth, h=stage.clientHeight;
    const mobile=matchMedia('(max-width:720px) and (orientation:portrait)').matches;
    const matrix=new DOMMatrix(getComputedStyle(overview).transform);
    contours[view].forEach(([u,v],i)=>{
      const du=(u-.5)*overview.offsetWidth, dv=(v-.5)*overview.offsetHeight;
      const point={x:du*matrix.a+dv*matrix.c,y:du*matrix.b+dv*matrix.d};
      const sign=i?1:-1, x=point.x+w/2, y=point.y+h/2;
      const link=stage.querySelector(i?'.sleeve':'.condyles');
      const left=mobile?w*(i ? .82 : .18):x;
      link.style.left=left+'px';
      const from=link.offsetTop+(i===Number(mobile)?link.offsetHeight:0);
      const endX=x+(mobile?sign*6:0), endY=y+(mobile?0:sign*7);
      const line=stage.querySelectorAll('.view-lines g')[i];
      line.firstElementChild.setAttribute('d','M'+left+' '+from+'V'+endY+'H'+endX);
      line.lastElementChild.setAttribute('cx',endX);
      line.lastElementChild.setAttribute('cy',endY);
    });
  }
  new ResizeObserver(leaders).observe(stage);
  function angle(key,animate=true) {
    view=key;
    $('.viewstage').dataset.angle=key;
    all('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===key)));
    all('#views [data-full]').forEach(b=>b.dataset.full=key);
    changePhoto($('#viewImg'),key,animate);
    leaders();
  }
  // Both cameras follow the same path. Distances are evaluated in source
  // frames of the 60 fps Blender move, from A through B to C. Ease once for
  // the whole chosen distance, never at a station that is just being passed.
  function makeCamera(){
    const spec={"fps":60,"width":1920,"height":1280,"A":0,"B":84,"C":186};
    const stops={joint:spec.A,insert:spec.B,tray:spec.C};
    const poster=$('#jointImg'), surface=$('#jointPath'), section=$('#joint');
    const context=surface.getContext('2d');
    surface.width=spec.width;surface.height=spec.height;
    let frame=spec.A, destination='joint', studio=theme;
    let flight=null, clip=null, revision=0, seekTo=null, warmZone=false;
    let nextTimer=0, retry=0;
    const positionOf=key=>stops[key];
    const still=()=>filename(destination);
    function presentStill(){
      const id=++revision, name=still();
      frame=positionOf(destination);
      flight=null;
      clearTimeout(nextTimer);nextTimer=0;
      clearTimeout(retry);
      poster.alt=shots[destination][Number(en)];
      showAsset(poster,name);
      // Leave the actual rendered end frame visible until the high resolution
      // photograph is decoded. Do not fade or simulate camera movement in CSS.
      const ready=()=>{
        if(id!==revision || flight || poster.dataset.asset!==name)return;
        if(!poster.complete || !poster.naturalWidth)return;
        surface.hidden=true;
        poster.style.visibility='';
        section.dataset.frame=String(frame);
        section.dataset.studio=studio;
        section.dataset.camera='still';
      };
      if(poster.complete && poster.naturalWidth)ready();
      else poster.decode().then(ready,()=>{if(id===revision)poster.addEventListener('load',ready,{once:true})});
    }
    function release(){
      if(!clip)return;
      const v=clip;clip=null;
      v.onloadeddata=v.onseeked=v.oncanplay=v.onerror=null;
      v.pause();v.removeAttribute('src');v.load();
      clearTimeout(retry);seekTo=null;
    }
    function fail(){
      release();presentStill();
      section.dataset.mediaError=studio;
    }
    function prime(){
      if(clip || reduced.matches || document.hidden)return;
      const v=clip=document.createElement('video');
      v.playsInline=true;
      v.muted=true;v.defaultMuted=true;
      v.preload='auto';
      v.onloadeddata=v.oncanplay=()=>{if(clip===v && flight)advance()};
      v.onerror=()=>{if(clip===v)fail()};
      v.onseeked=()=>{
        if(clip!==v || !flight || seekTo===null || v.seeking || v.readyState<2)return;
        clearTimeout(retry);
        const f=seekTo;
        seekTo=null;
        if(f!==frame && (f-frame)*(flight.to-f)>=0){
          context.drawImage(v,0,0,surface.width,surface.height);
          frame=f;surface.hidden=false;
          poster.style.visibility='hidden';
          section.dataset.frame=String(f);
          section.dataset.studio=studio;
          section.dataset.camera='tracking';
        }
        if(frame===flight.to)presentStill();
        else advance();
      };
      v.src=assetURL('media/'+studio+'-joint.mp4');
      v.load();
    }
    function draw(f){
      if(!clip || seekTo!==null || !flight || f===frame)return;
      seekTo=f;
      clip.currentTime=(f+.24)/spec.fps;
      clearTimeout(retry);
      retry=setTimeout(()=>{
        if(!clip || !flight || seekTo!==f)return;
        if(!clip.seeking && clip.readyState>=2)clip.onseeked();
        else if(++flight.tries<3){seekTo=null;advance()}
        else fail();
      },900);
    }
    function advance(delay=0){
      if(!flight || !clip || clip.readyState<2 || document.hidden || nextTimer)return;
      nextTimer=setTimeout(()=>{
        const now=performance.now();
        nextTimer=0;
        if(!flight || !clip || document.hidden)return;
        const leg=flight;
        // Do not let a slow decode or a returning tab jump straight across
        // the path. Only the latest requested pose can begin another seek.
        const dt=leg.previous===null?0:Math.min(42,Math.max(0,now-leg.previous));
        leg.previous=now;
        if(seekTo===null){
          leg.elapsed+=dt;
          const t=Math.min(1,leg.elapsed/leg.duration);
          // Constant speed through the centre, cosine ramps at the ends.
          const edge=.16;
          const ramp=u=>(u-edge/Math.PI*Math.sin(Math.PI*u/edge))*.5;
          const s=t<edge?ramp(t)/(1-edge):t>1-edge?1-ramp(1-t)/(1-edge):(t-edge*.5)/(1-edge);
          const next=Math.round(leg.from+(leg.to-leg.from)*s);
          if(next===frame)advance(7);
          else draw(next);
        }
      },delay);
    }
    function move(key,animate){
      destination=key;
      poster.alt=shots[key][Number(en)];
      const to=positionOf(key);
      if(!animate || reduced.matches || document.hidden){
        seekTo=null;presentStill();return;
      }
      if(flight?.to===to)return;
      if(to===frame){seekTo=null;presentStill();return}
      ++revision;
      section.dataset.camera='preparing';
      warm([key]);
      flight={from:frame,to,previous:null,elapsed:0,tries:0,
              duration:Math.max(160,Math.abs(to-frame)*1000/spec.fps)};
      prime();advance();
    }
    function syncCamera(){
      poster.alt=shots[destination][Number(en)];
      if(studio!==theme){
        studio=theme;
        release();
        if(warmZone)prime();
        // Changing studios in flight keeps the last presented pose and
        // continues towards the selected station with the same trajectory.
        if(flight){flight=null;move(destination,true);return}
      }
      if(!flight && poster.dataset.asset!==still())presentStill();
    }
    const observe=new IntersectionObserver(entries=>{
      warmZone=entries[0].isIntersecting;
      if(warmZone && !navigator.connection?.saveData)prime();
    },{rootMargin:'125% 0px'});
    observe.observe(section);
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){
        if(flight)flight.previous=null;
      }else if(warmZone || flight){prime();advance()}
    });
    reduced.addEventListener('change',()=>{
      if(reduced.matches){release();presentStill()}
      else if(warmZone)prime();
    });
    return {move,syncCamera};
  }
  const camera=makeCamera();

  function part(key,animate=true) {
    detail=key;
    all('[data-detail]').forEach(b=>{
      b.parentElement.classList.toggle('chosen',b.dataset.detail===key);
      b.setAttribute('aria-expanded',String(b.dataset.detail===key));
    });
    $('#joint .zoom').dataset.full=key;
    camera.move(key,animate);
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
    const keys=Object.keys(shots).slice(0,5);
    const pos=keys.indexOf(view);
    const target={ArrowLeft:(pos+4)%5,ArrowRight:(pos+1)%5,Home:0,End:4}[event.key];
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
      const keys=Object.keys(shots).slice(0,5);
      if(e.cancelable)e.preventDefault();
      angle(keys[(keys.indexOf(view)+(dx<0?1:4))%5]);
    }
    start=null;
  },{passive:false});
  // One address for each evaluated source frame. F2513..2993 includes easing.
  const first=2180, last=3350, fps=60;
  const displacement=[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.00038,0.00143,0.00315,0.00553,0.00856,0.01224,0.01655,0.02148,0.0271,0.03332,0.04014,0.04756,0.05556,0.06413,0.07327,0.08296,0.09326,0.1041,0.11547,0.12737,0.13978,0.15269,0.1661,0.18,0.19443,0.20933,0.22469,0.24051,0.25677,0.27347,0.2906,0.30815,0.32615,0.34455,0.36335,0.38254,0.4021,0.42203,0.44232,0.46296,0.48398,0.50534,0.52701,0.54901,0.57132,0.59392,0.61682,0.64,0.66348,0.68723,0.71123,0.73549,0.75998,0.78471,0.80965,0.83481,0.8602,0.88579,0.91156,0.93752,0.96364,0.98993,1.01637,1.04296,1.0697,1.09657,1.12356,1.15066,1.17786,1.20516,1.23254,1.26,1.28753,1.31513,1.34277,1.37047,1.39819,1.42594,1.45371,1.48148,1.50926,1.53702,1.56477,1.5925,1.62019,1.64783,1.67543,1.70296,1.73042,1.7578,1.7851,1.8123,1.83941,1.86639,1.89326,1.92,1.94659,1.97303,1.99932,2.02545,2.0514,2.07718,2.10276,2.12815,2.15331,2.17826,2.20298,2.22748,2.25173,2.27573,2.29948,2.32296,2.34614,2.36904,2.39164,2.41395,2.43595,2.45763,2.47898,2.5,2.52083,2.54167,2.5625,2.58333,2.60417,2.625,2.64583,2.66667,2.6875,2.70833,2.72916,2.75,2.77084,2.79167,2.8125,2.83333,2.85417,2.875,2.89583,2.91667,2.9375,2.95833,2.97917,3.0,3.02083,3.04167,3.0625,3.08333,3.10417,3.125,3.14583,3.16667,3.1875,3.20833,3.22916,3.25,3.27084,3.29167,3.3125,3.33333,3.35417,3.375,3.39583,3.41667,3.4375,3.45833,3.47917,3.5,3.52083,3.54167,3.5625,3.58333,3.60417,3.625,3.64583,3.66667,3.6875,3.70833,3.72916,3.75,3.77084,3.79167,3.8125,3.83333,3.85417,3.875,3.89583,3.91667,3.9375,3.95833,3.97917,4.0,4.02083,4.04167,4.0625,4.08333,4.10417,4.125,4.14583,4.16667,4.1875,4.20833,4.22916,4.25,4.27084,4.29167,4.3125,4.33333,4.35417,4.375,4.39583,4.41667,4.4375,4.45833,4.47917,4.5,4.52083,4.54167,4.5625,4.58333,4.60417,4.625,4.64583,4.66667,4.6875,4.70833,4.72917,4.75,4.77084,4.79167,4.8125,4.83333,4.85417,4.875,4.89583,4.91667,4.9375,4.95834,4.97917,5.0,5.02083,5.04167,5.0625,5.08333,5.10417,5.125,5.14583,5.16667,5.1875,5.20833,5.22917,5.25,5.27083,5.29167,5.3125,5.33333,5.35417,5.375,5.39583,5.41667,5.4375,5.45833,5.47917,5.5,5.52083,5.54167,5.5625,5.58333,5.60417,5.625,5.64583,5.66667,5.6875,5.70833,5.72916,5.75,5.77083,5.79167,5.8125,5.83333,5.85417,5.875,5.89583,5.91667,5.9375,5.95833,5.97917,6.0,6.02083,6.04167,6.0625,6.08333,6.10417,6.125,6.14583,6.16667,6.1875,6.20833,6.22916,6.25,6.27084,6.29167,6.3125,6.33333,6.35417,6.375,6.39583,6.41667,6.4375,6.45833,6.47917,6.5,6.52083,6.54167,6.5625,6.58333,6.60417,6.625,6.64583,6.66667,6.6875,6.70833,6.72916,6.75,6.77084,6.79167,6.8125,6.83333,6.85417,6.875,6.89583,6.91667,6.9375,6.95833,6.97917,7.0,7.02083,7.04167,7.0625,7.08333,7.10417,7.125,7.14583,7.16667,7.1875,7.20833,7.22917,7.25,7.27083,7.29167,7.3125,7.33333,7.35417,7.375,7.39583,7.41667,7.4375,7.45833,7.47917,7.5,7.52102,7.54237,7.56405,7.58605,7.60836,7.63096,7.65386,7.67704,7.70052,7.72427,7.74827,7.77252,7.79702,7.82174,7.84669,7.87185,7.89724,7.92282,7.9486,7.97455,8.00068,8.02697,8.05341,8.08,8.10674,8.13361,8.16059,8.1877,8.2149,8.2422,8.26958,8.29704,8.32457,8.35217,8.37981,8.4075,8.43523,8.46298,8.49074,8.51852,8.54629,8.57406,8.60181,8.62953,8.65722,8.68487,8.71246,8.74,8.76746,8.79484,8.82214,8.84934,8.87644,8.90343,8.9303,8.95704,8.98363,9.01007,9.03635,9.06248,9.08844,9.11421,9.1398,9.16519,9.19035,9.21529,9.24002,9.26451,9.28877,9.31277,9.33652,9.36,9.38318,9.40608,9.42868,9.45099,9.47298,9.49466,9.51602,9.53704,9.55768,9.57797,9.5979,9.61746,9.63665,9.65545,9.67385,9.69185,9.7094,9.72653,9.74323,9.75949,9.77531,9.79067,9.80557,9.82,9.8339,9.84731,9.86023,9.87263,9.88453,9.8959,9.90674,9.91704,9.92673,9.93587,9.94444,9.95244,9.95986,9.96668,9.9729,9.97852,9.98345,9.98776,9.99144,9.99447,9.99685,9.99857,9.99962,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0];
  // Each knot contains the 032 source frame reached at that scroll fraction.
  // Between knots we retime real frames; the model's eased travel comes from
  // the evaluated transform of the femoral stem, never a linear mm tween.
  const pathKnots=[[0,2180],[.10,2477],[.20,2513],[.35,2633],[.50,2753],
                   [.65,2873],[.80,2993],[.95,3337],[1,3350]];
  function remap(x,axis){
    const i=pathKnots.findIndex(k=>k[axis]>=x);
    if(i<0)return pathKnots.at(-1)[1-axis];
    if(i===0)return pathKnots[0][1-axis];
    const a=pathKnots[i-1],b=pathKnots[i];
    const t=(x-a[axis])/(b[axis]-a[axis]);
    return a[1-axis]+(b[1-axis]-a[1-axis])*t;
  }
  const marks=[
    [2180,'锁定','Lock'],[2360,'退钉','Out'],[2513,'透视','Inside'],
    [2633,'一圈','1 turn'],[2753,'两圈','2 turns'],[2873,'三圈','3 turns'],
    [2993,'四圈','4 turns'],[3350,'复锁','Relock']
  ];
  const steps=[
    [2193,'初始锁定','Initial lock'],
    [2269,'内层螺钉旋出','Inner screws out'],
    [2361,'膨胀螺钉旋出','M8 screws out'],
    [2477,'骑缝螺钉旋出','Locking screw out'],
    [2513,'套筒透视','Inside the sleeve'],
    [2632,'调整垫旋转','Collar rotation'],
    [2752,'已转一圈','One turn complete'],
    [2872,'已转两圈','Two turns complete'],
    [2992,'已转三圈','Three turns complete'],
    [3017,'四圈延长 10 mm','Four turns · 10 mm'],
    [3133,'骑缝螺钉回装','Locking screw in'],
    [3225,'膨胀螺钉回装','M8 screws in'],
    [3301,'内层螺钉回装','Inner screws in'],
    [3336,'套筒恢复显示','Sleeve restored'],
    [3350,'重新锁定','Relocked']
  ];
  const screen=$('#stepImage'), space=$('.mechanism'), ctx=screen.getContext('2d');
  const counter=$('#mm'), phase=$('#stepName'), playIcon=playback.querySelector('use');
  const playText=playback.querySelector('span');
  const position=f=>(f-first)/(last-first);
  const clamp=f=>Math.max(first,Math.min(last,Math.round(f)));
  const ticks=marks.map(([f],index)=>{
    const button=document.createElement('button');
    button.append(document.createElement('span'));
    button.dataset.frame=String(f);
    if(index>=3 && index<=6)button.dataset.turn=String(index-2);
    button.style.left=100*position(f)+'%';
    button.onclick=()=>direct(f);
    $('#ticks').append(button);
    return button;
  });
  let shown=first, goal=first, playing=false;
  let scrollOrigin=null, lastY=null, lastLabel='', active=-1;
  function playLabel(){
    playback.setAttribute('aria-pressed',String(playing));
    playIcon.setAttribute('href',playing?'#pause':'#play');
    playText.textContent=playing?tr('暂停','Pause'):shown===last?tr('重新播放','Replay'):tr('播放演示','Play');
  }
  function showFrameText(f) {
    const travel=displacement[f-first];
    // Preserve visible movement just off the end stops. F2992 is 9.99962 mm.
    const mm=travel.toFixed(travel>0 && (travel<.005 || travel>9.995 && travel<10) ? 4 : 2);
    counter.textContent=mm;
    const text=steps.find(p=>f<=p[0])[1+Number(en)];
    if(lastLabel!==text){
      lastLabel=text;
      phase.textContent=text;
      label(screen,text);
    }
    slider.setAttribute('aria-valuetext',text+' · '+mm+' mm');
    const n=f<=2193?0:f<=2477?1:f<2633?2:f<2753?3:f<2873?4:f<2993?5:f<=3017?6:7;
    if(active!==n){
      ticks.forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));
      active=n;
    }
  }
  function indicator(f){
    const p=position(f);
    if(+slider.value!==f)slider.value=f;
    slider.style.setProperty('--played','calc('+p*100+'% + '+(1-2*p)*9+'px)');
  }
  // The two web encodes carry the same 1171 source frames. Load only the
  // chosen backdrop. A local Blob permits reverse seeks without network waits.
  let decoder=null, clipURL='', pending=null, abort=null, inView=false;
  let generation=0, animation=0, timer=0, frameCallback=0, target=null, stepping=false;
  let prevStamp=0, fallbackStart=0, fallbackFrame=0;
  const studios = new Map();
  // A background WebKit tab can emit loadeddata before a video surface is
  // readable. Keep the product visible until a real, opaque frame is painted.
  let repaint=0, paintTries=0, startup=0, clockID=0;
  function restoreSurface(){
    clearTimeout(repaint);
    if(!decoder || target!==null || decoder.seeking || !inView || document.hidden)return;
    if(!playing || !screen.dataset.frame)drive();
  }
  document.addEventListener('visibilitychange',restoreSurface);
  window.addEventListener('pageshow',restoreSurface);
  function renderDecoded(f) {
    if(!decoder || decoder.readyState<2 || document.hidden)return;
    ctx.drawImage(decoder,0,0,screen.width,screen.height);
    if(!screen.dataset.frame && ctx.getImageData(2,2,1,1).data[3]===0){
      clearTimeout(repaint);
      if(!document.hidden){
        if(++paintTries>24){clipFailure(generation);return}
        repaint=setTimeout(()=>{
          if(!decoder || document.hidden || target!==null || screen.dataset.frame)return;
          if(!playing && paintTries%4===0){
            target=goal;
            decoder.currentTime=(goal-first+(paintTries%8 ? .4 : .15))/fps;
          }else restoreSurface();
        },80);
      }
      return;
    }
    paintTries=0;clearTimeout(repaint);clearTimeout(startup);
    space.removeAttribute('aria-busy');
    screen.dataset.frame=String(f);
    screen.dataset.studio=theme;
    $('#firstFrame').hidden=true;
    shown=f;
    if(playing && !stepping)goal=f;
    showFrameText(f);
    indicator(f);
    if(!playing)playLabel();
  }
  function stopClock(){
    ++clockID;
    cancelAnimationFrame(animation);
    clearTimeout(timer);
    if(decoder && frameCallback && decoder.cancelVideoFrameCallback)decoder.cancelVideoFrameCallback(frameCallback);
    animation=timer=frameCallback=0;
  }
  function pause(){
    if(playing){
      playing=false;
      stopClock();
      decoder?.pause();
      goal=shown;
      indicator(shown);
      if(target!==null)drive();
    }
    stepping=false;
    playLabel();
  }
  function cancelClip(){
    ++generation;clearTimeout(repaint);clearTimeout(startup);paintTries=0;
    abort?.abort();abort=null;pending=null;
    stopClock();
    if(decoder){
      decoder.oncanplay=decoder.onloadeddata=decoder.onseeked=decoder.onended=decoder.onerror=null;
      decoder.pause();decoder.removeAttribute('src');decoder.load();decoder=null;
    }
    if(clipURL)URL.revokeObjectURL(clipURL);
    clipURL='';target=null;stepping=false;
  }
  function switchStudio(){
    if(!decoder && !pending)return;
    cancelClip();
    // Hold the last decoded frame until the matching pose in the other
    // studio can replace it in one paint. Never expose an empty canvas.
    screen.removeAttribute('data-frame');
    if(inView || playing)loadClip();else space.removeAttribute('aria-busy');
  }
  function clipFailure(id) {
    if(id!==generation)return;
    studios.delete(theme);pause();cancelClip();space.removeAttribute('aria-busy');
    phase.textContent=tr('载入失败，点击播放重试','Tap play to retry');
    lastLabel='';
  }
  function loadClip(recovered=false){
    if(decoder || pending)return;
    const id=++generation;
    abort=new AbortController();
    const ctl=abort;
    space.setAttribute('aria-busy','true');
    const studio=theme;
    const download=studios.has(studio) ? Promise.resolve(studios.get(studio)) : fetchMotion();
    // Resume only the missing bytes on a stalled connection. The versioned URL
    // identifies one immutable file. A 200 response restarts from byte zero.
    async function fetchMotion(){
      const url=assetURL('media/'+studio+'.mp4');
      const pieces=[];
      let size=0,total=0;
      for(let attempt=0;attempt<3;attempt++){
        if(ctl.signal.aborted)throw Error('Cancelled');
        const request=new AbortController();
        const cancel=()=>request.abort();
        const timeout=attempt===0?4500:10000;
        let idle=setTimeout(cancel,timeout);
        ctl.signal.addEventListener('abort',cancel,{once:true});
        try{
          const headers=size?{Range:'bytes='+size+'-'}:{};
          const r=await fetch(url,{signal:request.signal,headers,referrerPolicy:'no-referrer',
            cache:attempt?'reload':'default'});
          if(r.status===206){
            const range=/^bytes (\d+)-\d+\/(\d+)$/.exec(r.headers.get('Content-Range')||'');
            if(!range || +range[1]!==size || (total && total!==+range[2]))throw Error('Inconsistent range');
            total=+range[2];
          }else if(r.status===200){
            pieces.length=0;size=0;total=Number(r.headers.get('Content-Length'))||0;
          }else throw Error('Unavailable');
          if(!r.body?.getReader)pieces.push(await r.blob());
          else{
            const reader=r.body.getReader();
            while(true){
              const {done,value}=await reader.read();
              if(done)break;
              pieces.push(value);size+=value.byteLength;
              clearTimeout(idle);idle=setTimeout(cancel,timeout);
            }
          }
          const clip=new Blob(pieces,{type:'video/mp4'});
          if(clip.size && (!total || clip.size===total))return clip;
          throw Error('Incomplete video');
        }catch(error){
          if(ctl.signal.aborted || attempt===2)throw error;
        }finally{
          clearTimeout(idle);ctl.signal.removeEventListener('abort',cancel);
        }
      }
    }
    pending=download.then(blob=>{
        if(id!==generation)return;
        studios.set(studio,blob);
        pending=null;
        const video=decoder=document.createElement('video');
        video.muted=true;video.defaultMuted=true;video.playsInline=true;video.preload='auto';
        const prime=()=>{
          if(video===decoder && !document.hidden && !screen.dataset.frame && !video.seeking)drive();
        };
        video.onloadeddata=video.oncanplay=prime;
        // A detached WebKit video sometimes misses its first ready event.
        // Unlock a completed seek, or reopen the cached clip once if needed.
        let checks=0;
        function ensureFirstFrame(){
          if(video!==decoder || screen.dataset.frame)return;
          if(!document.hidden && inView){
            if(!video.seeking && video.readyState>=2){
              target=null;
              prime();
              if(video!==decoder || screen.dataset.frame)return;
            }
            if(++checks>=6){
              if(recovered){clipFailure(id);return}
              cancelClip();loadClip(true);return;
            }
          }
          startup=setTimeout(ensureFirstFrame,500);
        }
        startup=setTimeout(ensureFirstFrame,500);
        video.onerror=()=>clipFailure(id);
        video.onseeked=()=>{
          if(video!==decoder || target===null)return;
          const f=target;target=null;
          if(f===goal || (f-shown)*(goal-f)>0)renderDecoded(f);
          if(f!==goal)drive();
          else if(playing){
            if(f===last)endRun();
            else if(!stepping)startRun();
          }
        };
        video.onended=()=>{if(playing && video===decoder && video.ended && target===null)endRun()};
        clipURL=URL.createObjectURL(blob);
        video.src=clipURL;
        video.load();
      }).catch(()=>clipFailure(id));
  }
  function endRun(){
    stopClock();playing=false;stepping=false;goal=last;
    decoder?.pause();
    renderDecoded(last);
    indicator(last);playLabel();rememberScroll();
  }
  function drive() {
    if(!decoder){loadClip();return}
    if(target!==null || decoder.readyState<1 || document.hidden)return;
    const at=clamp(first+Math.floor(decoder.currentTime*fps+.0001));
    if(at===goal && decoder.readyState>=2 && !decoder.seeking){
      renderDecoded(goal);
      if(playing && !stepping)startRun();
      return;
    }
    target=goal;
    decoder.currentTime=(target-first+.25)/fps;
  }
  function seek(f){
    goal=clamp(f);
    drive();
  }
  // Sync to decoded media time, including dropped presentation frames.
  function startRun(){
    if(!decoder || !playing || target!==null || stepping)return;
    const v=decoder;
    if(!v.paused && (frameCallback || animation))return;
    stopClock();prevStamp=-1;
    const epoch=clockID;
    let presentedAt=performance.now();
    const run=()=>{
      if(epoch!==clockID || !playing || v!==decoder || stepping)return;
      const t=v.currentTime;
      if((!v.requestVideoFrameCallback || performance.now()-presentedAt>100) && t!==prevStamp && v.readyState>=2 && !v.seeking){
        const f=clamp(first+Math.floor(t*fps+.0001));
        if(f>=shown && f!==shown)renderDecoded(f);
        prevStamp=t;
        if(f===last){endRun();return}
      }
      animation=requestAnimationFrame(run);
    };
    const present=(now,meta)=>{
      if(epoch!==clockID || v!==decoder || !playing || stepping)return;
      // Discard an old presentation that arrives just after a replay seek.
      if(v.seeking || Math.abs(v.currentTime-meta.mediaTime)>.25){
        frameCallback=v.requestVideoFrameCallback(present);return;
      }
      presentedAt=performance.now();
      const f=clamp(first+Math.round(meta.mediaTime*fps));
      if(f>shown && f<last)renderDecoded(f);
      if(f===last && v.currentTime*fps>=last-first-.5){endRun();return}
      frameCallback=v.requestVideoFrameCallback(present);
    };
    function stepRun(){
      if(epoch!==clockID || !playing || v!==decoder || !stepping)return;
      const f=clamp(fallbackFrame+(performance.now()-fallbackStart)*fps/1000);
      if(f!==goal && target===null)seek(f);
      if(playing && shown===last){endRun();return}
      if(playing)animation=requestAnimationFrame(stepRun);
    }
    function manualClock(){
      if(epoch!==clockID || !playing || v!==decoder || stepping)return;
      stopClock();v.pause();stepping=true;
      fallbackStart=performance.now();fallbackFrame=shown;
      stepRun();
    }
    const initial=v.currentTime;
    v.play().catch(manualClock);
    if(v.requestVideoFrameCallback)frameCallback=v.requestVideoFrameCallback(present);
    animation=requestAnimationFrame(run);
    timer=setTimeout(()=>{if(v===decoder && v.currentTime===initial)manualClock()},450);
  }

  function rememberScroll(){
    const r=track.getBoundingClientRect(), length=r.height-frame.offsetHeight;
    scrollOrigin=length>0 ? {p:Math.min(1,Math.max(0,-r.top/length)),progress:remap(goal,1)} : null;
    lastY=scrollY;
  }
  function direct(f){
    if(playing)pause();
    seek(f);
    rememberScroll();
  }
  slider.oninput=()=>direct(+slider.value);
  // Arrow keys can be repeated faster than WebKit presents a seek.
  slider.addEventListener('keydown',e=>{
    const step={ArrowRight:1,ArrowUp:1,ArrowDown:-1,ArrowLeft:-1,PageUp:30,PageDown:-30}[e.key];
    if(step===undefined)return;
    e.preventDefault();direct(goal+step);
  });
  slider.addEventListener('pointerdown',()=>{if(playing)pause()});
  playback.onclick=()=>{
    if(playing){pause();rememberScroll();return}
    playing=true;playLabel();seek(goal===last?first:goal);rememberScroll();
  };
  let drag=null;
  space.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0)return;
    drag={x:e.clientX,y:e.clientY,f:shown,id:e.pointerId,started:false};
    space.setPointerCapture(e.pointerId);
  });
  space.addEventListener('pointermove',e=>{
    if(!drag || drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x;
    if(!drag.started && (Math.abs(dx)<4 || Math.abs(dx)<Math.abs(e.clientY-drag.y)))return;
    drag.started=true;
    direct(drag.f+dx*(last-first)/slider.clientWidth);
  });
  space.addEventListener('lostpointercapture',()=>{drag=null});
  space.addEventListener('wheel',e=>{
    if(e.ctrlKey || Math.abs(e.deltaX)<=2*Math.abs(e.deltaY))return;
    e.preventDefault();
    direct(goal+e.deltaX*(e.deltaMode?14:1)*(last-first)/slider.clientWidth);
  },{passive:false});
  new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;
    if(inView){loadClip();restoreSurface()}else pause();
  },{rootMargin:'100% 0px'}).observe(track);
  // Begin the current clip after the visitor enters the product section.
  // Avoid using mobile data for an unopened page or a second unused studio.
  const network=navigator.connection;
  if(!network?.saveData && !['2g','slow-2g'].includes(network?.effectiveType)){
    const prepare=new IntersectionObserver(entries=>{
      if(!entries.some(e=>e.isIntersecting && e.intersectionRatio>=.05))return;
      prepare.disconnect();
      if(!document.hidden && !dialog.open)loadClip();
    },{threshold:.05});
    prepare.observe($('#views'));
  }
  // Native vertical scroll stays in charge, including inertial trackpad
  // events. A manual adjustment rebases the two remaining stretches around
  // the chosen pose. Mapping in scroll coordinates preserves the four turns.
  function scrollMotion(y){
    const initial=lastY===null;
    const previous=lastY;
    if(dialog.open || !initial && y===lastY)return;
    lastY=y;
    const r=track.getBoundingClientRect(), length=r.height-frame.offsetHeight;
    if(reduced.matches || length<1)return;
    if(r.bottom<=0 || r.top>=innerHeight){
      if(playing)pause();
      scrollOrigin=null;
      return;
    }
    const unit=x=>Math.min(1,Math.max(0,x));
    const p=unit(-r.top/length);
    if(playing){
      pause();
      scrollOrigin={p:unit(p-(y-previous)/length),progress:remap(shown,1)};
    }
    let cursor=p;
    if(scrollOrigin){
      const a=scrollOrigin;
      if(p===a.p)return;
      cursor=p<a.p ? a.progress*p/a.p : a.progress+(1-a.progress)*(p-a.p)/(1-a.p);
      if(p===0 || p===1)scrollOrigin=null;
    }
    // Snap within one physical scroll pixel of a true quarter-turn station.
    if(!scrollOrigin){
      const stop=pathKnots.find(([k])=>Math.abs(k-cursor)*length<=1.05);
      if(stop)cursor=stop[0];
    }
    const f=clamp(remap(cursor,0));
    if(f!==goal)seek(f);
  }
  // Changing language can reflow every section before the sticky frame.
  // Keep the same pose and viewport position without rebasing wheel input.
  function holdMotion(action){
    const before=track.getBoundingClientRect();
    const visible=before.top<=1 && before.bottom>=frame.offsetHeight-1;
    action();
    if(!visible || reduced.matches)return;
    const delta=track.getBoundingClientRect().top-before.top;
    if(Math.abs(delta)>.5)scrollBy({top:delta,behavior:'instant'});
    lastY=scrollY;
  }

  function sync() {
    const y=scrollY, edge=bar.offsetHeight+Math.min(innerHeight*.16,125);
    bar.classList.toggle('solid',y>24);
    const active=sections.filter(el=>el.getBoundingClientRect().top<=edge).pop() || sections[0];
    nav.forEach(a=>{
      if(a.hash==='#'+active.id)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
    $('#progress').style.transform='scaleX('+ Math.max(0,Math.min(1,y/Math.max(1,document.documentElement.scrollHeight-innerHeight))) +')';
    scrollMotion(y);
  }
  function requestSync(){sync()}
  addEventListener('scroll',requestSync,{passive:true});
  addEventListener('resize',requestSync);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  // Film and full-resolution viewing share a focus-trapped native dialog.

  const studyTabs=$('#studyTabs');
  // The catalogue order is also the keyboard, swipe and thumbnail order.
  const studies={
    crystal:['整机局部透视，仅延长机构的套筒透明，可见内部螺纹。','The complete assembly with just the sleeve shown transparent to reveal the threads.','套筒透视','Inside the sleeve'],
    complete:['锁定状态下的完整假体。','The complete prosthesis in the locked position.','完整装配','Full assembly'],
    mirror:['抛光股骨双髁与聚乙烯衬垫的曲面。','Polished femoral condyles beside the polyethylene insert.','双髁镜面抛光','Polished condyles'],
    stem:['锁定螺钉、滚花调整垫与髓针长槽。','Locking screws, knurled collar and the longitudinal flutes of the femoral stem.','延长机构与股骨髓针','Extension and stem'],
    hero:['从斜向观察完整假体，股骨髓针、关节和胫骨柄均在画面内。','The complete prosthesis from the femoral stem to the tibial stem.','假体全貌','Full assembly'],
    front:['整机正视图。','Anterior view of the complete prosthesis.','正视图','Front view'],
    back:['整机背视图。','Posterior view of the complete prosthesis.','背视图','Rear view'],
    side:['整机侧视图。','Side view of the complete prosthesis.','侧视图','Side view'],
    iso:['整机等轴测视图。','Isometric view of the complete prosthesis.','等轴测视图','Isometric view'],
    oblique:['整机斜向视图。','Oblique view of the complete prosthesis.','斜向视图','Oblique view'],
    joint:['镜面股骨双髁的曲面。','Curved surfaces of the polished femoral condyles.','股骨双髁','Femoral condyles'],
    insert:['股骨髁与胫骨平台托之间的聚乙烯衬垫。','Polyethylene insert between the femoral condyles and the tibial tray.','聚乙烯衬垫','Tibial insert'],
    tray:['胫骨平台托底面及防旋结构。','The underside of the tibial tray and its anti-rotation features.','胫骨平台托','Tibial tray'],
    collar:['调整垫外缘的滚花。','Knurling on the outer surface of the adjustment collar.','滚花调整垫','Knurled collar'],
    root:['股骨髓针根部的环形表面。','Annular surface at the base of the femoral stem.','股骨髓针根部','Stem base'],
    exploded:['锁定螺钉、套筒与调整垫的局部分解视图。','Exploded view of the locking screws, sleeve and adjustment collar.','锁定结构分解','Exploded view'],
    locked:['延长演示开始时的锁定位置。','The locked position at the beginning of the demonstration.','初始锁定','Initial lock'],
    inside:['透过套筒观察延长机构的内部螺纹。','Close-up of the threads inside the extension sleeve.','内部螺纹','Thread close-up'],
    extended:['股骨髓针轴向移动 10 mm 后的透明套筒与内部螺纹。','The transparent sleeve reveals the internal threads after 10 mm of axial travel.','解锁演示 · 延长 10 mm','Unlocked · 10 mm travel'],
    relock:['本段演示中，股骨髓针轴向移动 10 mm 后重新锁定。','The stem locked again after 10 mm of axial travel in this demonstration.','延长后复锁','Relocked']
  };
  const vertical=matchMedia('(max-aspect-ratio:4/5) and (orientation:portrait)');
  const complete=new Set(['front','back','side','iso','oblique','crystal','complete']);
  const fullSource=key=>photoDir()+(vertical.matches && complete.has(key)?'portrait/':'')+key+'.webp';
  vertical.addEventListener('change',()=>{
    if(!dialog.open || full.hidden || !complete.has(full.dataset.angle))return;
    full.classList.remove('big');
    showAsset(large,fullSource(full.dataset.angle));
    full.scrollTo(0,0);
  });
  const studyKeys=Object.keys(studies);
  const studyButtons=studyKeys.map(key=>{
    const button=document.createElement('button');
    button.type='button';
    button.dataset.study=key;
    button.tabIndex=-1;
    const thumbnail=new Image();
    thumbnail.loading='lazy';
    thumbnail.decoding='async';
    thumbnail.alt='';

    button.append(thumbnail);
    button.onclick=()=>showStudy(key);
    return button;
  });
  studyTabs.replaceChildren(...studyButtons);
  function openViewer(title,film,study=false) {
    pause();menu(false);
    studyTabs.hidden=!study;
    $('#studyControls').hidden=!study;
    dialog.classList.toggle('studies',study);
    $('#modalName').textContent=title;
    movie.hidden=!film;full.hidden=film;
    full.classList.remove('big');
    dialog.showModal();
    $('#closeViewer').focus({preventScroll:true});
  }
  function centerStudy() {
    if(!dialog.open || studyTabs.hidden) return;
    const current=studyButtons[studyKeys.indexOf(full.dataset.angle)];
    if(!current) return;
    const r=current.getBoundingClientRect(), rail=studyTabs.getBoundingClientRect();
    studyTabs.scrollLeft+=r.left-rail.left+(r.width-rail.width)/2;
  }
  new ResizeObserver(centerStudy).observe(studyTabs);
  function showStudy(key,focus=false) {
    const index=studyKeys.indexOf(key);
    if(index<0) return;
    full.classList.remove('big');
    full.dataset.angle=key;
    large.alt=studies[key][Number(en)];
    showAsset(large,fullSource(key));
    full.scrollTo(0,0);
    $('#studyCaption').textContent=studies[key][2+Number(en)];
    $('#studyCount').textContent=String(index+1).padStart(2,'0')+' / '+studyKeys.length;
    studyButtons.forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(i===index));
      button.tabIndex=i===index ? 0 : -1;
    });
    centerStudy();
    if(focus) studyButtons[index].focus({preventScroll:true});
  }
  // Fetch one small contact sheet per studio, without delaying the hero.
  // Individual thumbnails are kept as the network fallback.
  const strips=new Map();
  function fillStrip(){
    const studio=theme;
    if(!strips.has(studio)){
      const request=fetch(assetURL(studio+'/strip.json'),{credentials:'omit',referrerPolicy:'no-referrer'})
        .then(r=>{if(!r.ok)throw Error('Missing strip');return r.json()})
        .then(tiles=>{
          if(!studyKeys.every(key=>typeof tiles[key]==='string' && /^[A-Za-z0-9+/]+=*$/.test(tiles[key])))throw Error('Invalid strip');
          return tiles;
        })
        .catch(()=>{strips.delete(studio);return null});
      strips.set(studio,request);
    }
    strips.get(studio).then(tiles=>{
      if(theme!==studio)return;
      for(const b of studyButtons){
        const img=b.firstElementChild, key=b.dataset.study;
        const src=tiles?'data:image/webp;base64,'+tiles[key]:assetURL(studio+'/'+key+'-thumb.webp');
        if(img.getAttribute('src')!==src)img.src=src;
        img.dataset.studio=studio;
      }
    });
  }
  let needStrip=false;
  const nearStrip=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting)){
      needStrip=true;
      fillStrip();
      nearStrip.disconnect();
    }
  },{rootMargin:'60% 0px'});
  nearStrip.observe($('#views'));
  nearStrip.observe($('#photoEssay'));

  function openStudy(key) {
    needStrip=true;fillStrip();
    openViewer(tr('摄影图集','Studio gallery'),false,true);
    showStudy(key);
  }
  const assembly=$('#assemblyPhoto'), modes=all('[data-sleeve]');
  modes.forEach(b=>b.onclick=()=>{
    modes.forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
    assembly.dataset.photo=b.dataset.sleeve;
    assembly.setAttribute('aria-labelledby',b.id);
  });
  $('#studiesOpen').onclick=$('#allPhotos').onclick=()=>openStudy(assembly.dataset.photo);
  all('#photoEssay [data-photo]').forEach(b=>b.onclick=()=>openStudy(b.dataset.photo));
  function nextStudy(dir,focus=false) {
    const index=(studyKeys.indexOf(full.dataset.angle)+dir+studyKeys.length)%studyKeys.length;
    showStudy(studyKeys[index],focus);
  }
  $('#prevStudy').onclick=()=>nextStudy(-1);
  $('#nextStudy').onclick=()=>nextStudy(1);
  dialog.addEventListener('keydown',event=>{
    if(studyTabs.hidden || full.classList.contains('big') || event.metaKey || event.altKey || event.ctrlKey)return;
    const dir={ArrowLeft:-1,ArrowRight:1}[event.key];
    if(!dir)return;
    event.preventDefault();
    nextStudy(dir,true);
  });
  let studyStart=null;
  full.addEventListener('touchstart',e=>{
    const t=e.touches[0];
    studyStart=!studyTabs.hidden && !full.classList.contains('big') && e.touches.length===1
      ? {id:t.identifier,x:t.clientX,y:t.clientY} : null;
  },{passive:true});
  full.addEventListener('touchcancel',()=>{studyStart=null},{passive:true});
  full.addEventListener('touchend',e=>{
    const start=studyStart;
    studyStart=null;
    if(!start || e.touches.length || e.changedTouches[0].identifier!==start.id) return;
    const dx=e.changedTouches[0].clientX-start.x, dy=e.changedTouches[0].clientY-start.y;
    if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.45) {
      if(e.cancelable) e.preventDefault();
      nextStudy(dx<0?1:-1);
    }
  },{passive:false});
  all('[data-full]').forEach(b=>b.onclick=()=>{
    const key=b.dataset.full;
    showAsset(large,fullSource(key));
    large.alt=shots[key][Number(en)];
    full.dataset.angle=key;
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
    if(!full.classList.contains('big')) {
      if(!large.naturalWidth)return;
      const scale=Math.min(rect.width/large.naturalWidth,rect.height/large.naturalHeight);
      const x=.5+(e.clientX-rect.left-rect.width/2)/(scale*large.naturalWidth);
      const y=.5+(e.clientY-rect.top-rect.height/2)/(scale*large.naturalHeight);
      if(x>=0 && x<=1 && y>=0 && y<=1)enlarge(x,y);
    }
    else enlarge((e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height);
  };
  full.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();enlarge()}};
  // The fragment is read in this tab. It is never included in any media URL.
  const reviewKey = new URLSearchParams(location.hash.slice(1)).get('review');
  const internal=!!reviewKey;
  const startMovie=$('#startMovie'), loadingMovie=$('#movieStatus');
  const streams=new Map();
  let ticket=0, retryAction=null;
  function copyForEdition(el,zh,english){
    el.textContent=zh;el.dataset.en=english;
  }
  if(internal){
    copyForEdition($('.film .intro small'),'Teenage Dreams · Lazer Boomerang','Teenage Dreams · Lazer Boomerang');
    copyForEdition($('footer small'),'仅供内部评审，请勿对外转发有声链接。','Internal review only. Keep this link private.');
  }
  function loadReview(title){
    if(!streams.has(title)){
      const p=unlockMovie(title,reviewKey).then(blob=>URL.createObjectURL(blob))
        .catch(error=>{streams.delete(title);throw error});
      streams.set(title,p);
    }
    return streams.get(title);
  }
  startMovie.onclick=()=>retryAction?.();
  function watch(key) {
    const id=++ticket;
    const excerpt=key==='motion';
    const name='feature', path='media/feature.mp4';
    const title=excerpt?tr('延长机构 · 影片片段','Extension sequence'):tr('为成长预留空间','Room to Grow');
    openViewer(title,true);
    const current=()=>id===ticket && dialog.open && !movie.hidden;
    movie.poster=assetURL('art/sequence.jpg');
    function fail(){
      if(!current())return;
      loadingMovie.textContent=internal?tr('未能载入配乐，请检查网络和内审链接。','Check the connection and review link.'):tr('影片未能载入','Could not load the film');
      loadingMovie.hidden=false;
      startMovie.textContent=tr('重新载入','Retry');
      startMovie.hidden=false;
      retryAction=load;
    }
    function resume(){
      if(!current())return;
      loadingMovie.hidden=startMovie.hidden=true;
      movie.play().catch(()=>{
        if(!current())return;
        if(movie.error){fail();return}
        startMovie.textContent=tr('点击播放','Tap to play');
        startMovie.hidden=false;
        retryAction=resume;
      });
    }
    async function load(){
      startMovie.hidden=true;
      loadingMovie.hidden=false;
      loadingMovie.textContent=internal?tr('正在载入有声影片…','Loading film with sound…'):tr('正在载入影片…','Loading film…');
      movie.controls=false;
      try {
        const url=internal?await loadReview(name):assetURL(path);
        if(!current())return;
        movie.onerror=fail;
        movie.onplaying=()=>{startMovie.hidden=loadingMovie.hidden=true};
        movie.onloadedmetadata=()=>{if(excerpt)movie.currentTime=39.33};
        movie.ontimeupdate=()=>{
          if(excerpt && movie.currentTime>=58.84 && !movie.paused) {
            movie.pause();movie.ontimeupdate=null;
          }
        };
        movie.src=url;movie.controls=true;
        resume();
      }catch{fail()}
    }
    load();
  }

  all('[data-film]').forEach(b=>b.onclick=()=>watch(b.dataset.film));
  $('#closeViewer').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{
    ++ticket; movie.onplaying=null;retryAction=null;startMovie.hidden=loadingMovie.hidden=true;
    movie.onloadedmetadata=movie.ontimeupdate=movie.onerror=null;
    movie.pause();movie.removeAttribute('src');movie.load();
    full.classList.remove('big');

  });
  const localized=all('[data-en]').map(el=>[el,el.textContent]);
  const descriptions=all('[data-alt]').map(el=>[el,el.alt]);
  const labels=Object.entries({'.brand':'Chunli Medical','#menu':'Sections','#hamburger':'Sections','#viewsBar':'Product angles','.artbutton':'Enlarge the prosthesis','.zoom':'Enlarge','#slider':'Extension sequence','footer a':'Back to top','#closeViewer':'Close'}).flatMap(([selector,value])=>all(selector).map(el=>[el,el.getAttribute('aria-label'),value]));
  const toggle=$('#theme');
  function applyPalette() {
    const day=theme==='day';
    document.documentElement.dataset.theme=theme;
    $('meta[name="theme-color"]').content=day?'#eef1f4':'#080c10';
    const next=day?tr('切换至夜览','Switch to night mode'):tr('切换至日间','Switch to day mode');
    toggle.title=next;
    label(toggle,next);
    toggle.querySelector('span').textContent=day?tr('夜览','Night'):tr('日间','Day');
    all('[data-framed]').forEach(showFramed);
    all('[data-paper]').forEach(img=>showAsset(img,photoDir()+img.dataset.paper));
    changePhoto(overview,view,false);
    camera.syncCamera();
    showAsset($('.cinema img'),day?'day/tray.webp':'art/sequence.jpg');
    if(needStrip)fillStrip();
  }
  toggle.onclick=()=>holdMotion(()=>{
    menu(false);
    theme=theme==='day'?'night':'day';
    preload.clear();
    applyPalette();
    for(const group of nearby)warm(groups.get(group));
    switchStudio();
  });
  function refresh() {
    applyPalette();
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
      b.firstChild.textContent=marks[n][1+Number(en)];
      label(b,b.firstChild.textContent);
    });
    angle(view,false);fitting(pin);showFrameText(shown);playLabel();requestSync();
  }
  $('#language').onclick=()=>holdMotion(()=>{en=!en;menu(false);refresh()});
  compact.addEventListener('change',refresh);
  refresh();
  // Direct local review link. Normal visits open on the hero.
  if(location.hash==='#photos'){
    $('#views').scrollIntoView({behavior:'instant'});
    $('#studiesOpen').click();
  }
})();
