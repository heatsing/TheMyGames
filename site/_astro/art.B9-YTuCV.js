const me=`
body.arcade main.wrap .stage.mini{--navy:#16213d;--accent:#ffda58;background:var(--navy)}
body.arcade main.wrap .stage.mini .gamebar{background:var(--navy);color:#fff9ec;gap:2px}
body.arcade main.wrap .stage.mini .gamebar h1{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:clamp(14px,3.8vw,20px)}
body.arcade main.wrap .stage.mini .gamebar .actions{gap:2px}
body.arcade main.wrap .stage.mini .gamebar .actions button{padding:0;min-width:0;width:36px;height:36px;box-shadow:none;border:none;color:inherit;margin:0}
#mini-score{margin-right:10px;font-size:clamp(14px,3.6vw,19px);letter-spacing:-.025em;color:var(--accent);font-variant-numeric:tabular-nums}
#mini-score:empty{display:none}
#mini-pause svg{stroke-width:4}
#mini-app{position:absolute;inset:0;isolation:isolate;display:flex;flex-direction:column;align-items:center;color:#fffaf2;background:var(--navy);font-weight:900;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
#mini-field{isolation:isolate;position:relative;flex:1 1 0;min-height:0;width:100%;display:grid;place-items:center;overflow:hidden;background:radial-gradient(ellipse at 50% 50%,var(--glow,#454a76),transparent 82%),repeating-linear-gradient(125deg,#ffffff06 0px 13px,transparent 13px 32px)}
body.arcade main .stage.mini #mini-canvas{display:block;position:absolute;touch-action:none;cursor:pointer;border-radius:10px;box-shadow:0 0 0 2px #08112b59,0 10px 60px #0b0a2361;max-width:100%;max-height:100%;-webkit-touch-callout:none;image-rendering:auto;outline:none}
body.arcade main .stage.mini #mini-canvas:active{cursor:grabbing}
#mini-bar{display:flex;flex-shrink:0;align-items:center;justify-content:center;gap:clamp(12px,2.4vw,32px);min-height:calc(52px + max(12px,env(safe-area-inset-bottom)));padding:9px max(10px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));width:100%}
#mini-hint{font:700 clamp(15px,1.45vw,20px)/1.25 N,sans-serif;text-wrap:balance}
#mini-controls,.mini-row{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:10px}
#mini-controls{flex:none}
#mini-controls:empty,#mini-hint:empty{display:none}
#mini-app button{display:inline-flex;justify-content:center;align-items:center;padding:7px clamp(12px,1.8vw,24px);border:0;border-radius:13px;min-height:43px;font:900 clamp(15px,1.6vw,19px)/1.1 N,sans-serif;letter-spacing:-.012em;color:#15213e;background:#fffaf1;box-shadow:0 4px #97aaca,0 6px #091332;margin:0;touch-action:manipulation}
#mini-app button:first-child{background:var(--accent);box-shadow:0 4px #da8a2d,0 6px #091332}
#mini-app button:active{translate:0 2px}
#mini-app button:hover{filter:brightness(1.08)}
#mini-app button:focus-visible{outline:3px solid #39dcff;outline-offset:4px}
#mini-modal{position:absolute;z-index:2;inset:0;display:flex;overflow:auto;background:#0d183168;padding:16px}
#mini-modal section{max-width:395px;width:100%;margin:auto;padding:23px clamp(16px,3vw,30px) 28px;background:#fffbee;border:3px solid #18223e;box-shadow:0 6px #d4c3af,0 9px #18223e,0 18px 45px #0c183844;color:#18223e;border-radius:26px}
#mini-modal h2{font:900 clamp(26px,4vw,36px)/1.08 N,sans-serif;letter-spacing:-.045em;margin:0}
#mini-modal p{font:700 17px/1.36 N,sans-serif;margin:10px 0 16px}
#mini-modal #mini-best:not(:empty){display:block;background:#d7f3eb;color:#0a5f60;padding:8px 12px;border-radius:12px;margin-bottom:16px}
body.arcade main.wrap .stage.mini #mini-next{display:flex;width:100%;margin-top:16px;background:transparent;color:#354889;box-shadow:none;font-size:16px;min-height:40px;border:1px solid #b3bcd7}
#mini-msg:not(:empty){display:block;font-size:14px;overflow-wrap:anywhere;margin-top:16px;user-select:text;-webkit-user-select:text}
#mini-app[data-state="over"] #mini-pause{visibility:hidden}
@media(max-width:660px) and (orientation:portrait){
 #mini-bar{flex-direction:column;gap:8px;padding-top:8px;min-height:calc(78px + max(12px,env(safe-area-inset-bottom)))}
 #mini-hint{font-size:15px}
 #mini-controls{max-width:100%;gap:8px}
 #mini-app button{font-size:15px;padding:7px 13px}
}
@media(max-width:540px){
 body.arcade main.wrap .stage.mini .gamebar :is(a,button),body.arcade main.wrap .stage.mini .gamebar .actions button{width:32px;height:36px;min-height:32px;flex-shrink:0}
 #mini-score{margin-right:3px;font-size:13px}
 body.arcade main.wrap .stage.mini .gamebar .actions{gap:0}
}
@media(max-width:410px){
 body.arcade main.wrap .stage.mini .gamebar h1{font-size:13px}
 body.arcade main.wrap .stage.mini .gamebar :is(a,button),body.arcade main.wrap .stage.mini .gamebar .actions button{width:30px}
 body.arcade main.wrap .stage.mini .gamebar svg{width:18px}
 #mini-app button{padding-inline:10px;font-size:14px}
}
@media(max-width:380px){
 body.arcade main.wrap .stage.mini .gamebar #next{display:grid}
 body.arcade main.wrap .stage.mini .gamebar h1{font-size:12px}
 body.arcade main.wrap .stage.mini .gamebar #mini-score{font-size:12px}
}
@media(max-width:354px){
 body.arcade main.wrap .stage.mini .gamebar h1{display:none}
 body.arcade main.wrap .stage.mini .gamebar .actions{margin-left:auto}
}
@media(max-height:480px){
 #mini-bar{min-height:35px;padding:5px 8px max(8px,env(safe-area-inset-bottom));gap:12px}
 #mini-hint{font-size:13px}
 #mini-app button{font-size:14px;min-height:32px;padding:4px 12px}
 #mini-modal section{padding:13px 16px 18px}
 #mini-modal h2{font-size:24px}
 #mini-modal p{margin:6px 0 10px;font-size:15px}
}
`,U=t=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+t+'"/></svg>',ce=t=>U("M3 9h4l5-4v14l-5-4H3z "+(t?"M16 9l6 6M22 9l-6 6":"M16 9q3 3 0 6M19 6q6 6 0 12"));function fe(t){const i=e=>document.querySelector(e),r=i(".stage"),n=document.createElement("style");n.textContent=me,document.head.append(n),r.classList.add("mini");const a=i(".gamebar h1").textContent,s=r.dataset.i,m=(e,o)=>window.save?.("mini-"+s+"-"+e,o),f=e=>window.read?.("mini-"+s+"-"+e),x=window.read?.("mini-sound");let g=x==="off"||x!=="on"&&f("mute")===!0,u=null,d="live";i(".actions").innerHTML=`
    <span id="mini-score"></span>
    <button id="mini-restart" aria-label="Restart" title="Restart (R)">${U("M4 11a8 8 0 1 1 1 6M4 5v6h6")}</button>
    <button id="mini-mute"></button>
    <button id="mini-pause" aria-label="Pause" title="Pause (Esc)">${U("M8 5v14M16 5v14")}</button>`,i(".viewport").innerHTML=`
    <div id="mini-app" data-state="live">
      <div id="mini-field"><canvas id="mini-canvas" tabindex="0" aria-describedby="mini-hint"></canvas></div>
      <div id="mini-bar"><span id="mini-hint" role="status"></span><div id="mini-controls"></div></div>
      <div id="mini-modal" hidden><section role="dialog" aria-labelledby="mini-heading">
        <h2 id="mini-heading"></h2><p id="mini-detail"></p><span id="mini-best"></span>
        <div class="mini-row"><button id="mini-go">Resume</button><button id="mini-share">Share</button></div>
        <button id="mini-next" hidden></button><span role="status" id="mini-msg"></span>
      </section></div>
    </div>`;const D=i("#mini-app"),A=i("#mini-field"),l=i("#mini-canvas"),w=l.getContext("2d"),Z=i("#mini-modal"),E=i("#mini-controls"),H=i("#mini-hint"),_=i("#mini-score"),P=i("#mini-go"),ee=i("#mini-share"),C=i("#mini-mute"),I=i("#mini-pause"),N=i("#next"),K=i("#mini-next");N&&(K.textContent="Next game  ·  "+(N.dataset.name||"Play")+"  →",K.onclick=()=>N.click()),l.setAttribute("aria-label",a);const V=A.clientHeight>A.clientWidth,y=V?480:900,k=V?700:600;let b=null,L=0,j=0,F=0,ie=!1,p,te="",W="";const T=new Set;function q(){if(!g)try{u??=new AudioContext,u.state==="suspended"&&u.resume().catch(()=>{})}catch{}}function O(){q(),ie||(ie=!0,window.markPlayed?.())}function le(e=440,o=.1,c="sine",z=.07,h=e){if(!u||g||d==="paused")return;const v=u.createOscillator(),B=u.createGain(),M=u.currentTime;v.type=c,v.frequency.setValueAtTime(Math.max(1,e),M),v.frequency.exponentialRampToValueAtTime(Math.max(1,h),M+o),B.gain.setValueAtTime(1e-4,M),B.gain.linearRampToValueAtTime(z,M+.005),B.gain.exponentialRampToValueAtTime(1e-4,M+o),v.connect(B).connect(u.destination),v.start(M),v.stop(M+o+.01)}function ne(){C.innerHTML=ce(g),C.title=g?"Enable sound":"Mute",C.setAttribute("aria-label",C.title)}function ae(...e){const o=JSON.stringify(e);o!==te&&(te=o,E.replaceChildren(...e.map((c,z)=>{const h=document.createElement("button");return h.type="button",h.textContent=c,h.onclick=()=>{d==="live"&&(O(),p.action?.(z),h.blur())},h})))}function oe(e,o,c=""){Z.hidden=!1,i("#mini-heading").textContent=e,i("#mini-detail").textContent=o,i("#mini-best").textContent=c,i("#mini-msg").textContent="",ee.hidden=d!=="over",K.hidden=!N||d!=="over",P.textContent=d==="paused"?"Resume":"Try again",E.inert=l.inert=!0,I.hidden=!0,!i("dialog[open]")&&!document.hidden&&P.focus({preventScroll:!0})}function pe(e,o,c){if(d!=="live")return;d=D.dataset.state="over",b=null,T.clear();const z=Number(f("best"))||0,h=Math.max(z,Number(c)||0);Number.isFinite(c)&&m("best",h),W=a+" — "+e+" "+o+" "+location.origin+location.pathname;const v=c>z?"New best!":"Best "+h;oe(e,o,Number.isFinite(c)?"Score "+c+"   ·   "+v:""),J()}const $={w:y,h:k,portrait:V,tone:le,buttons:ae,end:pe,get muted(){return g},audio:()=>g?null:u,score(e){_.textContent!==String(e)&&(_.textContent=e)},hint(e){H.textContent!==String(e)&&(H.textContent=e)}};let G=null;function J(){p&&(G=p.staticFrame?.(),w.save(),w.setTransform(l.width/y,0,0,l.height/k,0,0),w.clearRect(0,0,y,k),w.lineJoin=w.lineCap="round",p.draw(w),w.restore())}function re(){const e=Math.min(A.clientWidth/y,A.clientHeight/k);if(e<=0)return;const o=Math.min(2.25,e*(devicePixelRatio||1));l.width=Math.round(y*o),l.height=Math.round(k*o),l.style.width=y*e+"px",l.style.height=k*e+"px",J()}function se(e){if(!(d!=="live"||document.hidden)){for(F+=Math.min(.09,Math.max(0,(e-j)/1e3)),j=e;F>=1/120&&d==="live";)p.step?.(1/120),F-=1/120;(G==null||G!==p.staticFrame?.())&&J(),d==="live"&&(L=requestAnimationFrame(se))}}function X(){b!==null&&(b=null,p.cancel?.());for(const e of T)p.key?.(e,!1);T.clear()}function Y(e){cancelAnimationFrame(L),X(),d=D.dataset.state="live",Z.hidden=!0,I.hidden=!1,E.inert=l.inert=!1,e?($.hint(""),$.score(""),ae(),p.reset()):p.resume?.(),F=0,j=performance.now(),re(),L=requestAnimationFrame(se)}function R(){d==="live"&&(cancelAnimationFrame(L),X(),d=D.dataset.state="paused",p.pause?.(),u?.suspend().catch(()=>{}),oe("Paused",H.textContent||a))}I.onclick=R,P.onclick=()=>{q(),Y(d==="over")},i("#mini-restart").onclick=e=>{q(),Y(!0),e.currentTarget.blur()},C.onclick=()=>{g=!g,window.save?.("mini-sound",g?"off":"on"),ne(),C.blur(),g?u?.suspend().catch(()=>{}):d==="live"&&q()},ee.onclick=async()=>{const e=W;try{if(navigator.share){await navigator.share({title:a,text:e});return}}catch(c){if(c.name==="AbortError")return}let o=e;try{await navigator.clipboard.writeText(e),o="Copied!"}catch{}W===e&&(i("#mini-msg").textContent=o)};function Q(e){const o=l.getBoundingClientRect();return[(e.clientX-o.left)*y/o.width,(e.clientY-o.top)*k/o.height]}l.oncontextmenu=e=>e.preventDefault(),l.onpointerdown=e=>{b!==null||d!=="live"||e.button!==0||(e.preventDefault(),O(),b=e.pointerId,l.setPointerCapture(b),l.focus({preventScroll:!0}),p.down?.(...Q(e)))},l.onpointermove=e=>{b===e.pointerId&&p.move?.(...Q(e))},l.onpointerup=e=>{b===e.pointerId&&(b=null,p.up?.(...Q(e)))},l.onpointercancel=l.onlostpointercapture=e=>{b===e.pointerId&&X()},window.addEventListener("keydown",e=>{if(!(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||i("dialog[open]")||e.target.closest?.("input,textarea,select"))){if(e.code==="Escape"){e.repeat||(d==="paused"?P.click():R());return}if(e.code==="KeyR"){e.repeat||i("#mini-restart").click();return}if(!e.target.closest?.("button,a")){if(e.code==="Space"){e.preventDefault(),e.repeat||(d!=="live"?P:E.firstElementChild)?.click();return}d!=="live"||!p.key||!/^(Arrow|Key|Enter|Digit)/.test(e.code)||(e.preventDefault(),T.has(e.code)||(O(),T.add(e.code),p.key(e.code,!0)))}}}),window.addEventListener("keyup",e=>{T.delete(e.code)&&p.key?.(e.code,!1)});const de=new ResizeObserver(re);document.addEventListener("visibilitychange",()=>{document.hidden&&R()}),window.addEventListener("blur",R),window.addEventListener("pagehide",e=>{R(),e.persisted||(de.disconnect(),p.dispose?.(),u?.close().catch(()=>{}))}),p=t($),ne(),de.observe(A),Y(!0)}function S(t,i,r,n,a){r&&(t.fillStyle=r,i?t.fill(i):t.fill()),n&&a>0&&(t.strokeStyle=n,t.lineWidth=a,i?t.stroke(i):t.stroke())}function xe(t,i,r,n,a,s,m=null,f=3,x=0){t.beginPath(),x&&t.roundRect?t.roundRect(i,r,n,a,x):t.rect(i,r,n,a),S(t,null,s,m,f)}function ue(t,i,r,n,a,s,m=null,f=3,x=0){t.beginPath(),t.ellipse(i,r,Math.abs(n),Math.abs(a),x,0,Math.PI*2),S(t,null,s,m,f)}function ge(t,i,r,n,a,s=null,m=3){ue(t,i,r,n,n,a,s,m)}function be(t,i,r,n,a,s,m=3){t.beginPath(),t.moveTo(i,r),t.lineTo(n,a),S(t,null,null,s,m)}function he(t,i,r,n=null,a=3){t.beginPath(),t.moveTo(i[0],i[1]);for(let s=2;s<i.length;s+=2)t.lineTo(i[s],i[s+1]);t.closePath(),S(t,null,r,n,a)}function ve(t,i,r,n=null,a=3){S(t,typeof i=="string"?new Path2D(i):i,r,n,a)}function we(t,i,r,n,a=24,s="#30213b",m="center",f=null,x=4){t.font="900 "+a+"px N, sans-serif",t.textBaseline="middle",t.textAlign=m,f&&(t.strokeStyle=f,t.lineWidth=x,t.strokeText(i,r,n)),t.fillStyle=s,t.fillText(i,r,n)}function ye(t,i,r,n,a,...s){const m=t.createLinearGradient(i,r,n,a);return s.forEach((f,x)=>m.addColorStop(x/(s.length-1),f)),m}export{be as a,ve as b,ge as c,ye as g,we as l,fe as m,ue as o,he as p,xe as r};
