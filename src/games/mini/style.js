export const styles=`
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
`
