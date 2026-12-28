/* THE LAST STATION - Interactive Multi-Stage Puzzle Modules (Persian Localized) */
(function (global) {
  'use strict';

  let activeCleanup = null;
  function cancelActive() {
    if (activeCleanup) {
      const fn = activeCleanup;
      activeCleanup = null;
      fn();
    }
  }

  /* 1. معمای تابلو برق و مدار قدرت (فصل ۲ و ۵) */
  function openBreakerPuzzle(container, title, onSolve, onClose, sound) {
    const target = [true, true, true, true, true, true];
    const state = [true, false, true, false, false, true];
    const toggles = [
      [0, 1],
      [0, 1, 2],
      [1, 2, 3],
      [2, 3, 4],
      [3, 4, 5],
      [4, 5]
    ];

    container.innerHTML = `
      <div class="puzzle-card">
        <div class="puzzle-header">
          <div>
            <div class="puzzle-kicker">توزیع برق فشار قوی</div>
            <h2 class="puzzle-title">${title}</h2>
          </div>
          <button class="icon-btn" id="puz-close">✕</button>
        </div>
        <p class="puzzle-desc">رله‌ها را طوری بزنید که هر <strong>۶ گره برق</strong> هم‌زمان سبز شوند.</p>
        <div class="breaker-leds" id="breaker-leds"></div>
        <div class="breaker-grid" id="breaker-grid"></div>
        <div class="puzzle-footer">
          <button class="btn-secondary small" id="puz-reset">بازنشانی</button>
          <span class="puzzle-hint" id="breaker-status">فعال: ۳ از ۶</span>
        </div>
      </div>
    `;

    const ledsEl = container.querySelector('#breaker-leds');
    const gridEl = container.querySelector('#breaker-grid');
    const statusEl = container.querySelector('#breaker-status');

    function render() {
      ledsEl.innerHTML = state.map((on, i) => `<div class="led-node ${on ? 'on' : ''}"><span>گره ${i + 1}</span></div>`).join('');
      const count = state.filter(Boolean).length;
      statusEl.textContent = `فعال: ${count} از ۶`;
      if (state.every((v, i) => v === target[i])) {
        sound.playPuzzleSolve();
        statusEl.textContent = 'برق با موفقیت وصل شد!';
        setTimeout(() => onSolve(), 480);
      }
    }

    toggles.forEach((group, idx) => {
      const btn = document.createElement('button');
      btn.className = 'breaker-btn';
      btn.innerHTML = `<span>کلید ${idx + 1}</span><small>← گره ${group.map(g => g + 1).join(' و ')}</small>`;
      btn.onclick = () => {
        sound.playPuzzleTick();
        group.forEach(g => { state[g] = !state[g]; });
        render();
      };
      gridEl.appendChild(btn);
    });

    container.querySelector('#puz-reset').onclick = () => {
      sound.playClick();
      [true, false, true, false, false, true].forEach((v, i) => { state[i] = v; });
      render();
    };
    container.querySelector('#puz-close').onclick = () => { sound.playClick(); onClose(); };
    container.classList.remove('hidden');
    render();
  }

  /* 2. معمای صفحه‌کلید امنیتی (فصل ۳ — رمز: 413) */
  function openKeypadPuzzle(container, code, onSolve, onClose, sound) {
    let entered = '';
    container.innerHTML = `
      <div class="puzzle-card keypad-card">
        <div class="puzzle-header">
          <div>
            <div class="puzzle-kicker">قفل امنیتی تونل ۱۳</div>
            <h2 class="puzzle-title">صفحه‌کلید رمز</h2>
          </div>
          <button class="icon-btn" id="puz-close">✕</button>
        </div>
        <div class="keypad-display" id="kp-display" dir="ltr">_ _ _</div>
        <div class="keypad-grid" id="kp-grid" dir="ltr"></div>
        <p class="puzzle-hint">راهنما: گزارش فنی داخل تونل ۱۳ را بخوانید.</p>
      </div>
    `;
    const disp = container.querySelector('#kp-display');
    const grid = container.querySelector('#kp-grid');

    function updateDisp(err = false) {
      disp.className = 'keypad-display' + (err ? ' err' : '');
      const chars = [0, 1, 2].map(i => entered[i] || '_').join(' ');
      disp.textContent = err ? 'خطا' : chars;
    }

    ['1','2','3','4','5','6','7','8','9','C','0','✓'].forEach((key) => {
      const b = document.createElement('button');
      b.className = 'kp-btn' + (key === '✓' ? ' accent' : key === 'C' ? ' warn' : '');
      b.textContent = key === 'C' ? 'پاک' : key;
      b.onclick = () => {
        if (key === 'C') {
          entered = '';
          sound.playClick();
          updateDisp();
        } else if (key === '✓') {
          if (entered === code) {
            sound.playPuzzleSolve();
            disp.textContent = 'باز شد';
            disp.className = 'keypad-display ok';
            setTimeout(() => onSolve(), 450);
          } else {
            sound.playPuzzleError();
            entered = '';
            updateDisp(true);
            setTimeout(() => updateDisp(false), 650);
          }
        } else if (entered.length < 3) {
          sound.playPuzzleTick();
          entered += key;
          updateDisp();
        }
      };
      grid.appendChild(b);
    });

    container.querySelector('#puz-close').onclick = () => { sound.playClick(); onClose(); };
    container.classList.remove('hidden');
  }

  /* 3. معمای همگام‌سازی سیگنال (فصل ۴) */
  function openSignalPuzzle(container, onSolve, onClose, sound) {
    const target = { freq: 3, amp: 2, phase: 2 };
    const cur = { freq: 1, amp: 4, phase: 0 };
    let rafId = 0;
    let solved = false;

    container.innerHTML = `
      <div class="puzzle-card">
        <div class="puzzle-header">
          <div>
            <div class="puzzle-kicker">پروژه آستانه // رزونانس زیستی</div>
            <h2 class="puzzle-title">همگام‌سازی سیگنال</h2>
          </div>
          <button class="icon-btn" id="puz-close">✕</button>
        </div>
        <canvas id="sig-canvas" width="520" height="160" class="sig-canvas"></canvas>
        <div class="sig-controls">
          <label>فرکانس <input id="sig-f" type="range" min="1" max="5" step="1" value="${cur.freq}"></label>
          <label>دامنه <input id="sig-a" type="range" min="1" max="5" step="1" value="${cur.amp}"></label>
          <label>فاز <input id="sig-p" type="range" min="0" max="4" step="1" value="${cur.phase}"></label>
        </div>
        <div class="puzzle-footer">
          <span class="puzzle-hint" id="sig-status">موج آبی را با خط‌چین نارنجی منطبق کنید</span>
          <button class="btn-primary small" id="sig-lock">قفل سیگنال</button>
        </div>
      </div>
    `;

    const canvas = container.querySelector('#sig-canvas');
    const ctx = canvas.getContext('2d');
    const status = container.querySelector('#sig-status');

    function draw() {
      const w = canvas.width, h = canvas.height;
      ctx.fillStyle = '#04101a';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(60,180,255,0.16)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y < h; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

      const drawWave = (cfg, color, dash) => {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        if (dash) ctx.setLineDash([8, 6]);
        ctx.beginPath();
        for (let x = 0; x < w; x += 3) {
          const t = (x / w) * Math.PI * 2 * (cfg.freq * 0.8 + 0.8);
          const y = h * 0.5 + Math.sin(t + cfg.phase * 0.7) * (14 + cfg.amp * 10);
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();
      };

      drawWave(target, '#e89b2d', true);
      const match = cur.freq === target.freq && cur.amp === target.amp && cur.phase === target.phase;
      drawWave(cur, match ? '#39f08a' : '#43c5ff', false);
      if (match && !solved) {
        status.textContent = 'رزونانس منطبق شد — روی «قفل سیگنال» بزنید!';
      }
      if (!solved) rafId = requestAnimationFrame(draw);
    }

    const closeClean = () => {
      if (solved) return;
      solved = true;
      cancelAnimationFrame(rafId);
      activeCleanup = null;
      onClose();
    };
    activeCleanup = () => {
      solved = true;
      cancelAnimationFrame(rafId);
    };

    container.querySelector('#sig-f').oninput = (e) => { cur.freq = +e.target.value; sound.playPuzzleTick(); };
    container.querySelector('#sig-a').oninput = (e) => { cur.amp = +e.target.value; sound.playPuzzleTick(); };
    container.querySelector('#sig-p').oninput = (e) => { cur.phase = +e.target.value; sound.playPuzzleTick(); };
    container.querySelector('#sig-lock').onclick = () => {
      if (cur.freq === target.freq && cur.amp === target.amp && cur.phase === target.phase) {
        solved = true;
        cancelAnimationFrame(rafId);
        activeCleanup = null;
        sound.playPuzzleSolve();
        status.textContent = 'همگام‌سازی انجام شد!';
        setTimeout(() => onSolve(), 420);
      } else {
        sound.playPuzzleError();
        status.textContent = 'خطا در تطبیق — هر ۳ پارامتر را تنظیم کنید.';
      }
    };
    container.querySelector('#puz-close').onclick = () => { sound.playClick(); closeClean(); };
    container.classList.remove('hidden');
    draw();
  }

  global.Puzzles = { openBreakerPuzzle, openKeypadPuzzle, openSignalPuzzle, cancelActive };
})(window);
