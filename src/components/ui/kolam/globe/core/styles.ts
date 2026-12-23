/** Overlay CSS shared by the React component and the vanilla preview. Injected once. */
export const REGION_GLOBE_CSS = `
.rg-layer{position:absolute;inset:0;pointer-events:none}
.rg-group{position:absolute;inset:0;transition:opacity .24s ease-out}
.rg-group.cards{z-index:300}
.rg-group[data-hidden]{opacity:0}
.rg-marker{position:absolute;left:0;top:0;opacity:0;will-change:transform,opacity;display:grid;place-items:center;border-radius:50%;
  width:var(--s);height:var(--s);color:var(--c)}
.rg-marker.outline{background:var(--bg);border:1.5px solid var(--c);box-shadow:0 0 0 4px color-mix(in srgb,var(--c) 10%,transparent)}
.rg-marker.filled{background:var(--c);color:#fff;box-shadow:0 0 0 5px color-mix(in srgb,var(--c) 35%,transparent),0 0 0 10px color-mix(in srgb,var(--c) 14%,transparent),0 6px 24px color-mix(in srgb,var(--c) 45%,transparent)}
.rg-marker svg{width:50%;height:50%}
.rg-card{position:absolute;z-index:300;width:var(--w);padding:10px 12px;font-size:13px;line-height:1.35;color:var(--t);background:var(--bg);
  border:1px dashed var(--c);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);will-change:transform,opacity}
.rg-card::before,.rg-card::after,.rg-card>.rg-c1,.rg-card>.rg-c2{content:"";position:absolute;width:5px;height:5px;border:1px solid var(--c);background:var(--bg)}
.rg-card::before{left:-3px;top:-3px}.rg-card::after{right:-3px;top:-3px}
.rg-card>.rg-c1{left:-3px;bottom:-3px}.rg-card>.rg-c2{right:-3px;bottom:-3px}
.rg-card .rg-title{display:block;color:var(--c);font-weight:600;font-size:14px;margin-bottom:2px}
.rg-card .rg-body{color:var(--c)}
.rg-card.side{top:var(--top)}
.rg-card.left{left:var(--inset)}.rg-card.right{right:var(--inset)}
.rg-card.anchored{left:0;top:0;opacity:0}
@media (max-width:640px){.rg-card{font-size:12px}.rg-card.side{display:none}}
`;

let injected = false;
export function injectGlobeCss() {
  if (injected || typeof document === "undefined") return;
  injected = true;
  const s = document.createElement("style");
  s.setAttribute("data-globe", "");
  s.textContent = REGION_GLOBE_CSS;
  document.head.appendChild(s);
}
