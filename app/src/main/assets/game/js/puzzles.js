/* THE LAST STATION - Interactive Multi-Stage Puzzles, Tape-Order Archive & Story Choices */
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

  /* 1. معمای تابلو برق / قطع منابع تغذیه (فصل ۳ و ۶) */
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
            <div class="puzzle-kicker">مدار برق ایستگاه صفر</div>
            <h2 class="puzzle-title">${title}</h2>
          </div>
          <button class="icon-btn" id="puz-close">✕</button>
        </div>
        <p class="puzzle-desc">رله‌ها را طوری بزنید که هر <strong>۶ گره برق</strong> هم‌زمان روشن شوند.</p>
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
        statusEl.textContent = 'مدار تکمیل شد!';
        setTimeout(() => onSolve(), 420);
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

  /* 2. معمای صفحه‌کلید رمز پویا (۳ یا ۴ رقمی — فصل ۱: 0000، فصل ۲: ساعت ویترین) */
  function openKeypadPuzzle(container, code, onSolve, onClose, sound, opts) {
    const o = opts || {};
    const targetCode = String(code || '0000');
    const len = targetCode.length;
    let entered = '';
    const blank = Array(len).fill('_').join(' ');

    container.innerHTML = `
      <div class="puzzle-card keypad-card">
        <div class="puzzle-header">
          <div>
            <div class="puzzle-kicker">${o.kicker || 'قفل امنیتی ایستگاه صفر'}</div>
            <h2 class="puzzle-title">${o.title || 'صفحه‌کلید رمز'}</h2>
          </div>
          <button class="icon-btn" id="puz-close">✕</button>
        </div>
        <div class="keypad-display" id="kp-display" dir="ltr">${blank}</div>
        <div class="keypad-grid" id="kp-grid" dir="ltr"></div>
        <p class="puzzle-hint">${o.hint || 'راهنما: به سرنخ‌های محیط و یادداشت‌های نزدیک دقت کنید.'}</p>
      </div>
    `;
    const disp = container.querySelector('#kp-display');
    const grid = container.querySelector('#kp-grid');

    function updateDisp(err = false) {
      disp.className = 'keypad-display' + (err ? ' err' : '');
      const chars = Array.from({ length: len }, (_, i) => entered[i] || '_').join(' ');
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
          if (entered === targetCode) {
            sound.playPuzzleSolve();
            disp.textContent = 'باز شد';
            disp.className = 'keypad-display ok';
            setTimeout(() => onSolve(), 420);
          } else {
            sound.playPuzzleError();
            entered = '';
            updateDisp(true);
            setTimeout(() => updateDisp(false), 620);
          }
        } else if (entered.length < len) {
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

  /* 3. معمای مرتب‌سازی زمانی ۴ نوار صوتی بایگانی (فصل ۴) */
  function openTapeOrderPuzzle(container, tapes, onSolve, onClose, sound) {
    const items = (tapes || []).slice().sort((a, b) => (b.dateOrder || 0) - (a.dateOrder || 0));
    const expected = (tapes || []).slice().sort((a, b) => (a.dateOrder || 0) - (b.dateOrder || 0)).map(t => t.id);
    const chosen = [];

    container.innerHTML = `
      <div class="puzzle-card">
        <div class="puzzle-header">
          <div>
            <div class="puzzle-kicker">دستگاه پخش بایگانی</div>
            <h2 class="puzzle-title">پخش نوارها به ترتیب تاریخ</h2>
          </div>
          <button class="icon-btn" id="puz-close">✕</button>
        </div>
        <p class="puzzle-desc">۴ نوار را از <strong>قدیمی‌ترین</strong> تا <strong>جدیدترین تاریخ</strong> انتخاب و پخش کنید.</p>
        <div id="tape-order-list" class="archive-list"></div>
        <div class="puzzle-footer">
          <button class="btn-secondary small" id="puz-reset">پاک کردن ترتیب</button>
          <span class="puzzle-hint" id="tape-order-status">پخش‌شده: ۰ از ۴</span>
        </div>
      </div>
    `;

    const listEl = container.querySelector('#tape-order-list');
    const statusEl = container.querySelector('#tape-order-status');

    function render() {
      listEl.innerHTML = '';
      items.forEach((tp) => {
        const pos = chosen.indexOf(tp.id);
        const btn = document.createElement('button');
        btn.className = 'dlg-choice-btn';
        btn.style.textAlign = 'right';
        btn.innerHTML = `<strong>${pos >= 0 ? `(${pos + 1}) ` : ''}${tp.title}</strong><br><small style="opacity:0.75">تاریخ: ${tp.dateLabel || 'نامشخص'} — ${tp.speaker}</small>`;
        btn.disabled = pos >= 0;
        btn.onclick = () => {
          sound.playPuzzleTick();
          chosen.push(tp.id);
          statusEl.textContent = `پخش‌شده: ${chosen.length} از ${expected.length}`;
          if (chosen.length === expected.length) {
            const ok = expected.every((id, idx) => chosen[idx] === id);
            if (ok) {
              sound.playPuzzleSolve();
              statusEl.textContent = 'ترتیب صحیح است! قفل بایگانی باز شد.';
              setTimeout(() => onSolve(), 520);
            } else {
              sound.playPuzzleError();
              statusEl.textContent = 'ترتیب تاریخ اشتباه است — دوباره امتحان کنید.';
              setTimeout(() => { chosen.length = 0; statusEl.textContent = 'پخش‌شده: ۰ از ۴'; render(); }, 650);
            }
          }
          render();
        };
        listEl.appendChild(btn);
      });
    }

    container.querySelector('#puz-reset').onclick = () => {
      sound.playClick();
      chosen.length = 0;
      statusEl.textContent = 'پخش‌شده: ۰ از ۴';
      render();
    };
    container.querySelector('#puz-close').onclick = () => { sound.playClick(); onClose(); };
    container.classList.remove('hidden');
    render();
  }

  /* 4. پنل انتخاب داستانی (صندوق صدقه / اعتماد به پریا / تصمیم نهایی) */
  function openChoiceModal(container, cfg, onPick, onClose, sound) {
    container.innerHTML = `
      <div class="puzzle-card">
        <div class="puzzle-header">
          <div>
            <div class="puzzle-kicker">${cfg.kicker || 'تصمیم داستانی'}</div>
            <h2 class="puzzle-title">${cfg.title || 'انتخاب شما'}</h2>
          </div>
          ${cfg.allowClose === false ? '' : '<button class="icon-btn" id="puz-close">✕</button>'}
        </div>
        <p class="puzzle-desc" style="line-height:1.85">${cfg.desc || ''}</p>
        <div id="choice-list" class="dlg-choices"></div>
      </div>
    `;
    const listEl = container.querySelector('#choice-list');
    (cfg.options || []).forEach((opt) => {
      const btn = document.createElement('button');
      btn.className = 'dlg-choice-btn';
      btn.innerHTML = `<strong>${opt.label}</strong>${opt.sub ? `<br><small style="opacity:0.75">${opt.sub}</small>` : ''}`;
      btn.onclick = () => {
        sound.playClick();
        onPick(opt);
      };
      listEl.appendChild(btn);
    });
    const closeBtn = container.querySelector('#puz-close');
    if (closeBtn) closeBtn.onclick = () => { sound.playClick(); onClose(); };
    container.classList.remove('hidden');
  }

  /* 5. معمای همگام‌سازی سیگنال (در صورت استفاده در مراحل یا تنظیمات جانبی) */
  function openSignalPuzzle(container, onSolve, onClose, sound) {
    const target = { freq: 3, amp: 2, phase: 2 };
    const cur = { freq: 1, amp: 4, phase: 0 };
    let rafId = 0;
    let solved = false;

    container.innerHTML = `
      <div class="puzzle-card">
        <div class="puzzle-header">
          <div>
            <div class="puzzle-kicker">فرکانس ایستگاه صفر</div>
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

  global.Puzzles = {
    openBreakerPuzzle,
    openKeypadPuzzle,
    openTapeOrderPuzzle,
    openChoiceModal,
    openSignalPuzzle,
    cancelActive
  };
})(window);
