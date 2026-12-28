const se=`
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
@media(max-width:374px){
 body.arcade main.wrap .stage.mini .gamebar #next{display:none}
}
@media(max-height:480px){
 #mini-bar{min-height:35px;padding:5px 8px max(8px,env(safe-area-inset-bottom));gap:12px}
 #mini-hint{font-size:13px}
 #mini-app button{font-size:14px;min-height:32px;padding:4px 12px}
 #mini-modal section{padding:13px 16px 18px}
 #mini-modal h2{font-size:24px}
 #mini-modal p{margin:6px 0 10px;font-size:15px}
}
`,J=t=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+t+'"/></svg>',le=t=>J("M3 9h4l5-4v14l-5-4H3z "+(t?"M16 9l6 6M22 9l-6 6":"M16 9q3 3 0 6M19 6q6 6 0 12"));function pe(t){const i=e=>document.querySelector(e),r=i(".stage"),n=document.createElement("style");n.textContent=se,document.head.append(n),r.classList.add("mini");const a=i(".gamebar h1").textContent,s=r.dataset.i,m=(e,o)=>window.save?.("mini-"+s+"-"+e,o),x=e=>window.read?.("mini-"+s+"-"+e);let l=x("mute")===!0,u=null,p="live";i(".actions").innerHTML=`
    <span id="mini-score"></span>
    <button id="mini-restart" aria-label="Restart" title="Restart (R)">${J("M4 11a8 8 0 1 1 1 6M4 5v6h6")}</button>
    <button id="mini-mute"></button>
    <button id="mini-pause" aria-label="Pause" title="Pause (Esc)">${J("M8 5v14M16 5v14")}</button>`,i(".viewport").innerHTML=`
    <div id="mini-app" data-state="live">
      <div id="mini-field"><canvas id="mini-canvas" tabindex="0" aria-describedby="mini-hint"></canvas></div>
      <div id="mini-bar"><span id="mini-hint" role="status"></span><div id="mini-controls"></div></div>
      <div id="mini-modal" hidden><section role="dialog" aria-labelledby="mini-heading">
        <h2 id="mini-heading"></h2><p id="mini-detail"></p><span id="mini-best"></span>
        <div class="mini-row"><button id="mini-go">Resume</button><button id="mini-share">Share</button></div>
        <span role="status" id="mini-msg"></span>
      </section></div>
    </div>`;const B=i("#mini-app"),z=i("#mini-field"),d=i("#mini-canvas"),h=d.getContext("2d"),X=i("#mini-modal"),E=i("#mini-controls"),F=i("#mini-hint"),Y=i("#mini-score"),A=i("#mini-go"),Q=i("#mini-share"),k=i("#mini-mute"),H=i("#mini-pause");d.setAttribute("aria-label",a);const I=z.clientHeight>z.clientWidth,b=I?480:900,v=I?700:600;let g=null,P=0,D=0,L=0,U=!1,c,Z="",K="";const M=new Set;function N(){if(!l)try{u??=new AudioContext,u.state==="suspended"&&u.resume().catch(()=>{})}catch{}}function V(){N(),U||(U=!0,window.markPlayed?.())}function oe(e=440,o=.1,f="sine",C=.07,w=e){if(!u||l||p==="paused")return;const T=u.createOscillator(),q=u.createGain(),y=u.currentTime;T.type=f,T.frequency.setValueAtTime(Math.max(1,e),y),T.frequency.exponentialRampToValueAtTime(Math.max(1,w),y+o),q.gain.setValueAtTime(1e-4,y),q.gain.linearRampToValueAtTime(C,y+.005),q.gain.exponentialRampToValueAtTime(1e-4,y+o),T.connect(q).connect(u.destination),T.start(y),T.stop(y+o+.01)}function _(){k.innerHTML=le(l),k.title=l?"Enable sound":"Mute",k.setAttribute("aria-label",k.title)}function ee(...e){const o=JSON.stringify(e);o!==Z&&(Z=o,E.replaceChildren(...e.map((f,C)=>{const w=document.createElement("button");return w.type="button",w.textContent=f,w.onclick=()=>{p==="live"&&(V(),c.action?.(C),w.blur())},w})))}function ie(e,o,f=""){X.hidden=!1,i("#mini-heading").textContent=e,i("#mini-detail").textContent=o,i("#mini-best").textContent=f,i("#mini-msg").textContent="",Q.hidden=p!=="over",A.textContent=p==="paused"?"Resume":"Try again",E.inert=d.inert=!0,H.hidden=!0,!i("dialog[open]")&&!document.hidden&&A.focus({preventScroll:!0})}function re(e,o,f){if(p!=="live")return;p=B.dataset.state="over",g=null,M.clear();const C=Math.max(Number(x("best"))||0,Number(f)||0);Number.isFinite(f)&&m("best",C),K=a+" — "+e+" "+o+" "+location.origin+location.pathname,ie(e,o,Number.isFinite(f)?"Score "+f+"   ·   Best "+C:""),j()}const W={w:b,h:v,portrait:I,tone:oe,buttons:ee,end:re,get muted(){return l},audio:()=>l?null:u,score(e){Y.textContent!==String(e)&&(Y.textContent=e)},hint(e){F.textContent!==String(e)&&(F.textContent=e)}};function j(){c&&(h.save(),h.setTransform(d.width/b,0,0,d.height/v,0,0),h.clearRect(0,0,b,v),h.lineJoin=h.lineCap="round",c.draw(h),h.restore())}function te(){const e=Math.min(z.clientWidth/b,z.clientHeight/v);if(e<=0)return;const o=Math.min(2.25,e*(devicePixelRatio||1));d.width=Math.round(b*o),d.height=Math.round(v*o),d.style.width=b*e+"px",d.style.height=v*e+"px",j()}function ne(e){if(!(p!=="live"||document.hidden)){for(L+=Math.min(.09,Math.max(0,(e-D)/1e3)),D=e;L>=1/120&&p==="live";)c.step?.(1/120),L-=1/120;j(),p==="live"&&(P=requestAnimationFrame(ne))}}function O(){g!==null&&(g=null,c.cancel?.());for(const e of M)c.key?.(e,!1);M.clear()}function $(e){cancelAnimationFrame(P),O(),p=B.dataset.state="live",X.hidden=!0,H.hidden=!1,E.inert=d.inert=!1,e?(W.hint(""),W.score(""),ee(),c.reset()):c.resume?.(),L=0,D=performance.now(),te(),P=requestAnimationFrame(ne)}function R(){p==="live"&&(cancelAnimationFrame(P),O(),p=B.dataset.state="paused",c.pause?.(),u?.suspend().catch(()=>{}),ie("Paused",F.textContent||a))}H.onclick=R,A.onclick=()=>{N(),$(p==="over")},i("#mini-restart").onclick=e=>{N(),$(!0),e.currentTarget.blur()},k.onclick=()=>{l=!l,m("mute",l),_(),k.blur(),l?u?.suspend().catch(()=>{}):p==="live"&&N()},Q.onclick=async()=>{const e=K;try{if(navigator.share){await navigator.share({title:a,text:e});return}}catch(f){if(f.name==="AbortError")return}let o=e;try{await navigator.clipboard.writeText(e),o="Copied!"}catch{}K===e&&(i("#mini-msg").textContent=o)};function G(e){const o=d.getBoundingClientRect();return[(e.clientX-o.left)*b/o.width,(e.clientY-o.top)*v/o.height]}d.oncontextmenu=e=>e.preventDefault(),d.onpointerdown=e=>{g!==null||p!=="live"||e.button!==0||(e.preventDefault(),V(),g=e.pointerId,d.setPointerCapture(g),d.focus({preventScroll:!0}),c.down?.(...G(e)))},d.onpointermove=e=>{g===e.pointerId&&c.move?.(...G(e))},d.onpointerup=e=>{g===e.pointerId&&(g=null,c.up?.(...G(e)))},d.onpointercancel=d.onlostpointercapture=e=>{g===e.pointerId&&O()},window.addEventListener("keydown",e=>{if(!(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||i("dialog[open]")||e.target.closest("input,textarea,select"))){if(e.code==="Escape"){e.repeat||(p==="paused"?A.click():R());return}if(e.code==="KeyR"){e.repeat||i("#mini-restart").click();return}if(!e.target.closest("button,a")){if(e.code==="Space"){e.preventDefault(),e.repeat||(p!=="live"?A:E.firstElementChild)?.click();return}p!=="live"||!c.key||!/^Arrow|^Key|^Enter/.test(e.code)||(e.preventDefault(),M.has(e.code)||(V(),M.add(e.code),c.key(e.code,!0)))}}}),window.addEventListener("keyup",e=>{M.delete(e.code)&&c.key?.(e.code,!1)});const ae=new ResizeObserver(te);document.addEventListener("visibilitychange",()=>{document.hidden&&R()}),window.addEventListener("blur",R),window.addEventListener("pagehide",e=>{R(),e.persisted||(ae.disconnect(),c.dispose?.(),u?.close().catch(()=>{}))}),c=t(W),_(),ae.observe(z),$(!0)}function S(t,i,r,n,a){r&&(t.fillStyle=r,i?t.fill(i):t.fill()),n&&a>0&&(t.strokeStyle=n,t.lineWidth=a,i?t.stroke(i):t.stroke())}function ce(t,i,r,n,a,s,m=null,x=3,l=0){t.beginPath(),l&&t.roundRect?t.roundRect(i,r,n,a,l):t.rect(i,r,n,a),S(t,null,s,m,x)}function de(t,i,r,n,a,s,m=null,x=3,l=0){t.beginPath(),t.ellipse(i,r,Math.abs(n),Math.abs(a),l,0,Math.PI*2),S(t,null,s,m,x)}function me(t,i,r,n,a,s=null,m=3){de(t,i,r,n,n,a,s,m)}function ue(t,i,r,n,a,s,m=3){t.beginPath(),t.moveTo(i,r),t.lineTo(n,a),S(t,null,null,s,m)}function fe(t,i,r,n=null,a=3){t.beginPath(),t.moveTo(i[0],i[1]);for(let s=2;s<i.length;s+=2)t.lineTo(i[s],i[s+1]);t.closePath(),S(t,null,r,n,a)}function xe(t,i,r,n=null,a=3){S(t,typeof i=="string"?new Path2D(i):i,r,n,a)}function ge(t,i,r,n,a=24,s="#30213b",m="center",x=null,l=4){t.font="900 "+a+"px N, sans-serif",t.textBaseline="middle",t.textAlign=m,x&&(t.strokeStyle=x,t.lineWidth=l,t.strokeText(i,r,n)),t.fillStyle=s,t.fillText(i,r,n)}function he(t,i,r,n,a,...s){const m=t.createLinearGradient(i,r,n,a);return s.forEach((x,l)=>m.addColorStop(l/(s.length-1),x)),m}export{ue as a,xe as b,me as c,he as g,ge as l,pe as m,de as o,fe as p,ce as r};
