'use strict';
// Extend only clean studio edges outside the photograph. The zoomed view and
// original RGB stay untouched. No pixel reads are required for offline access.
(()=>{
  const $=s=>document.querySelector(s);
  const dialog=$('#viewer'), photo=$('#large'), full=$('#full');
  const motion=$('#stepImage'), frame=$('#extension .fixedFrame');
  function surround(parent,subject,isMotion){
    let plate=new Image();
    const canvas=document.createElement('canvas');
    canvas.className='studioBorder';
    canvas.setAttribute('aria-hidden','true');
    parent.prepend(canvas);
    const ctx=canvas.getContext('2d');
    let url='',rotated=false;
    function fit(){
      if(!plate.complete||!plate.naturalWidth||!url)return;
      const box=parent.getBoundingClientRect(), r=subject.getBoundingClientRect();
      if(!box.width||!box.height||!r.width||!r.height||(!isMotion&&!subject.naturalWidth))return;
      const scale=Math.min(1,980/Math.max(box.width,box.height));
      const W=canvas.width=Math.round(box.width*scale), H=canvas.height=Math.round(box.height*scale);
      const spin=!isMotion&&subject.style.transform.includes('rotate(-90deg)');
      const aspect=isMotion?16/9:spin?subject.naturalHeight/subject.naturalWidth:subject.naturalWidth/subject.naturalHeight;
      const w=Math.min(r.width,r.height*aspect)*scale,h=w/aspect;
      const tx=(r.x-box.x+r.width/2)*scale-w/2, ty=(r.y-box.y+r.height/2)*scale-h/2;
      let img=plate;
      if(rotated||spin){
        img=document.createElement('canvas');img.width=plate.height;img.height=plate.width;
        const c=img.getContext('2d');c.translate(0,img.height);c.rotate(-Math.PI/2);c.drawImage(plate,0,0);
      }
      const axis=(p,n,last,side)=>[[0,1,0,p],[0,side,p,n],[side-1,1,p+n,last-p-n]];
      for(const [sx,sw,x,dw] of axis(tx,w,W,img.width))
        for(const [sy,sh,y,dh] of axis(ty,h,H,img.height))
          if(dw>0&&dh>0)ctx.drawImage(img,sx,sy,sw,sh,x-.5,y-.5,dw+1,dh+1);
      if(isMotion){
        const field=ctx.createLinearGradient(0,0,0,H);
        field.addColorStop(0,'transparent');
        field.addColorStop(Math.min(.45,Math.max(.06,(ty+.21*h)/H)),'black');
        field.addColorStop(Math.max(.55,Math.min(.965,(ty+.88*h)/H)),'black');
        field.addColorStop(1,'transparent');
        ctx.globalCompositeOperation='destination-in';
        ctx.fillStyle=field;ctx.fillRect(0,0,W,H);
      }
      canvas.hidden=false;
    }
    function update(){
      const mode=document.documentElement.dataset.theme;
      const src=subject.dataset.asset||subject.getAttribute('src')||'';
      if(!isMotion&&(!dialog.open||!src.startsWith(mode+'/')||dialog.classList.contains('jointViewer')||full.hidden)){
        canvas.hidden=true;url='';return;
      }
      rotated=src.includes('/portrait/');
      const next=mode+'/studio/'+(isMotion?'extension.webp?v=r6-31a31e3099':src.split('/').pop());
      if(next===url){fit();return}
      canvas.hidden=true;url=next;
      plate=new Image();plate.onload=fit;plate.src=url;
    }
    const resize=new ResizeObserver(fit);resize.observe(subject);resize.observe(parent);
    if(isMotion){
      new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
      update();
    }else{
      full.addEventListener('load',e=>{if(e.target===subject)update()},true);
      full.addEventListener('platechange',e=>{
        resize.unobserve(subject);
        subject=e.detail.img;plate=e.detail.sky;
        rotated=e.detail.path.includes('/portrait/');
        url=document.documentElement.dataset.theme+'/studio/'+e.detail.path.split('/').pop();
        resize.observe(subject);fit();
      });
      // Align the matching empty plate with the displayed photo, including
      // the initial portrait crop, pinch gestures and drag-to-pan updates.
      let repaint=0;
      full.addEventListener('photochange',()=>{
        if(!repaint)repaint=requestAnimationFrame(()=>{repaint=0;update()});
      });
      dialog.addEventListener('close',()=>{url='';canvas.hidden=true});
      new MutationObserver(update).observe(dialog,{attributes:true,attributeFilter:['open']});
    }
  }
  surround(dialog,photo,false);
  surround(frame,motion,true);
})();
// Match the 3:2 camera plate exactly at the edge of the camera gate.
// The canvas is behind the content and contains no pixels from the implant.
(()=>{
 const host=document.querySelector('#joint .jointSticky'), gate=host.querySelector('.jointImage');
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 canvas.className='studioBorder';canvas.setAttribute('aria-hidden','true');host.prepend(canvas);
 const sky=new Image();
 function fit(){
   if(!sky.complete||!sky.naturalWidth)return;
   const {width:W,height:H}=host.getBoundingClientRect(),w=gate.offsetWidth,h=gate.offsetHeight;
   const pixel=Math.min(1,1440/W),width=Math.max(w,h*1.5),height=width/1.5;
   if(!W||!w||!H)return;
   const x=gate.offsetLeft+(w-width)*(w>=W*.95?.5:.12), y=gate.offsetTop+(h-height)*.5;
   canvas.width=Math.round(pixel*W);canvas.height=Math.round(pixel*H);
   ctx.scale(pixel,pixel);
   const axis=(p,n,last,len)=>[[0,1,0,p],[0,len,p,n],[len-1,1,p+n,last-p-n]];
   for(const [sx,sw,l,dw] of axis(x,width,W,sky.naturalWidth))
    for(const [sy,sh,t,dh] of axis(y,height,H,sky.naturalHeight))
     if(dw>0&&dh>0)ctx.drawImage(sky,sx,sy,sw,sh,l-.8,t-.8,dw+1.6,dh+1.6);
   ctx.globalCompositeOperation='destination-in';
   const horizontal=gate.offsetLeft>0;
   const gradient=ctx.createLinearGradient(0,0,horizontal?W:0,horizontal?0:H);
   if(horizontal){gradient.addColorStop(0,'transparent');gradient.addColorStop(Math.max(.1,gate.offsetLeft/W),'black')}
   else{gradient.addColorStop(Math.min(1,(gate.offsetTop+h)/H),'black');gradient.addColorStop(1,'transparent')}
   ctx.fillStyle=gradient;ctx.fillRect(0,0,W,H)
 }
 function sync(){sky.src=document.documentElement.dataset.theme+'/studio.webp?v=r6-31a31e3099'}
 sky.onload=fit;new ResizeObserver(fit).observe(gate);
 new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});sync()
})();
