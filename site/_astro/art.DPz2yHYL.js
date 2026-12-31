const ce=`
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
body.arcade main.wrap .stage.mini :is(#mini-next,#mini-extra){display:flex;width:100%;margin-top:16px;background:transparent;color:#354889;box-shadow:none;font-size:16px;min-height:40px;border:1px solid #b3bcd7}
body.arcade main.wrap .stage.mini #mini-extra{background:#d7f3eb;color:#085657;border-color:#90c6b6}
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
`,_=t=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+t+'"/></svg>',ue=t=>_("M3 9h4l5-4v14l-5-4H3z "+(t?"M16 9l6 6M22 9l-6 6":"M16 9q3 3 0 6M19 6q6 6 0 12"));function fe(t){const i=e=>document.querySelector(e),r=i(".stage"),a=document.createElement("style");a.textContent=ce,document.head.append(a),r.classList.add("mini");const o=i(".gamebar h1").textContent,d=r.dataset.i,m=(e,n)=>window.save?.("mini-"+d+"-"+e,n),x=e=>window.read?.("mini-"+d+"-"+e),f=window.read?.("mini-sound");let b=f==="off"||f!=="on"&&x("mute")===!0,u=null,s="live";i(".actions").innerHTML=`
    <span id="mini-score"></span>
    <button id="mini-restart" aria-label="Restart" title="Restart (R)">${_("M4 11a8 8 0 1 1 1 6M4 5v6h6")}</button>
    <button id="mini-mute"></button>
    <button id="mini-pause" aria-label="Pause" title="Pause (Esc)">${_("M8 5v14M16 5v14")}</button>`,i(".viewport").innerHTML=`
    <div id="mini-app" data-state="live">
      <div id="mini-field"><canvas id="mini-canvas" tabindex="0" aria-describedby="mini-hint"></canvas></div>
      <div id="mini-bar"><span id="mini-hint" role="status"></span><div id="mini-controls"></div></div>
      <div id="mini-modal" hidden><section role="dialog" aria-labelledby="mini-heading">
        <h2 id="mini-heading"></h2><p id="mini-detail"></p><span id="mini-best"></span>
        <div class="mini-row"><button id="mini-go">Resume</button><button id="mini-share">Share</button></div>
        <button id="mini-extra" hidden></button>
        <button id="mini-next" hidden></button><span role="status" id="mini-msg"></span>
      </section></div>
    </div>`;const L=i("#mini-app"),P=i("#mini-field"),l=i("#mini-canvas"),y=l.getContext("2d"),ee=i("#mini-modal"),q=i("#mini-controls"),V=i("#mini-hint"),ie=i("#mini-score"),R=i("#mini-go"),te=i("#mini-share"),T=i("#mini-mute"),j=i("#mini-pause"),B=i("#next"),W=i("#mini-next"),O=i("#mini-extra");B&&(W.textContent="Next game  ·  "+(B.dataset.name||"Play")+"  →",W.onclick=()=>B.click()),l.setAttribute("aria-label",o);const $=P.clientHeight>P.clientWidth,k=$?480:900,C=$?700:600;let h=null,S=0,G=0,D=0,ne=!1,p,ae="",J="";const z=new Set;function E(){if(!b)try{u??=new AudioContext,u.state==="suspended"&&u.resume().catch(()=>{})}catch{}}function X(){E(),ne||(ne=!0,window.markPlayed?.())}function pe(e=440,n=.1,c="sine",g=.07,v=e){if(!u||b||s==="paused")return;const w=u.createOscillator(),A=u.createGain(),M=u.currentTime;w.type=c,w.frequency.setValueAtTime(Math.max(1,e),M),w.frequency.exponentialRampToValueAtTime(Math.max(1,v),M+n),A.gain.setValueAtTime(1e-4,M),A.gain.linearRampToValueAtTime(g,M+.005),A.gain.exponentialRampToValueAtTime(1e-4,M+n),w.connect(A).connect(u.destination),w.start(M),w.stop(M+n+.01)}function oe(){T.innerHTML=ue(b),T.title=b?"Enable sound":"Mute",T.setAttribute("aria-label",T.title)}function re(...e){const n=JSON.stringify(e);n!==ae&&(ae=n,q.replaceChildren(...e.map((c,g)=>{const v=document.createElement("button");return v.type="button",v.textContent=c,v.onclick=()=>{s==="live"&&(X(),p.action?.(g),v.blur())},v})))}function Y(e,n,c="",g){ee.hidden=!1,i("#mini-heading").textContent=e,i("#mini-detail").textContent=n,i("#mini-best").textContent=c,i("#mini-msg").textContent="",te.hidden=s!=="over",O.hidden=!g,O.textContent=g?.label||"",O.onclick=g?()=>{s==="over"&&(E(),K(!1),g.start(()=>{s==="live"&&(cancelAnimationFrame(S),I(),s=L.dataset.state="over",Y(e,n,c,g),H())}))}:null,W.hidden=!B||s!=="over",R.textContent=s==="paused"?"Resume":"Try again",q.inert=l.inert=!0,j.hidden=!0,!i("dialog[open]")&&!document.hidden&&R.focus({preventScroll:!0})}function me(e,n,c,g){if(s!=="live")return;s=L.dataset.state="over",h=null,z.clear();const v=Number(x("best"))||0,w=Math.max(v,Number(c)||0);Number.isFinite(c)&&m("best",w),J=o+" — "+e+" "+n+" "+location.origin+location.pathname;const A=c>v?"New best!":"Best "+w;Y(e,n,Number.isFinite(c)?"Score "+c+"   ·   "+A:"",g),H()}const Q={w:k,h:C,portrait:$,tone:pe,buttons:re,end:me,get muted(){return b},audio:()=>b?null:u,score(e){ie.textContent!==String(e)&&(ie.textContent=e)},hint(e){V.textContent!==String(e)&&(V.textContent=e)}};let U=null;function H(){p&&(U=p.staticFrame?.(),y.save(),y.setTransform(l.width/k,0,0,l.height/C,0,0),y.clearRect(0,0,k,C),y.lineJoin=y.lineCap="round",p.draw(y),y.restore())}function se(){const e=Math.min(P.clientWidth/k,P.clientHeight/C);if(e<=0)return;const n=Math.min(2.25,e*(devicePixelRatio||1));l.width=Math.round(k*n),l.height=Math.round(C*n),l.style.width=k*e+"px",l.style.height=C*e+"px",H()}function de(e){if(!(s!=="live"||document.hidden)){for(D+=Math.min(.09,Math.max(0,(e-G)/1e3)),G=e;D>=1/120&&s==="live";)p.step?.(1/120),D-=1/120;(U==null||U!==p.staticFrame?.())&&H(),s==="live"&&(S=requestAnimationFrame(de))}}function I(){h!==null&&(h=null,p.cancel?.());for(const e of z)p.key?.(e,!1);z.clear()}function K(e){cancelAnimationFrame(S),I(),s=L.dataset.state="live",ee.hidden=!0,j.hidden=!1,q.inert=l.inert=!1,e?(Q.hint(""),Q.score(""),re(),p.reset()):p.resume?.(),D=0,G=performance.now(),se(),S=requestAnimationFrame(de)}function N(){s==="live"&&(cancelAnimationFrame(S),I(),s=L.dataset.state="paused",p.pause?.(),u?.suspend().catch(()=>{}),Y("Paused",V.textContent||o))}j.onclick=N,R.onclick=()=>{E(),K(s==="over")},i("#mini-restart").onclick=e=>{E(),K(!0),e.currentTarget.blur()},T.onclick=()=>{b=!b,window.save?.("mini-sound",b?"off":"on"),oe(),T.blur(),b?u?.suspend().catch(()=>{}):s==="live"&&E()},te.onclick=async()=>{const e=J;try{if(navigator.share){await navigator.share({title:o,text:e});return}}catch(c){if(c.name==="AbortError")return}let n=e;try{await navigator.clipboard.writeText(e),n="Copied!"}catch{}J===e&&(i("#mini-msg").textContent=n)};function Z(e){const n=l.getBoundingClientRect();return[(e.clientX-n.left)*k/n.width,(e.clientY-n.top)*C/n.height]}l.oncontextmenu=e=>e.preventDefault(),l.onpointerdown=e=>{h!==null||s!=="live"||e.button!==0||(e.preventDefault(),X(),h=e.pointerId,l.setPointerCapture(h),l.focus({preventScroll:!0}),p.down?.(...Z(e)))},l.onpointermove=e=>{h===e.pointerId&&p.move?.(...Z(e))},l.onpointerup=e=>{h===e.pointerId&&(h=null,p.up?.(...Z(e)))},l.onpointercancel=l.onlostpointercapture=e=>{h===e.pointerId&&I()},window.addEventListener("keydown",e=>{if(!(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||i("dialog[open]")||e.target.closest?.("input,textarea,select"))){if(e.code==="Escape"){e.repeat||(s==="paused"?R.click():N());return}if(e.code==="KeyR"){e.repeat||i("#mini-restart").click();return}if(!e.target.closest?.("button,a")){if(e.code==="Space"){e.preventDefault(),e.repeat||(s!=="live"?R:q.firstElementChild)?.click();return}s!=="live"||!p.key||!/^(Arrow|Key|Enter|Digit)/.test(e.code)||(e.preventDefault(),z.has(e.code)||(X(),z.add(e.code),p.key(e.code,!0)))}}}),window.addEventListener("keyup",e=>{z.delete(e.code)&&p.key?.(e.code,!1)});const le=new ResizeObserver(se);document.addEventListener("visibilitychange",()=>{document.hidden&&N()}),window.addEventListener("blur",N),window.addEventListener("pagehide",e=>{N(),e.persisted||(le.disconnect(),p.dispose?.(),u?.close().catch(()=>{}))}),p=t(Q),oe(),le.observe(P),K(!0)}function F(t,i,r,a,o){r&&(t.fillStyle=r,i?t.fill(i):t.fill()),a&&o>0&&(t.strokeStyle=a,t.lineWidth=o,i?t.stroke(i):t.stroke())}function ge(t,i,r,a,o,d,m=null,x=3,f=0){t.beginPath(),f&&t.roundRect?t.roundRect(i,r,a,o,f):t.rect(i,r,a,o),F(t,null,d,m,x)}function xe(t,i,r,a,o,d,m=null,x=3,f=0){t.beginPath(),t.ellipse(i,r,Math.abs(a),Math.abs(o),f,0,Math.PI*2),F(t,null,d,m,x)}function be(t,i,r,a,o,d=null,m=3){xe(t,i,r,a,a,o,d,m)}function he(t,i,r,a,o,d,m=3){t.beginPath(),t.moveTo(i,r),t.lineTo(a,o),F(t,null,null,d,m)}function ve(t,i,r,a=null,o=3){t.beginPath(),t.moveTo(i[0],i[1]);for(let d=2;d<i.length;d+=2)t.lineTo(i[d],i[d+1]);t.closePath(),F(t,null,r,a,o)}function we(t,i,r,a=null,o=3){F(t,typeof i=="string"?new Path2D(i):i,r,a,o)}function ye(t,i,r,a,o=24,d="#30213b",m="center",x=null,f=4){t.font="900 "+o+"px N, sans-serif",t.textBaseline="middle",t.textAlign=m,x&&(t.strokeStyle=x,t.lineWidth=f,t.strokeText(i,r,a)),t.fillStyle=d,t.fillText(i,r,a)}function ke(t,i,r,a,o,...d){const m=t.createLinearGradient(i,r,a,o);return d.forEach((x,f)=>m.addColorStop(f/(d.length-1),x)),m}export{he as a,we as b,be as c,ke as g,ye as l,fe as m,xe as o,ve as p,ge as r};
