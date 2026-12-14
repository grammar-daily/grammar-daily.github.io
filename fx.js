/* Pointer effects: cards tilt toward the cursor with a soft glare, and main buttons lean toward it.
   Only runs with a mouse and when the visitor has not asked for less motion. */
(function(){
  'use strict';
  var mq=window.matchMedia;
  if(!mq||mq('(prefers-reduced-motion: reduce)').matches||!mq('(hover: hover) and (pointer: fine)').matches)return;
  var TILT='[data-tilt],.flip',MAG='[data-magnet]',MAX=9,raf=0,px=0,py=0,over=null,pulled=[];
  function rest(el){el.style.transition='transform .55s cubic-bezier(.2,.7,.2,1)';el.style.transform='';el.style.setProperty('--g','0');}
  function frame(){
    raf=0;
    if(over){
      var r=over.getBoundingClientRect(),nx=(px-r.left)/r.width-.5,ny=(py-r.top)/r.height-.5;
      over.style.transition='transform .08s linear';
      over.style.transform='perspective(1100px) rotateX('+(-ny*MAX).toFixed(2)+'deg) rotateY('+(nx*MAX).toFixed(2)+'deg)';
      over.style.setProperty('--mx',((nx+.5)*100).toFixed(1)+'%');
      over.style.setProperty('--my',((ny+.5)*100).toFixed(1)+'%');
      over.style.setProperty('--g','1');
    }
    var els=document.querySelectorAll(MAG),i,el,b,dx,dy,d;
    for(i=0;i<els.length;i++){
      el=els[i];b=el.getBoundingClientRect();
      dx=px-(b.left+b.width/2);dy=py-(b.top+b.height/2);d=Math.sqrt(dx*dx+dy*dy);
      if(d<110){el.style.transition='transform .12s linear';el.style.transform='translate('+(dx*.14).toFixed(1)+'px,'+(dy*.2).toFixed(1)+'px)';if(pulled.indexOf(el)<0)pulled.push(el);}
      else if(pulled.indexOf(el)>=0){el.style.transition='transform .5s cubic-bezier(.2,.7,.2,1)';el.style.transform='';pulled.splice(pulled.indexOf(el),1);}
    }
  }
  document.addEventListener('pointermove',function(e){
    if(document.documentElement.getAttribute('data-fx-tilt')==='off'){if(over){rest(over);over=null;}return;}
    px=e.clientX;py=e.clientY;
    var t=e.target&&e.target.closest?e.target.closest(TILT):null;
    if(t!==over){if(over)rest(over);over=t;}
    if(!raf)raf=requestAnimationFrame(frame);
  },{passive:true});
  document.addEventListener('pointerleave',function(){if(over){rest(over);over=null;}},true);
  document.addEventListener('scroll',function(){if(over){rest(over);over=null;}},{passive:true,capture:true});
})();
