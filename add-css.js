const fs = require('fs');
const path = 'C:\\Users\\Rui\\Documents\\POLION\\POLION-\\styles.css';
let c = fs.readFileSync(path, 'utf8');
let ins = c.indexOf('/* Page entrance stagger */');
let NBC = '\
/* Homepage Portfolio Carousel */\
.home-preview-scene { max-width: 560px; margin: 0 auto; perspective: 1400px; }\
.home-preview-stack { position: relative; width: 100%; height: 520px; margin: 24px auto 0; perspective: 1400px; overflow: visible; }\
.home-preview-card { position: absolute; top: 0; left: 0; width: 100%; height: 100%; border-radius: 20px; background: #FFFFFF; border: 1px solid rgba(26,29,70,0.08); box-shadow: 0 20px 50px rgba(26,29,70,0.18); overflow: hidden; transform-origin: center bottom; transition: transform 800ms cubic-bezier(0.22, 0.8, 0.2, 1), opacity 700ms ease, filter 700ms ease, box-shadow 700ms ease; cursor: pointer; pointer-events: auto; will-change: transform, opacity; backface-visibility: hidden; }\
.home-preview-card.is-front { box-shadow: 0 32px 70px rgba(26,29,70,0.22); cursor: default; }\
.home-preview-card.is-second, .home-preview-card.is-third { box-shadow: 0 14px 34px rgba(26,29,70,0.14); }\
.home-preview-card:focus-visible { outline: 3px solid rgba(109,94,246,0.55); outline-offset: 4px; }\
.home-preview-card .pc-browser { height: 36px; background: #F3F1EE; border-bottom: 1px solid rgba(26,29,70,0.08); display: flex; align-items: center; gap: 6px; padding: 0 12px; }\
.home-preview-card .pc-dot { width: 8px; height: 8px; border-radius: 50%; background: #D8D4DE; display: inline-block; }\
.home-preview-card .pc-dot:nth-child(1) { background: #F2A6A6; }\
.home-preview-card .pc-dot:nth-child(2) { background: #F2D28A; }\
.home-preview-card .pc-dot:nth-child(3) { background: #9FD8B8; }\
.home-preview-card .pc-url { margin-left: 10px; font-size: 11px; color: #777586; letter-spacing: 0.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\
.home-preview-card .pc-cover { position: relative; height: 170px; background-size: cover; background-position: center; border-bottom: 1px solid rgba(26,29,70,0.06); }\
.home-preview-card .pc-cover-overlay { position: absolute; inset: 0; background: linear-gradient(135deg, rgba(244,240,235,0.88) 0%, rgba(244,240,235,0.55) 45%, rgba(244,240,235,0.15) 100%); }\
.home-preview-card .pc-cover-content { position: relative; z-index: 1; padding: 24px 24px 16px; max-width: 60%; }\
.home-preview-card .pc-kicker { font-size: 10px; font-weight: 700; letter-spacing: 0.18em; color: #6D5EF6; margin: 0 0 8px; text-transform: uppercase; }\
.home-preview-card .pc-name { font-size: 30px; line-height: 1.05; color: #1A1D46; margin: 0 0 6px; letter-spacing: -0.02em; }\
.home-preview-card .pc-role { font-size: 13px; color: #3B3B5E; margin: 0; font-weight: 500; }\
.home-preview-card .pc-body { padding: 16px 20px; height: calc(100% - 36px - 170px); display: flex; flex-direction: column; gap: 12px; }\
.home-preview-card .pc-profile { display: flex; align-items: center; gap: 10px; }\
.home-preview-card .pc-avatar { width: 48px; height: 48px; border-radius: 50%; background-size: cover; background-position: center; border: 2px solid #FFFFFF; flex-shrink: 0; margin-top: -30px; position: relative; z-index: 2; }\
.home-preview-card .pc-profile-meta { flex: 1; min-width: 0; }\
.home-preview-card .pc-profile-name { font-size: 13px; font-weight: 700; color: #1A1D46; margin: 0 0 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\
.home-preview-card .pc-profile-loc { font-size: 10px; color: #777586; margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\
.home-preview-card .pc-stats { display: flex; gap: 12px; margin-left: auto; }\
.home-preview-card .pc-stat { text-align: right; }\
.home-preview-card .pc-stat-v { display: block; font-size: 14px; font-weight: 700; color: #3B3B5E; line-height: 1.1; }\
.home-preview-card .pc-stat-l { display: block; font-size: 9px; color: #777586; margin-top: 1px; white-space: nowrap; }\
.home-preview-card .pc-projects { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: auto; }\
.home-preview-card .pc-project { min-width: 0; }\
.home-preview-card .pc-thumb { width: 100%; aspect-ratio: 4 / 3; border-radius: 10px; background-size: cover; background-position: center; border: 1px solid rgba(26,29,70,0.06); margin-bottom: 4px; }\
.home-preview-card .pc-project span { display: block; font-size: 10px; color: #3B3B5E; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\
.home-preview-stack:hover .home-preview-card.is-second { transform: translateX(50px) translateY(32px) scale(0.95) rotate(2deg) !important; }\
.home-preview-stack:hover .home-preview-card.is-third { transform: translateX(100px) translateY(64px) scale(0.91) rotate(-2deg) !important; }\
.home-preview-stack:hover .home-preview-card.is-front { transform: translateX(0px) translateY(-2px) scale(1) rotate(0deg) !important; }\
@media (prefers-reduced-motion: reduce) { .home-preview-card { transition: none !important; } }\
@media (max-width: 768px) { \
.home-preview-stack { height: 460px; }\
.home-preview-card { height: 420px; }\
.pc-name { font-size: 24px; }\
.pc-stats { gap: 8px; }\
.pc-stat-v { font-size: 12px; }\
.pc-projects { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }\
.pc-thumb { aspect-ratio: 3 / 2; border-radius: 8px; }\
.pc-project span { font-size: 9px; }\
.home-preview-stack:hover .home-preview-card.is-second { transform: translateX(20px) translateY(16px) scale(0.96) rotate(1.5deg) !important; }\
.home-preview-stack:hover .home-preview-card.is-third { transform: translateX(40px) translateY(32px) scale(0.92) rotate(-1.5deg) !important; }'
;
let new_c = c.substring(0, ins) + NBC + c.substring(ins);
fs.writeFileSync(path, new_c);
console.log('Inserted, new length:', new_c.length);