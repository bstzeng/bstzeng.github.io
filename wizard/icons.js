// 法術圖示（SVG）
const S = (body) => `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
export const ICONS = {
  fire: S(`<defs><radialGradient id="gf" cx="50%" cy="62%" r="55%"><stop offset="0" stop-color="#fff6b0"/><stop offset=".45" stop-color="#ffb02e"/><stop offset="1" stop-color="#e8401c"/></radialGradient></defs>
    <path d="M24 6c2 7 11 11 11 21a11 11 0 0 1-22 0c0-6 4-8 5-13 2 3 2 5 4 6 1-5 0-9 2-14z" fill="url(#gf)" stroke="#ffe08a" stroke-width="1.5"/>
    <path d="M24 27c3 2 5 4 5 7a5 5 0 0 1-10 0c0-3 3-4 5-7z" fill="#fff6c8"/>`),
  ice: S(`<g stroke="#e8fbff" stroke-width="1.6"><path d="M24 4l6 14-6 26-6-26z" fill="#9fe4ff"/><path d="M24 4v40" stroke="#ffffff" stroke-width="1"/>
    <path d="M12 14l8 8-4 14-7-12z" fill="#6fc4f2"/><path d="M36 14l-8 8 4 14 7-12z" fill="#6fc4f2"/></g>`),
  bolt: S(`<path d="M28 3L12 27h10l-4 18 18-26H26z" fill="#e2c4ff" stroke="#ffffff" stroke-width="1.8"/><path d="M28 3L12 27h10" stroke="#a46bff" stroke-width="1" />
    <circle cx="9" cy="12" r="1.5" fill="#d7b3ff"/><circle cx="40" cy="34" r="1.5" fill="#d7b3ff"/>`),
  meteor: S(`<path d="M6 6l18 18M12 4l14 14M4 12l14 14" stroke="#ffb347" stroke-width="2.4" opacity=".85"/>
    <circle cx="31" cy="31" r="11" fill="#7a5a4a" stroke="#ffcf7a" stroke-width="2"/><circle cx="27" cy="28" r="2.6" fill="#5a3f33"/><circle cx="35" cy="34" r="3.2" fill="#5a3f33"/><circle cx="34" cy="26" r="1.6" fill="#5a3f33"/>`),
  tornado: S(`<g stroke="#d9f0ff" stroke-width="2.6"><path d="M6 8h36"/><path d="M10 15h28"/><path d="M14 22h20"/><path d="M18 29h13"/><path d="M21 36h7"/><path d="M23 42h3"/></g>
    <path d="M6 8q20 6 17 34" stroke="#8fc8ff" stroke-width="1.2"/>`),
  void: S(`<circle cx="24" cy="24" r="17" fill="#2a1240" stroke="#c084ff" stroke-width="1.6"/><path d="M24 24m-3 0a3 3 0 1 0 6 0a7 7 0 1 0-14 0a11 11 0 1 0 22 0a15 15 0 0 0-15-15" stroke="#e4c4ff" stroke-width="2"/><circle cx="24" cy="24" r="3" fill="#000"/>`),
  wall: S(`<path d="M6 42h36" stroke="#c49a6c" stroke-width="2.4"/><g fill="#a77b55" stroke="#ecd3b0" stroke-width="1.4">
    <rect x="8" y="30" width="15" height="9"/><rect x="25" y="30" width="15" height="9"/><rect x="15" y="19" width="15" height="9"/><rect x="8" y="19" width="5" height="9"/><rect x="32" y="19" width="8" height="9"/><rect x="11" y="8" width="13" height="9"/><rect x="26" y="8" width="11" height="9"/></g>
    <path d="M4 36l3-3M44 36l-3-3" stroke="#ecd3b0" stroke-width="1.6"/>`),
  blink: S(`<circle cx="12" cy="30" r="5" stroke="#d9a6ff" stroke-width="1.8" stroke-dasharray="2 3"/><path d="M17 27c6-6 12-10 20-14" stroke="#e8c8ff" stroke-width="2.4" stroke-dasharray="4 3"/>
    <path d="M36 6l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#ffffff" stroke="#c38bff" stroke-width="1.2"/><circle cx="36" cy="36" r="2" fill="#e8c8ff"/>`),
  repair: S(`<path d="M24 7a17 17 0 1 1-15 9" stroke="#ffe08a" stroke-width="2.6"/><path d="M5 9l4 7 7-3" stroke="#ffe08a" stroke-width="2.6"/>
    <g fill="#fff3c4" stroke="#e8b84a" stroke-width="1.2"><rect x="17" y="25" width="7" height="5"/><rect x="25" y="25" width="7" height="5"/><rect x="21" y="19" width="7" height="5"/></g><path d="M24 12v-2M33 15l1.5-1.5" stroke="#fff" stroke-width="1.6"/>`),
  nova: S(`<circle cx="24" cy="24" r="19" stroke="#9feaff" stroke-width="1.4" stroke-dasharray="3 3"/><g stroke="#e8fbff" stroke-width="2.2"><path d="M24 6v36M8.4 15l31.2 18M8.4 33l31.2-18"/></g>
    <g stroke="#9feaff" stroke-width="1.6"><path d="M20 9l4 4 4-4M20 39l4-4 4 4M9 20l5 2-1 5M39 28l-5-2 1-5M9 28l5-2-1-5M39 20l-5 2 1 5"/></g><circle cx="24" cy="24" r="3.5" fill="#ffffff"/>`),
  firewall: S(`<path d="M4 42h40" stroke="#ff8a3a" stroke-width="2.4"/><g fill="#ff6a30" stroke="#ffd27a" stroke-width="1.2">
    <path d="M9 41c-4-5 0-9 1-14 2 3 3 4 3 7 1-2 2-4 1-7 4 3 5 9 2 14z"/><path d="M20 41c-5-7 0-13 2-20 2 4 4 6 4 10 1-3 2-5 1-9 5 5 6 13 2 19z"/><path d="M33 41c-4-5 0-9 1-14 2 3 3 4 3 7 1-2 2-4 1-7 4 3 5 9 2 14z"/></g>
    <path d="M23 39c-2-3 0-6 1-8 1 2 3 4 1 8z" fill="#fff3b0"/>`),
  hydra: S(`<path d="M10 44c2-10 2-18 8-24M24 44c0-12 0-20 0-26M38 44c-2-10-2-18-8-24" stroke="#e0522a" stroke-width="3.4"/>
    <g fill="#ff6a3a" stroke="#ffd27a" stroke-width="1.2"><path d="M12 17l8-3 2 5-8 2z"/><path d="M20 12l8 0 0 6-8 0z"/><path d="M28 14l8 3-2 5-8-3z"/></g>
    <circle cx="17" cy="17" r="1" fill="#fff080"/><circle cx="24" cy="14" r="1" fill="#fff080"/><circle cx="31" cy="17" r="1" fill="#fff080"/><path d="M24 9q-2-4 0-6q2 3 0 6z" fill="#ffd27a"/>`),
  spear: S(`<path d="M8 40L34 14" stroke="#efe3c8" stroke-width="3.4"/><path d="M34 14l8-8-2 11z" fill="#fff8e6" stroke="#c9b88f" stroke-width="1.2"/>
    <g stroke="#c9b88f" stroke-width="2"><path d="M13 31l4 4M18 26l4 4M23 21l4 4"/></g><path d="M6 44l4-4" stroke="#8a7a5a" stroke-width="2.6"/>`),
  blizzard: S(`<path d="M12 22a8 8 0 0 1 4-15 10 10 0 0 1 18 2 7 7 0 0 1 2 13z" fill="#d9ecf7" stroke="#ffffff" stroke-width="1.4"/>
    <g fill="#9fe4ff" stroke="#e8fbff" stroke-width="1"><path d="M14 26l2 10-3-2z"/><path d="M23 26l2 14-3-3z"/><path d="M32 26l2 10-3-2z"/></g>
    <g stroke="#ffffff" stroke-width="1.4"><path d="M8 32l2 2M10 32l-2 2M40 36l2 2M42 36l-2 2M18 42l2 2M20 42l-2 2"/></g>`),
  storm: S(`<path d="M10 24a9 9 0 0 1 5-16 11 11 0 0 1 20 2 8 8 0 0 1 3 14z" fill="#4a4870" stroke="#a894ff" stroke-width="1.4"/>
    <path d="M26 22l-8 12h6l-3 11 10-14h-6l4-9z" fill="#f2e6ff" stroke="#c4b0ff" stroke-width="1.2"/>
    <g stroke="#7fa8e0" stroke-width="1.6"><path d="M12 30l-2 5M36 28l-2 5M40 34l-2 5"/></g>`),
};
