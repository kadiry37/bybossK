/* By Boss Mimarlık — New Year 2027. Isolated, temporary, no third-party assets. */
(() => {
  'use strict';
  // Turkey is UTC+03:00: Dec 31, 2026 00:00 through Jan 1, 2027 23:59:59.
  const START = Date.parse('2026-12-31T00:00:00+03:00');
  const END = Date.parse('2027-01-02T00:00:00+03:00');
  const ID = 'byboss-new-year-2027';
  const STORAGE = 'byboss-new-year-greeting-2027';
  const MAX_DELAY = 2147483647;
  const language = (document.documentElement.lang || 'tr').toLowerCase().split('-')[0];
  const translations = {
    tr: { heading: 'Mutlu Yıllar', wish: 'Sağlık, huzur ve mutluluk dolu bir yıl dileriz.', close: 'Yılbaşı mesajını kapat' },
    en: { heading: 'Happy New Year', wish: 'Wishing you a year filled with health, peace and happiness.', close: 'Close New Year greeting' },
    ar: { heading: 'عام سعيد', wish: 'نتمنى لكم عاماً مليئاً بالصحة والسلام والسعادة.', close: 'إغلاق تهنئة العام الجديد' }
  };
  const copy = translations[language] || translations.tr;
  let boundaryTimer, greetingTimer, host, greeting;
  const styles = `
    :host {
      position: fixed; inset: 0; display: block; z-index: 9500;
      pointer-events: none; overflow: hidden; contain: layout paint style;
      font-family: inherit; color: #fff; direction: ltr;
      user-select: none;
    }
    *, *::before, *::after { box-sizing: border-box; }
    .snow { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
    .flake {
      position: absolute; left: var(--left); top: -2rem;
      color: #fbfdff; font-size: var(--size); line-height: 1;
      font-family: system-ui, sans-serif;
      opacity: var(--opacity); text-shadow: 0 1px 2px #243444b3, 0 0 5px #fff8;
      animation: bbny-fall var(--duration) var(--delay) linear infinite;
      will-change: transform;
    }
    @keyframes bbny-fall {
      0% { transform: translate3d(0,0,0) rotate(0deg); }
      100% { transform: translate3d(var(--drift),calc(100vh + 4rem),0) rotate(180deg); }
    }
    .ornaments {
      position: absolute; inset-inline: 0;
      top: calc(var(--top-h, 40px) + var(--nav-h, 94px));
      height: 112px; pointer-events: none;
      overflow: hidden;
    }
    .ornament { position: absolute; top: 0; width: var(--diameter); height: calc(var(--drop) + var(--diameter) + 4px); }
    .ornament::before {
      content: ''; position: absolute; width: 1px; height: var(--drop);
      top: 0; left: 50%; background: linear-gradient(#f3e1b6,#b59455);
    }
    .ball {
      position: absolute; top: var(--drop); left: 0;
      width: var(--diameter); height: var(--diameter); border-radius: 50%;
      background: radial-gradient(circle at 30% 24%,#fffce5 0%,#f9df91 16%,#d7a94a 35%,#a76b16 69%,#e6b75b 87%,#6a3e0c 100%);
      box-shadow: inset -2px -2px 4px #4227066b, 0 2px 9px #21160e4d;
    }
    .ball::before {
      content: ''; position: absolute; width: 34%; height: 5px;
      left: 33%; top: -4px; border-radius: 2px 2px 0 0;
      background: linear-gradient(90deg,#96742e,#fff1bb,#ac813b);
    }
    .ball::after {
      content: ''; position: absolute; inset: 22% 5%; border-radius: 50%;
      border-top: 1px solid #fff9; border-bottom: 1px solid #fff7;
      transform: rotate(-20deg);
    }
    .silver .ball {
      background: radial-gradient(circle at 30% 23%,#fff 0%,#eef4fb 16%,#a9b8c5 39%,#6b7784 68%,#d9e1e7 88%,#4b525b 100%);
      box-shadow: inset -2px -2px 4px #29353e77, 0 2px 9px #13202c38;
    }
    .silver .ball::before { background: linear-gradient(90deg,#69737a,#fff,#9faeb8); }
    .star {
      position: absolute; top: 19px; color: #e7c278; font-size: 19px;
      line-height: 1; text-shadow: 0 0 6px #ffdf8b, 0 1px 2px #5a4227;
    }
    .greeting {
      position: absolute; top: 44%; left: 50%;
      width: min(92vw, 680px); transform: translate(-50%,-50%);
      padding: 14px 36px 14px;
      background: transparent; border: 0; text-align: center;
      pointer-events: none; animation: bbny-enter .36s ease-out both;
      line-height: 1.18;
    }
    .greeting[dir="rtl"] { direction: rtl; }
    .year {
      display: block; font-weight: 800; font-size: clamp(35px, 6vw, 72px);
      letter-spacing: .16em; margin-inline-end: -.16em;
      color: #eef1f5; text-shadow: 0 2px 2px #26262a, 0 4px 18px #0008;
      -webkit-text-stroke: .65px #53545a;
    }
    .heading {
      display: block; font-size: clamp(34px, 7.1vw, 78px); font-weight: 850;
      margin-top: 1px; color: #f5cb70;
      background: linear-gradient(180deg,#fff5c6 2%,#f4d782 27%,#c08b2e 57%,#fff0ac 78%,#c19237 100%);
      -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;
      -webkit-text-stroke: .7px #74501d;
      filter: drop-shadow(0 2px 2px #15110cbb) drop-shadow(0 3px 12px #17130f70);
      letter-spacing: -.035em;
    }
    .line {
      display: block; margin: 11px auto 0; max-width: 420px;
      color: #fff; font-size: clamp(14px, 2.4vw, 21px); font-weight: 650;
      text-shadow: 0 1px 2px #161619, 0 0 4px #171613, 0 2px 11px #000a;
      line-height: 1.45;
    }
    .flourish {
      display: flex; align-items: center; justify-content: center; gap: 12px;
      color: #f0d28e; font-size: 18px; margin: 5px auto 0;
      filter: drop-shadow(0 1px 2px #30220b88);
    }
    .flourish::before, .flourish::after {
      content: ''; display: block; width: 54px; height: 1px;
      background: linear-gradient(90deg,transparent,#f1cf7b);
    }
    .flourish::after { transform: scaleX(-1); }
    .dismiss {
      pointer-events: auto; position: absolute; right: 2px; top: 0;
      width: 44px; height: 44px; display: grid; place-items: center;
      padding: 0; color: #fff; background: #19191988; border-radius: 50%;
      border: 1px solid #e4c573; font: 26px/1 system-ui, sans-serif;
      cursor: pointer; box-shadow: 0 1px 5px #0004;
    }
    .dismiss:hover { background: #292622; }
    .dismiss:focus-visible { outline: 3px solid #ffe59f; outline-offset: 2px; }
    @keyframes bbny-enter {
      from { opacity: 0; transform: translate(-50%,-48%) scale(.97); }
      to { opacity: 1; transform: translate(-50%,-50%) scale(1); }
    }
    @media (max-width: 600px) {
      .ornaments { height: 86px; }
      .ornament { transform: scale(.78); transform-origin: top center; }
      .star { display: none; }
      .greeting { top: 43%; padding-inline: 32px; }
      .dismiss { right: 0; top: -9px; }
      .flake:nth-child(n + 31) { display: none; }
    }
    @media (prefers-reduced-motion: reduce) {
      .flake { animation: none; top: var(--still-top); will-change: auto; }
      .flake:nth-child(n + 6) { display: none; }
      .greeting { animation: none; }
    }
  `;
  function make(tag, className, parent, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    parent.appendChild(node);
    return node;
  }
  function closeGreeting() {
    clearTimeout(greetingTimer);
    if (greeting) {
      greeting.remove();
      greeting = undefined;
      document.removeEventListener('keydown', handleEscape);
    }
  }
  function handleEscape(event) {
    if (event.key === 'Escape') closeGreeting();
  }
  function shouldGreet(now) {
    // One greeting per Istanbul calendar day per tab; snow and ornaments remain.
    const day = new Date(now + 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
    try {
      if (sessionStorage.getItem(STORAGE) === day) return false;
      sessionStorage.setItem(STORAGE, day);
    } catch (_) { /* Storage can be disabled; the ten-second greeting still works. */ }
    return true;
  }
  function activate(now) {
    if (host || document.getElementById(ID)) return;
    host = document.createElement('div');
    host.id = ID;
    // Shadow DOM prevents the special-day styling from leaking into the actual site.
    const shadow = host.attachShadow({ mode: 'open' });
    make('style', '', shadow, styles);
    const snow = make('div', 'snow', shadow);
    snow.setAttribute('aria-hidden', 'true');
    const flakeCount = 48;
    for (let i = 0; i < flakeCount; i++) {
      const crystal = i % 3 !== 2;
      const flake = make('span', 'flake', snow, crystal ? '❄\uFE0E' : '•');
      const duration = 13 + Math.random() * 12;
      // Interleave horizontal positions so mobile and reduced-motion subsets span the whole screen.
      const slot = (i * 17) % flakeCount;
      flake.style.setProperty('--left', ((slot + Math.random()) / flakeCount * 100).toFixed(2) + '%');
      flake.style.setProperty('--size', (crystal ? 12 + Math.random() * 9 : 8 + Math.random() * 6).toFixed(1) + 'px');
      flake.style.setProperty('--opacity', (.52 + Math.random() * .32).toFixed(2));
      flake.style.setProperty('--duration', duration.toFixed(2) + 's');
      flake.style.setProperty('--delay', (-Math.random() * duration).toFixed(2) + 's');
      flake.style.setProperty('--drift', (-34 + Math.random() * 68).toFixed(1) + 'px');
      flake.style.setProperty('--still-top', (8 + i * 7 % 79) + '%');
    }
    const ornaments = make('div', 'ornaments', shadow);
    ornaments.setAttribute('aria-hidden', 'true');
    const pieces = [
      ['left','12px', '32px', '32px', false],
      ['left','52px', '52px', '23px', true],
      ['right','12px', '32px', '32px', true],
      ['right','52px', '52px', '23px', false]
    ];
    for (const [side, offset, drop, diameter, silver] of pieces) {
      const item = make('span', silver ? 'ornament silver' : 'ornament', ornaments);
      item.style.setProperty(side, offset);
      item.style.setProperty('--diameter', diameter);
      item.style.setProperty('--drop', drop);
      make('span', 'ball', item);
    }
    for (const side of ['left', 'right']) {
      const star = make('span', 'star', ornaments, '✦');
      star.style.setProperty(side, '90px');
    }
    if (shouldGreet(now)) {
      greeting = make('div', 'greeting', shadow);
      greeting.setAttribute('dir', language === 'ar' ? 'rtl' : 'ltr');
      const message = make('div', '', greeting);
      message.setAttribute('role', 'status');
      message.setAttribute('aria-live', 'polite');
      make('span', 'year', message, '2027');
      make('span', 'heading', message, copy.heading);
      make('span', 'flourish', message, '✧').setAttribute('aria-hidden', 'true');
      make('span', 'line', message, copy.wish);
      const close = make('button', 'dismiss', greeting, '×');
      close.type = 'button';
      close.setAttribute('aria-label', copy.close);
      close.addEventListener('click', closeGreeting);
      document.addEventListener('keydown', handleEscape);
      greetingTimer = setTimeout(closeGreeting, 10000);
    }
    document.body.appendChild(host);
  }
  function remove() {
    closeGreeting();
    if (host) { host.remove(); host = undefined; }
  }
  function sync() {
    clearTimeout(boundaryTimer);
    const now = Date.now();
    if (now >= END) {
      remove();
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('pageshow', sync);
      return;
    }
    if (now >= START) {
      activate(now);
      boundaryTimer = setTimeout(sync, Math.min(END - now, MAX_DELAY));
    } else {
      remove();
      boundaryTimer = setTimeout(sync, Math.min(START - now, MAX_DELAY));
    }
  }
  if (Date.now() >= END) return;
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pageshow', sync);
  sync();
})();
