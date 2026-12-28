const le=`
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
`,Y=t=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+t+'"/></svg>',pe=t=>Y("M3 9h4l5-4v14l-5-4H3z "+(t?"M16 9l6 6M22 9l-6 6":"M16 9q3 3 0 6M19 6q6 6 0 12"));function ce(t){const i=e=>document.querySelector(e),r=i(".stage"),n=document.createElement("style");n.textContent=le,document.head.append(n),r.classList.add("mini");const a=i(".gamebar h1").textContent,s=r.dataset.i,c=(e,o)=>window.save?.("mini-"+s+"-"+e,o),f=e=>window.read?.("mini-"+s+"-"+e);let d=f("mute")===!0,u=null,l="live";i(".actions").innerHTML=`
    <span id="mini-score"></span>
    <button id="mini-restart" aria-label="Restart" title="Restart (R)">${Y("M4 11a8 8 0 1 1 1 6M4 5v6h6")}</button>
    <button id="mini-mute"></button>
    <button id="mini-pause" aria-label="Pause" title="Pause (Esc)">${Y("M8 5v14M16 5v14")}</button>`,i(".viewport").innerHTML=`
    <div id="mini-app" data-state="live">
      <div id="mini-field"><canvas id="mini-canvas" tabindex="0" aria-describedby="mini-hint"></canvas></div>
      <div id="mini-bar"><span id="mini-hint" role="status"></span><div id="mini-controls"></div></div>
      <div id="mini-modal" hidden><section role="dialog" aria-labelledby="mini-heading">
        <h2 id="mini-heading"></h2><p id="mini-detail"></p><span id="mini-best"></span>
        <div class="mini-row"><button id="mini-go">Resume</button><button id="mini-share">Share</button></div>
        <button id="mini-next" hidden></button><span role="status" id="mini-msg"></span>
      </section></div>
    </div>`;const D=i("#mini-app"),z=i("#mini-field"),p=i("#mini-canvas"),b=p.getContext("2d"),Q=i("#mini-modal"),S=i("#mini-controls"),F=i("#mini-hint"),U=i("#mini-score"),A=i("#mini-go"),Z=i("#mini-share"),k=i("#mini-mute"),H=i("#mini-pause"),E=i("#next"),I=i("#mini-next");E&&(I.textContent="Next game  ·  "+(E.dataset.name||"Play")+"  →",I.onclick=()=>E.click()),p.setAttribute("aria-label",a);const K=z.clientHeight>z.clientWidth,h=K?480:900,v=K?700:600;let g=null,N=0,V=0,L=0,_=!1,m,ee="",j="";const M=new Set;function q(){if(!d)try{u??=new AudioContext,u.state==="suspended"&&u.resume().catch(()=>{})}catch{}}function W(){q(),_||(_=!0,window.markPlayed?.())}function se(e=440,o=.1,x="sine",C=.07,w=e){if(!u||d||l==="paused")return;const T=u.createOscillator(),B=u.createGain(),y=u.currentTime;T.type=x,T.frequency.setValueAtTime(Math.max(1,e),y),T.frequency.exponentialRampToValueAtTime(Math.max(1,w),y+o),B.gain.setValueAtTime(1e-4,y),B.gain.linearRampToValueAtTime(C,y+.005),B.gain.exponentialRampToValueAtTime(1e-4,y+o),T.connect(B).connect(u.destination),T.start(y),T.stop(y+o+.01)}function ie(){k.innerHTML=pe(d),k.title=d?"Enable sound":"Mute",k.setAttribute("aria-label",k.title)}function te(...e){const o=JSON.stringify(e);o!==ee&&(ee=o,S.replaceChildren(...e.map((x,C)=>{const w=document.createElement("button");return w.type="button",w.textContent=x,w.onclick=()=>{l==="live"&&(W(),m.action?.(C),w.blur())},w})))}function ne(e,o,x=""){Q.hidden=!1,i("#mini-heading").textContent=e,i("#mini-detail").textContent=o,i("#mini-best").textContent=x,i("#mini-msg").textContent="",Z.hidden=l!=="over",I.hidden=!E||l!=="over",A.textContent=l==="paused"?"Resume":"Try again",S.inert=p.inert=!0,H.hidden=!0,!i("dialog[open]")&&!document.hidden&&A.focus({preventScroll:!0})}function de(e,o,x){if(l!=="live")return;l=D.dataset.state="over",g=null,M.clear();const C=Math.max(Number(f("best"))||0,Number(x)||0);Number.isFinite(x)&&c("best",C),j=a+" — "+e+" "+o+" "+location.origin+location.pathname,ne(e,o,Number.isFinite(x)?"Score "+x+"   ·   Best "+C:""),$()}const O={w:h,h:v,portrait:K,tone:se,buttons:te,end:de,get muted(){return d},audio:()=>d?null:u,score(e){U.textContent!==String(e)&&(U.textContent=e)},hint(e){F.textContent!==String(e)&&(F.textContent=e)}};function $(){m&&(b.save(),b.setTransform(p.width/h,0,0,p.height/v,0,0),b.clearRect(0,0,h,v),b.lineJoin=b.lineCap="round",m.draw(b),b.restore())}function ae(){const e=Math.min(z.clientWidth/h,z.clientHeight/v);if(e<=0)return;const o=Math.min(2.25,e*(devicePixelRatio||1));p.width=Math.round(h*o),p.height=Math.round(v*o),p.style.width=h*e+"px",p.style.height=v*e+"px",$()}function oe(e){if(!(l!=="live"||document.hidden)){for(L+=Math.min(.09,Math.max(0,(e-V)/1e3)),V=e;L>=1/120&&l==="live";)m.step?.(1/120),L-=1/120;$(),l==="live"&&(N=requestAnimationFrame(oe))}}function G(){g!==null&&(g=null,m.cancel?.());for(const e of M)m.key?.(e,!1);M.clear()}function J(e){cancelAnimationFrame(N),G(),l=D.dataset.state="live",Q.hidden=!0,H.hidden=!1,S.inert=p.inert=!1,e?(O.hint(""),O.score(""),te(),m.reset()):m.resume?.(),L=0,V=performance.now(),ae(),N=requestAnimationFrame(oe)}function P(){l==="live"&&(cancelAnimationFrame(N),G(),l=D.dataset.state="paused",m.pause?.(),u?.suspend().catch(()=>{}),ne("Paused",F.textContent||a))}H.onclick=P,A.onclick=()=>{q(),J(l==="over")},i("#mini-restart").onclick=e=>{q(),J(!0),e.currentTarget.blur()},k.onclick=()=>{d=!d,c("mute",d),ie(),k.blur(),d?u?.suspend().catch(()=>{}):l==="live"&&q()},Z.onclick=async()=>{const e=j;try{if(navigator.share){await navigator.share({title:a,text:e});return}}catch(x){if(x.name==="AbortError")return}let o=e;try{await navigator.clipboard.writeText(e),o="Copied!"}catch{}j===e&&(i("#mini-msg").textContent=o)};function X(e){const o=p.getBoundingClientRect();return[(e.clientX-o.left)*h/o.width,(e.clientY-o.top)*v/o.height]}p.oncontextmenu=e=>e.preventDefault(),p.onpointerdown=e=>{g!==null||l!=="live"||e.button!==0||(e.preventDefault(),W(),g=e.pointerId,p.setPointerCapture(g),p.focus({preventScroll:!0}),m.down?.(...X(e)))},p.onpointermove=e=>{g===e.pointerId&&m.move?.(...X(e))},p.onpointerup=e=>{g===e.pointerId&&(g=null,m.up?.(...X(e)))},p.onpointercancel=p.onlostpointercapture=e=>{g===e.pointerId&&G()},window.addEventListener("keydown",e=>{if(!(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||i("dialog[open]")||e.target.closest?.("input,textarea,select"))){if(e.code==="Escape"){e.repeat||(l==="paused"?A.click():P());return}if(e.code==="KeyR"){e.repeat||i("#mini-restart").click();return}if(!e.target.closest?.("button,a")){if(e.code==="Space"){e.preventDefault(),e.repeat||(l!=="live"?A:S.firstElementChild)?.click();return}l!=="live"||!m.key||!/^(Arrow|Key|Enter|Digit)/.test(e.code)||(e.preventDefault(),M.has(e.code)||(W(),M.add(e.code),m.key(e.code,!0)))}}}),window.addEventListener("keyup",e=>{M.delete(e.code)&&m.key?.(e.code,!1)});const re=new ResizeObserver(ae);document.addEventListener("visibilitychange",()=>{document.hidden&&P()}),window.addEventListener("blur",P),window.addEventListener("pagehide",e=>{P(),e.persisted||(re.disconnect(),m.dispose?.(),u?.close().catch(()=>{}))}),m=t(O),ie(),re.observe(z),J(!0)}function R(t,i,r,n,a){r&&(t.fillStyle=r,i?t.fill(i):t.fill()),n&&a>0&&(t.strokeStyle=n,t.lineWidth=a,i?t.stroke(i):t.stroke())}function ue(t,i,r,n,a,s,c=null,f=3,d=0){t.beginPath(),d&&t.roundRect?t.roundRect(i,r,n,a,d):t.rect(i,r,n,a),R(t,null,s,c,f)}function me(t,i,r,n,a,s,c=null,f=3,d=0){t.beginPath(),t.ellipse(i,r,Math.abs(n),Math.abs(a),d,0,Math.PI*2),R(t,null,s,c,f)}function xe(t,i,r,n,a,s=null,c=3){me(t,i,r,n,n,a,s,c)}function fe(t,i,r,n,a,s,c=3){t.beginPath(),t.moveTo(i,r),t.lineTo(n,a),R(t,null,null,s,c)}function ge(t,i,r,n=null,a=3){t.beginPath(),t.moveTo(i[0],i[1]);for(let s=2;s<i.length;s+=2)t.lineTo(i[s],i[s+1]);t.closePath(),R(t,null,r,n,a)}function be(t,i,r,n=null,a=3){R(t,typeof i=="string"?new Path2D(i):i,r,n,a)}function he(t,i,r,n,a=24,s="#30213b",c="center",f=null,d=4){t.font="900 "+a+"px N, sans-serif",t.textBaseline="middle",t.textAlign=c,f&&(t.strokeStyle=f,t.lineWidth=d,t.strokeText(i,r,n)),t.fillStyle=s,t.fillText(i,r,n)}function ve(t,i,r,n,a,...s){const c=t.createLinearGradient(i,r,n,a);return s.forEach((f,d)=>c.addColorStop(d/(s.length-1),f)),c}export{fe as a,be as b,xe as c,ve as g,he as l,ce as m,me as o,ge as p,ue as r};
