/* Visitor settings: theme and animation switches. Saved on this device only.
   Loaded first in every page so the chosen theme shows without a flash. */
(function(){
  'use strict';
  var K='grammar-daily-settings',d=document.documentElement,S={};
  try{var raw=JSON.parse(localStorage.getItem(K));if(raw&&typeof raw==='object'&&!Array.isArray(raw))S=raw;}catch(e){}
  var FX=['intro','scroll','turn','tilt'],COLORS={light:'#FBFBF9',dark:'#121416'};
  function apply(){
    var t=S.theme==='light'||S.theme==='dark'?S.theme:'';
    if(t)d.setAttribute('data-theme',t);else d.removeAttribute('data-theme');
    FX.forEach(function(k){if(S[k]===0)d.setAttribute('data-fx-'+k,'off');else d.removeAttribute('data-fx-'+k);});
    var m=document.querySelectorAll('meta[name="theme-color"]');
    for(var i=0;i<m.length;i++){
      if(!m[i].hasAttribute('data-orig'))m[i].setAttribute('data-orig',m[i].getAttribute('content')||'');
      m[i].setAttribute('content',t?COLORS[t]:m[i].getAttribute('data-orig'));
    }
  }
  function save(){try{localStorage.setItem(K,JSON.stringify(S));}catch(e){}}
  window.GDSettings={
    get:function(k){return S[k];},
    set:function(k,v){if(v===undefined||v===null||v==='auto')delete S[k];else S[k]=v;save();apply();},
    preset:function(name){
      FX.forEach(function(k){delete S[k];});
      if(name==='calm'){S.scroll=0;S.turn=0;S.tilt=0;}
      else if(name==='off'){FX.forEach(function(k){S[k]=0;});}
      save();apply();
    },
    current:function(){var off=FX.filter(function(k){return S[k]===0;}).length;
      return off===0?'full':(off===FX.length?'off':(off===3&&S.intro!==0?'calm':'custom'));},
    reset:function(){S={};save();apply();}
  };
  apply();
})();
