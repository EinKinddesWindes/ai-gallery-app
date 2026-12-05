.c3-heading>span{font:13px Arial,sans-serif;color:#888079;white-space:nowrap}
.c3-desktop-room{margin-top:20px}
.c3-real3d-iframe{display:block;width:100%;height:clamp(490px,62vw,730px);border:1px solid #cbbfae;background:#dfd7c6;box-shadow:0 12px 32px #493b2d26}
.c3-immersive-wrapper .c3-instruction{max-width:800px;margin:17px auto 10px}
.c3-room-label{text-align:center;background:#e9e4d7;color:#87775b;border:1px solid #d5cfbf;border-bottom:0;font:11px/1.6 Arial,sans-serif;letter-spacing:2.3px;padding:13px}
.c3-sparkle{padding:0 18px;color:#a88f60}
/* Ein begehbar wirkender Raum mit Perspektive und Seitenwänden. */
/* Einheitlicher Fluchtpunkt: die vier Flächen treffen sich exakt
   an den Ecken der Rückwand (25/75 % x, 12/77 % y). */
.c3-perspective-stage {
  isolation:isolate;position:relative;width:100%;height:clamp(410px,48vw,625px);
  overflow:hidden;background:#e8e1d3;border:1px solid #d5ccbd;
  box-shadow:0 12px 30px rgba(62,48,30,.12);
}
.c3-ceiling {
  position:absolute;z-index:1;inset:0;
  clip-path:polygon(0 0,100% 0,75% 12%,25% 12%);
  background:linear-gradient(to bottom,#f8f6f0,#e7e2d7);
}
.c3-back-wall {
  position:absolute;z-index:2;left:25%;right:25%;top:12%;bottom:23%;
  display:flex;align-items:center;justify-content:center;
  background:radial-gradient(ellipse at 50% 25%,#fffcf5 0%,#f1ece2 80%,#e8e0d3 100%);
  box-shadow:inset 0 0 22px rgba(119,100,70,.11);
}
.c3-back-art {width:93%;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4%;align-items:center}
/* Seitenwände als vollständige Flächen, passend zur Rückwand. */
.c3-side-wall {
  position:absolute;z-index:3;inset:0;
  display:block;
  background:#e5ded2;
}
.c3-left-wall {
  clip-path:polygon(0 0,25% 12%,25% 77%,0 100%);
  background:linear-gradient(90deg,#d9d2c5 0%,#ede8dd 85%,#f0ece3 100%);
}
.c3-right-wall {
  clip-path:polygon(75% 12%,100% 0,100% 100%,75% 77%);
  background:linear-gradient(90deg,#f0ece3,#d8d0c3);
}
/* Parkettboden: derselbe Fluchtpunkt, dezente Holzmaserung statt einer Farbfläche. */
.c3-floor {
  position:absolute;z-index:4;inset:0;
  clip-path:polygon(25% 77%,75% 77%,100% 100%,0 100%);
  background:
    linear-gradient(90deg,transparent 0%,rgba(255,255,255,.09) 24%,transparent 55%,rgba(97,70,43,.08) 80%,transparent),
    repeating-linear-gradient(0deg,transparent 0 19px,rgba(107,83,57,.10) 20px,transparent 21px 42px),
    linear-gradient(to bottom,#d8c6ab,#c3a887);
  box-shadow:inset 0 18px 22px rgba(67,50,33,.12);
  pointer-events:none;
}
.c3-floor-shine {
  position:absolute;z-index:5;inset:0;
  clip-path:polygon(25% 77%,75% 77%,100% 100%,0 100%);
  background:linear-gradient(to bottom,rgba(94,71,44,.12) 76%,transparent 85%,rgba(255,255,255,.12));
  pointer-events:none;
}
/* 그림은 좌우 벽의 좁아지는 부분 안에만 위치하도록 고정. */
.c3-side-wall .c3-frame {
  position:absolute!important;top:31%;width:18%!important;max-width:18%!important;
  margin:0!important;
}
.c3-left-wall>.c3-frame {left:4%;transform:perspective(750px) rotateY(18deg) scale(.93)}
.c3-right-wall>.c3-frame {right:4%;transform:perspective(750px) rotateY(-18deg) scale(.93)}
.c3-museum button.c3-frame{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:0;width:100%;padding:7px;border:6px solid #d1bb90;border-radius:0;background:#f8f6f0!important;color:#4f493e!important;box-shadow:0 0 0 2px #8f7754,0 12px 19px #3a2f2347;cursor:zoom-in;transition:box-shadow .25s,filter .25s}
.c3-museum button.c3-frame:hover,.c3-museum button.c3-frame:focus-visible{background:#f8f6f0!important;border-color:#d1bb90!important;color:#4f493e!important;box-shadow:0 0 0 2px #8f7754,0 19px 28px #3a2f2361;filter:brightness(1.03)}
.c3-frame:focus-visible{outline:2px solid #244c3c;outline-offset:7px}
.c3-mat{display:flex;align-items:center;justify-content:center;width:100%;min-height:100px;padding:7px;background:#fffefa;box-shadow:inset 0 0 0 1px #e8dfd0}
.c3-mat img{display:block;width:100%;height:auto;max-height:215px;object-fit:contain;aspect-ratio:auto}
.c3-plaque{position:absolute;left:50%;bottom:-34px;transform:translateX(-50%);white-space:nowrap;letter-spacing:.7px;background:#efe9dc;border:1px solid #cabc9b;padding:4px 10px;font:10px Arial,sans-serif;color:#70644e}
.c3-side-wall .c3-mat{min-height:70px;padding:5px}
.c3-side-wall .c3-mat img{max-height:160px}
.c3-instruction{text-align:center;color:#81796b;font:12px/1.7 Arial,sans-serif;margin:19px 0 11px}
.c3-navigation{display:flex;align-items:center;justify-content:space-between;gap:10px;max-width:750px;margin:20px auto 0}
.c3-navigation button{border:1px solid #aeb9aa!important;border-radius:0;background:#fdfbf4!important;color:#294a3d!important;font:13px/1.4 Arial,sans-serif;padding:12px 15px;cursor:pointer}
.c3-navigation button:hover{background:#e8eee6!important}
.c3-navigation button:disabled{opacity:.35;cursor:not-allowed}
.c3-navigation span{font:11px Arial,sans-serif;letter-spacing:1.6px;color:#7a7569;text-align:center}
.c3-mobile-room{display:none}
.c3-end{text-align:center;margin:48px auto 0;color:#6b6b61}
.c3-end>span{color:#b4a07c;font-size:28px}
.c3-end p{font:14px Arial,sans-serif}
.c3-end a{font:14px Arial,sans-serif;color:#294a3d}
.c3-lightbox{position:fixed;z-index:9999;inset:0;background:#101b17f8;color:#fff;display:flex;flex-direction:column;font-family:Arial,sans-serif}
.c3-lightbox-header,.c3-lightbox-footer{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px clamp(12px,3vw,34px);min-height:62px}
.c3-lightbox-header{border-bottom:1px solid #ffffff24;font-size:13px;letter-spacing:1px}
.c3-lightbox-footer{border-top:1px solid #ffffff24;font-size:13px}
.c3-lightbox button{background:transparent!important;color:#fff!important;border:1px solid #ffffff44!important;cursor:pointer;padding:9px 13px}
.c3-lightbox button:disabled{opacity:.35;cursor:not-allowed}
.c3-lightbox-stage{flex:1;min-height:0;display:grid;grid-template-columns:58px minmax(0,1fr) 58px}
.c3-arrow{border:0!important;font-size:45px;padding:0!important}
.c3-lightbox-image{height:100%;min-height:0;display:flex;align-items:center;justify-content:center;overflow:auto;touch-action:pan-y}
.c3-lightbox-image img{display:block;max-width:100%;max-height:calc(100dvh - 151px);width:auto;height:auto;object-fit:contain;transition:transform .15s}
.c3-zoom{display:flex;align-items:center;gap:10px}
.c3-zoom span{min-width:41px;text-align:center}
@media(max-width:850px){
 .c3-shell{padding:0 5%}
 .c3-desktop-room{display:none}
 .c3-mobile-room{display:block;margin:24px 0 0}
 .c3-mobile-wall{display:flex;align-items:center;justify-content:center;min-height:320px;padding:44px 25px 67px;border:10px solid #e5dfd1;background:radial-gradient(ellipse at 50% 20%,#fffdf4,#e7e0d0);box-shadow:inset 0 0 24px #9d8b7133,0 13px 0 #c6b79c}
 .c3-museum .c3-mobile-wall .c3-frame{max-width:650px;width:100%;padding:12px;border-width:9px}
 .c3-mobile-wall .c3-mat{min-height:120px;padding:10px}
 .c3-mobile-wall .c3-mat img{max-height:unset}
 .c3-mobile-description{text-align:center;font:13px/1.7 Arial,sans-serif;color:#706c63;margin:32px 0 10px}
 .c3-mobile-nav{margin-top:14px}
 .c3-room-grid{grid-template-columns:1fr}
 .c3-lightbox-stage{grid-template-columns:42px minmax(0,1fr) 42px}
 .c3-arrow{font-size:33px}
}
@media(max-width:450px){.c3-mobile-wall{padding:26px 13px 54px;min-height:260px}.c3-museum .c3-mobile-wall .c3-frame{border-width:7px;padding:7px}.c3-navigation button{padding:10px 9px;font-size:12px}.c3-navigation span{font-size:10px;letter-spacing:.4px}.c3-lightbox-header,.c3-lightbox-footer{min-height:56px}.c3-lightbox-image img{max-height:calc(100dvh - 135px)}}
@media(prefers-reduced-motion:reduce){.c3-frame,.c3-lightbox-image img{transition:none!important}}
`;
