/**
 * The Dabbasa stapler, drawn once and used in the welcome screen and the "ready" window.
 * Static markup only. The .arm group is what the CSS moves; .hero-page is the sheet in its mouth.
 */
export const STAPLER = `<svg viewBox="0 0 640 440" aria-hidden="true" class="stapler">
<g transform="rotate(7 170 250)"><rect x="96" y="86" width="190" height="262" rx="12" fill="#FFC629"/></g>
<g class="hero-page"><g transform="rotate(-9 170 250)"><rect x="60" y="70" width="222" height="290" rx="14" fill="#fff"/><rect x="82" y="92" width="178" height="168" rx="8" fill="#BFE4FF"/><circle cx="134" cy="140" r="20" fill="#FFC629"/><path d="M82 260v-40l48-44 42 38 44-56 44 46v56z" fill="#1B1F3B"/><rect x="82" y="284" width="130" height="16" rx="8" fill="#C9CEDA"/><rect x="82" y="314" width="86" height="16" rx="8" fill="#C9CEDA"/></g></g>
<path d="M210 372h362a30 30 0 0 1 30 30v6a16 16 0 0 1-16 16H210a26 26 0 0 1 0-52z" fill="#1B1F3B"/>
<path d="M506 262h72v124h-72z" fill="#1B1F3B"/>
<g class="arm"><g transform="rotate(15 552 300)"><path d="M224 268h330v24a12 12 0 0 1-12 12H246a22 22 0 0 1-22-22z" fill="#AEB6C8" class="edge"/><path d="M250 148h254a92 92 0 0 1 92 92v20a18 18 0 0 1-18 18H240a52 52 0 0 1-52-52v-16a62 62 0 0 1 62-62z" class="body edge"/><circle cx="268" cy="212" r="23" class="eye"/><circle cx="276" cy="204" r="7" fill="#fff"/></g></g>
</svg>`;

export function mountStaplers(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>('[data-stapler]').forEach((el) => {
    el.innerHTML = STAPLER;
  });
}
