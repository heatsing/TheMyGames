import{s as fe,a as ge}from"./sound.C-LRHxrW.js";function be(i,t,r){if(!Number.isFinite(i))return null;const n=x=>Number.isFinite(x)&&x>=0,o=n(t)?t:0,s=Array.isArray(r)?r.filter(n).slice(-4):[],u=s.length?i-s.at(-1):null;return{points:i,best:Math.max(i,o),record:i>o,delta:u,recent:[...s,i]}}function he(i,t,r,n,o){const s=n?" · Score "+n.points:"";return i+s+" — "+t+" "+r+" "+o}const ve=`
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
#mini-controls{flex:0 1 auto;max-width:100%}
#mini-hint{min-width:0;max-width:100%}
#mini-controls button{white-space:nowrap}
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
#mini-recent:not([hidden]){display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:5px;font-size:14px;color:#4b5373;margin:-7px 0 13px}
#mini-recent b{padding:3px 6px;background:#e4e8f4;border-radius:7px;font-variant-numeric:tabular-nums}
#mini-recent b:last-child{background:var(--accent);color:#18223e}
#mini-review{margin:-6px 0 14px;color:#344378;font-size:15px}
#mini-review summary{cursor:pointer;line-height:2.2;touch-action:manipulation}
#mini-review div{padding:5px 10px;background:#eef1fa;border-radius:12px}
#mini-review span{display:flex;justify-content:space-between;gap:8px;line-height:1.65}
#mini-review span.highlight{color:#08655b}
#mini-modal #mini-best{font-size:clamp(14px,3.4vw,16px);text-wrap:balance}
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
 #mini-modal{padding:7px 10px 14px}
 #mini-modal section{padding:11px 16px 13px;max-width:530px}
 #mini-modal #mini-best:not(:empty){padding:4px 8px;margin-bottom:10px}
 #mini-recent:not([hidden]){margin:0 0 8px}
 body.arcade main.wrap .stage.mini :is(#mini-next,#mini-extra){margin-top:9px;min-height:32px;font-size:14px}
 #mini-modal h2{font-size:24px}
 #mini-modal p{margin:6px 0 10px;font-size:15px}
}
`,ie=i=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+i+'"/></svg>',we=i=>ie("M3 9h4l5-4v14l-5-4H3z "+(i?"M16 9l6 6M22 9l-6 6":"M16 9q3 3 0 6M19 6q6 6 0 12"));function Ce(i){const t=e=>document.querySelector(e),r=t(".stage"),n=document.createElement("style");n.textContent=ve,document.head.append(n),r.classList.add("mini");const o=t(".gamebar h1").textContent,s=r.dataset.i,u=(e,a)=>window.save?.("mini-"+s+"-"+e,a),x=e=>window.read?.("mini-"+s+"-"+e),v=window.read?.("mini-sound");let w=!fe(v!=="off"&&(v==="on"||x("mute")!==!0)),g=null,l="live";t(".actions").innerHTML=`
    <span id="mini-score"></span>
    <button id="mini-restart" aria-label="Restart" title="Restart (R)">${ie("M4 11a8 8 0 1 1 1 6M4 5v6h6")}</button>
    <button id="mini-mute"></button>
    <button id="mini-pause" aria-label="Pause" title="Pause (Esc)">${ie("M8 5v14M16 5v14")}</button>`,t(".viewport").innerHTML=`
    <div id="mini-app" data-state="live">
      <div id="mini-field"><canvas id="mini-canvas" tabindex="0" aria-describedby="mini-hint"></canvas></div>
      <div id="mini-bar"><span id="mini-hint" role="status"></span><div id="mini-controls"></div></div>
      <div id="mini-modal" hidden><section role="dialog" aria-labelledby="mini-heading">
        <h2 id="mini-heading"></h2><p id="mini-detail"></p><span id="mini-best"></span>
        <div id="mini-recent" hidden></div>
        <details id="mini-review" hidden><summary></summary><div></div></details>
        <div class="mini-row"><button id="mini-go">Resume</button><button id="mini-share">Share</button></div>
        <button id="mini-extra" hidden></button>
        <button id="mini-next" hidden></button><span role="status" id="mini-msg"></span>
      </section></div>
    </div>`;const j=t("#mini-app"),A=t("#mini-field"),d=t("#mini-canvas"),C=d.getContext("2d"),W=t("#mini-modal"),B=t("#mini-controls"),O=t("#mini-hint"),ne=t("#mini-score"),R=t("#mini-go"),ae=t("#mini-share"),z=t("#mini-mute"),$=t("#mini-pause"),D=t("#next"),G=t("#mini-next"),J=t("#mini-extra");D&&(G.textContent="Next game  ·  "+(D.dataset.name||"Play")+"  →",G.onclick=()=>D.click()),d.setAttribute("aria-label",o);const X=A.clientHeight>A.clientWidth,M=X?480:900,T=X?700:600;let y=null,P=0,Y=0,H=0,oe=!1,c,re="",Q="";const S=new Set;function F(){if(!w)try{g??=new AudioContext,g.state==="suspended"&&g.resume().catch(()=>{})}catch{}}function U(){F(),oe||(oe=!0,window.markPlayed?.())}function me(e=440,a=.1,m="sine",p=.07,f=e){if(!g||w||l==="paused")return;const b=g.createOscillator(),k=g.createGain(),h=g.currentTime;b.type=m,b.frequency.setValueAtTime(Math.max(1,e),h),b.frequency.exponentialRampToValueAtTime(Math.max(1,f),h+a),k.gain.setValueAtTime(1e-4,h),k.gain.linearRampToValueAtTime(p,h+.005),k.gain.exponentialRampToValueAtTime(1e-4,h+a),b.connect(k).connect(g.destination),b.start(h),b.stop(h+a+.01)}function se(){z.innerHTML=we(w),z.title=w?"Enable sound":"Mute",z.setAttribute("aria-label",z.title)}function de(...e){const a=JSON.stringify(e);a!==re&&(re=a,B.replaceChildren(...e.map((m,p)=>{const f=document.createElement("button");return f.type="button",f.textContent=m,f.onclick=()=>{l==="live"&&(U(),c.action?.(p),f.blur())},f})))}function ue(e,a){const m=t("#mini-recent"),p=t("#mini-review"),f=t("#mini-best");if(f.textContent=e?"Score "+e.points+"   ·   "+(e.record?"New best!":"Best "+e.best):"",m.hidden=e?.delta==null,!m.hidden){const{delta:b}=e,k=b===0?"Tied":(b>0?"+":"")+b,h=document.createElement("span");h.textContent="Recent",m.title=k+" vs last round",m.replaceChildren(h,...e.recent.map(E=>{const N=document.createElement("b");return N.textContent=String(E),N})),f.textContent+="   ·   "+k+" vs last"}p.hidden=!a,p.open=!1,a&&(p.querySelector("summary").textContent=a.title,p.querySelector("div").replaceChildren(...a.rows.map(({label:b,value:k,highlight:h})=>{const E=document.createElement("span"),N=document.createElement("b");return E.textContent=b,N.textContent=k,h&&E.classList.add("highlight"),E.append(N),E})))}function Z(e,a,m,p){W.hidden=!1,t("#mini-heading").textContent=e,t("#mini-detail").textContent=a,ue(m,p?.review),W.scrollTop=0,t("#mini-msg").textContent="",ae.hidden=l!=="over",J.hidden=!p?.start,J.textContent=p?.label||"",J.onclick=p?.start?()=>{l==="over"&&(F(),V(!1),d.focus({preventScroll:!0}),p.start(()=>{l==="live"&&(cancelAnimationFrame(P),K(),l=j.dataset.state="over",Z(e,a,m,p),I())}))}:null,G.hidden=!D||l!=="over",R.textContent=l==="paused"?"Resume":"Try again",B.inert=d.inert=!0,$.hidden=!0,!t("dialog[open]")&&!document.hidden&&R.focus({preventScroll:!0})}function xe(e,a,m,p){if(l!=="live")return;l=j.dataset.state="over",y=null,S.clear();const f=be(m,x("best"),x("recent"));f&&(u("best",f.best),u("recent",f.recent)),Q=he(o,e,a,f,location.origin+location.pathname),Z(e,a,f,p),I()}const _={w:M,h:T,portrait:X,tone:me,buttons:de,end:xe,get muted(){return w},audio:()=>w?null:g,score(e){ne.textContent!==String(e)&&(ne.textContent=e)},hint(e){O.textContent!==String(e)&&(O.textContent=e)}};let ee=null;function I(){c&&(ee=c.staticFrame?.(),C.save(),C.setTransform(d.width/M,0,0,d.height/T,0,0),C.clearRect(0,0,M,T),C.lineJoin=C.lineCap="round",c.draw(C),C.restore())}function le(){const e=Math.min(A.clientWidth/M,A.clientHeight/T);if(e<=0)return;const a=Math.min(2.25,e*(devicePixelRatio||1)),m=Math.round(M*a),p=Math.round(T*a);(d.width!==m||d.height!==p)&&(d.width=m,d.height=p),d.style.width=M*e+"px",d.style.height=T*e+"px",I()}function ce(e){if(!(l!=="live"||document.hidden)){for(H+=Math.min(.09,Math.max(0,(e-Y)/1e3)),Y=e;H>=1/120&&l==="live";)c.step?.(1/120),H-=1/120;(ee==null||ee!==c.staticFrame?.())&&I(),l==="live"&&(P=requestAnimationFrame(ce))}}function K(){y!==null&&(y=null,c.cancel?.());for(const e of S)c.key?.(e,!1);S.clear()}function V(e){cancelAnimationFrame(P),K(),l=j.dataset.state="live",W.hidden=!0,$.hidden=!1,B.inert=d.inert=!1,e?(_.hint(""),_.score(""),de(),c.reset()):c.resume?.(),H=0,Y=performance.now(),le(),P=requestAnimationFrame(ce)}function L(){if(l!=="live")return;cancelAnimationFrame(P),K(),l=j.dataset.state="paused",c.pause?.(),g?.suspend().catch(()=>{}),Z("Paused",O.textContent||o);const e=x("best");Number.isFinite(e)&&(t("#mini-best").textContent="Personal best  ·  "+e)}$.onclick=L,R.onclick=()=>{F(),V(l==="over"),d.focus({preventScroll:!0})},t("#mini-restart").onclick=e=>{F(),V(!0),e.currentTarget.blur()},z.onclick=()=>{w=!w,ge(!w),window.save?.("mini-sound",w?"off":"on"),se(),z.blur(),w?g?.suspend().catch(()=>{}):l==="live"&&F()},ae.onclick=async()=>{const e=Q;try{if(navigator.share){await navigator.share({title:o,text:e});return}}catch(m){if(m.name==="AbortError")return}let a=e;try{await navigator.clipboard.writeText(e),a="Copied!"}catch{}Q===e&&(t("#mini-msg").textContent=a)};function te(e){const a=d.getBoundingClientRect();return[(e.clientX-a.left)*M/a.width,(e.clientY-a.top)*T/a.height]}d.oncontextmenu=e=>e.preventDefault(),d.onpointerdown=e=>{y!==null||l!=="live"||e.button!==0||(e.preventDefault(),U(),y=e.pointerId,d.setPointerCapture(y),d.focus({preventScroll:!0}),c.down?.(...te(e)))},d.onpointermove=e=>{y===e.pointerId&&c.move?.(...te(e))},d.onpointerup=e=>{y===e.pointerId&&(y=null,c.up?.(...te(e)))},d.onpointercancel=d.onlostpointercapture=e=>{y===e.pointerId&&K()},window.addEventListener("keydown",e=>{if(!(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||t("dialog[open]")||e.target.closest?.("input,textarea,select"))){if(e.code==="Escape"){e.repeat||(l==="paused"?R.click():L());return}if(e.code==="KeyR"){e.repeat||t("#mini-restart").click();return}if(!e.target.closest?.("button,a")){if(e.code==="Space"){e.preventDefault(),e.repeat||(l!=="live"?R:B.firstElementChild)?.click();return}l!=="live"||!c.key||(c.accepts?!c.accepts(e.code):!/^(Arrow|Key|Enter|Digit)/.test(e.code))||(e.preventDefault(),S.has(e.code)||(U(),S.add(e.code),c.key(e.code,!0)))}}}),window.addEventListener("keyup",e=>{S.delete(e.code)&&c.key?.(e.code,!1)});const pe=new ResizeObserver(le);document.addEventListener("visibilitychange",()=>{document.hidden&&L()}),window.addEventListener("blur",L),window.addEventListener("pagehide",e=>{L(),e.persisted||(pe.disconnect(),c.dispose?.(),g?.close().catch(()=>{}))}),c=i(_),se(),pe.observe(A),V(!0)}function q(i,t,r,n,o){r&&(i.fillStyle=r,t?i.fill(t):i.fill()),n&&o>0&&(i.strokeStyle=n,i.lineWidth=o,t?i.stroke(t):i.stroke())}function Me(i,t,r,n,o,s,u=null,x=3,v=0){i.beginPath(),v&&i.roundRect?i.roundRect(t,r,n,o,v):i.rect(t,r,n,o),q(i,null,s,u,x)}function ye(i,t,r,n,o,s,u=null,x=3,v=0){i.beginPath(),i.ellipse(t,r,Math.abs(n),Math.abs(o),v,0,Math.PI*2),q(i,null,s,u,x)}function Te(i,t,r,n,o,s=null,u=3){ye(i,t,r,n,n,o,s,u)}function ze(i,t,r,n,o,s,u=3){i.beginPath(),i.moveTo(t,r),i.lineTo(n,o),q(i,null,null,s,u)}function Se(i,t,r,n=null,o=3){i.beginPath(),i.moveTo(t[0],t[1]);for(let s=2;s<t.length;s+=2)i.lineTo(t[s],t[s+1]);i.closePath(),q(i,null,r,n,o)}function Ee(i,t,r,n=null,o=3){q(i,typeof t=="string"?new Path2D(t):t,r,n,o)}function Ae(i,t,r,n,o=24,s="#30213b",u="center",x=null,v=4){i.font="900 "+o+"px N, sans-serif",i.textBaseline="middle",i.textAlign=u,x&&(i.strokeStyle=x,i.lineWidth=v,i.strokeText(t,r,n)),i.fillStyle=s,i.fillText(t,r,n)}function Re(i,t,r,n,o,...s){const u=i.createLinearGradient(t,r,n,o);return s.forEach((x,v)=>u.addColorStop(v/(s.length-1),x)),u}export{ze as a,Ee as b,Te as c,Re as g,Ae as l,Ce as m,ye as o,Se as p,Me as r};
