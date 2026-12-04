/* Siddesh & Sandhya · wedding invitation
   Everything guests read lives in index.html; this file only adds the behaviour. */
{
  // ------------------------------------------------------------------
  // Settings you may want to change
  const MUSIC = 'assets/music.mp3';  // plays softly once the card is opened
  const COUPLE = 'Siddesh & Sandhya';
  const SHARE_TEXT = 'Siddesh & Sandhya are getting married on Thursday, 25 February 2027 in Mangaluru. Tap to open your invitation:';
  const IST = '+05:30';          // all dates and times on the card are Indian Standard Time
  // ------------------------------------------------------------------

  window.__invite = true;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cover = $('#cover');
  const openBtn = $('#openBtn');
  const baseUrl = location.href.split(/[?#]/)[0];
  // Inside a preview frame the page cannot start downloads, so the calendar file is offered only on the real site.
  const framed = (() => { try { return window.top !== window.self; } catch { return true; } })();
  if (framed) $('#icsBtn').hidden = true;

  const reveal = () => { root.classList.remove('is-closed'); root.classList.add('is-open', 'is-done'); cover.hidden = true; };
  addEventListener('error', () => { if (!cover.hidden && !root.classList.contains('is-opening')) reveal(); });

  // --- toast --------------------------------------------------------
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
  }

  // --- the seal is copied into each flap so it splits as they open ---
  const sealInner = $('.seal-in', openBtn).outerHTML;
  $$('.seal.half').forEach(h => { h.innerHTML = sealInner; });

  // --- stagger the reveal, alternating columns so both fill in together
  const lists = $$('.col').map(c => $$('.rv', c));
  const longest = Math.max(...lists.map(l => l.length));
  for (let i = 0; i < longest; i++) lists.forEach(l => l[i] && l[i].style.setProperty('--i', i));

  // --- the names write themselves on, one letter at a time -----------
  function splitLetters(el) {
    const text = el.textContent;
    el.textContent = '';
    return [...text].map(ch => {
      const i = document.createElement('i');
      i.textContent = ch;
      el.append(i);
      return i;
    });
  }
  if (!reduce) {
    // cover band: Siddesh | Sandhya
    $$('.band-name').forEach(el =>
      splitLetters(el).forEach((l, i) => l.style.setProperty('--d', (0.7 + i * 0.055).toFixed(3) + 's')));
    // card names, cascading around the scripted "with"
    let t = 0.95;
    $$('.name').forEach((el, n) => {
      const letters = splitLetters(el);
      letters.forEach((l, i) => { l.style.transitionDelay = (t + i * 0.06).toFixed(3) + 's'; });
      if (n === 0) {
        $('.names').style.setProperty('--wd', (t + letters.length * 0.06 + 0.15).toFixed(2) + 's');
        t += letters.length * 0.06 + 0.6;
      }
    });
  }

  // --- personal greeting: add ?to=Ravi%20Mama%20%26%20Family to the link
  const qs = new URLSearchParams(location.search);
  const guest = (qs.get('to') || qs.get('guest') || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (guest) {
    $('#coverGuestName').textContent = 'Dear ' + guest;
    $('#coverGuest').hidden = false;
    $('#cardGuestName').textContent = guest;
    $('#cardGuest').hidden = false;
  }

  // --- the couple's photo appears once assets/couple.jpg exists -------
  const photo = $('#photo'), photoImg = $('#photo img');
  const showPhoto = () => { if (photoImg.naturalWidth > 0) { photo.hidden = false; $('.card').classList.add('has-photo'); } };
  if (photoImg.complete) showPhoto(); else photoImg.addEventListener('load', showPhoto);

  // --- music (optional) ---------------------------------------------
  let audio = null;
  const musicBtn = $('#musicBtn');
  function fadeTo(vol, ms = 1600) {
    if (!audio) return;
    const start = audio.volume, t0 = performance.now();
    (function step(t) {
      const k = Math.min(1, (t - t0) / ms);
      audio.volume = start + (vol - start) * k;
      if (k < 1) requestAnimationFrame(step); else if (vol === 0) audio.pause();
    })(t0);
  }
  function playMusic() {
    if (!audio) return;
    audio.play().then(() => { fadeTo(0.42); musicBtn.setAttribute('aria-pressed', 'true'); musicBtn.setAttribute('aria-label', 'Pause music'); })
      .catch(() => {});
  }
  let userPaused = false;
  if (MUSIC) {
    audio = new Audio(MUSIC);
    audio.loop = true;        // repeats again and again, forever
    audio.preload = 'auto';   // start buffering while the cover is still closed
    audio.volume = 0;
    musicBtn.hidden = false;
    musicBtn.addEventListener('click', () => {
      if (audio.paused) { userPaused = false; playMusic(); }
      else { userPaused = true; fadeTo(0, 500); musicBtn.setAttribute('aria-pressed', 'false'); musicBtn.setAttribute('aria-label', 'Play music'); }
    });
    // Start the song the moment the site opens, where the browser allows it;
    // browsers that block autoplay get it on the guest's very first tap or key press.
    playMusic();
    const kick = () => { if (!userPaused && audio.paused) playMusic(); };
    ['pointerdown', 'touchend', 'keydown'].forEach(ev =>
      document.addEventListener(ev, kick, { once: true, capture: true }));
  }

  // --- ambience: floating gold motes and drifting petals ---------------
  // One gentle loop runs over the sealed cover; after the card opens, a
  // quieter gold-dust loop runs behind the card. Both skip reduced motion,
  // pause in background tabs, and cap devicePixelRatio at 2.
  function ambience(canvas, o) {
    if (!canvas || !canvas.getContext) return null;
    const x = canvas.getContext('2d');
    const k = Math.min(2, devicePixelRatio || 1);
    let W = 0, H = 0, run = true, raf = 0;
    const size = () => { W = canvas.width = innerWidth * k; H = canvas.height = innerHeight * k; };
    size();
    addEventListener('resize', size);
    canvas.hidden = false;
    const R = Math.random;
    // pre-rendered glow dot, so each frame is just cheap drawImage calls
    const spr = document.createElement('canvas');
    {
      const r = 24 * k; spr.width = spr.height = r * 2;
      const g = spr.getContext('2d');
      const gr = g.createRadialGradient(r, r, 0, r, r, r);
      gr.addColorStop(0, 'rgba(255,243,205,1)');
      gr.addColorStop(0.45, 'rgba(244,222,160,.34)');
      gr.addColorStop(1, 'rgba(244,222,160,0)');
      g.fillStyle = gr; g.fillRect(0, 0, r * 2, r * 2);
    }
    const motes = Array.from({ length: o.motes }, () => ({
      x: R() * innerWidth * k, y: R() * innerHeight * k, r: (0.8 + R() * 2) * k,
      vy: (0.1 + R() * 0.22) * k, vx: (R() - 0.5) * 0.08 * k,
      ph: R() * 6.28, tw: 0.008 + R() * 0.02
    }));
    const mk = fresh => ({
      x: R() * W, y: fresh ? -20 * k : R() * H, r: (4.5 + R() * 5.5) * k,
      vy: (0.32 + R() * 0.5) * k, ph: R() * 6.28, sw: 0.4 + R(),
      rot: R() * 6.28, vr: (R() - 0.5) * 0.02, fl: R() * 6.28,
      col: o.cols[(R() * o.cols.length) | 0]
    });
    const pets = Array.from({ length: o.petals }, () => mk(false));
    (function frame() {
      if (!run) return;
      raf = requestAnimationFrame(frame);
      if (document.hidden) return;
      x.clearRect(0, 0, W, H);
      for (const m of motes) {
        m.y -= m.vy; m.x += m.vx; m.ph += m.tw;
        if (m.y < -10 * k) { m.y = H + 10 * k; m.x = R() * W; }
        if (m.x < -10 * k) m.x = W + 10 * k; else if (m.x > W + 10 * k) m.x = -10 * k;
        const d = m.r * 6;
        x.globalAlpha = o.glow * (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(m.ph)));
        x.drawImage(spr, m.x - d / 2, m.y - d / 2, d, d);
      }
      x.globalAlpha = 1;
      for (let i = 0; i < pets.length; i++) {
        let p = pets[i];
        p.y += p.vy; p.ph += 0.014 * p.sw; p.x += Math.sin(p.ph) * 0.6 * k;
        p.rot += p.vr; p.fl += 0.025;
        if (p.y > H + 20 * k) p = pets[i] = mk(true);
        x.save();
        x.globalAlpha = 0.8;
        x.translate(p.x, p.y); x.rotate(p.rot); x.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(p.fl)));
        x.fillStyle = p.col;
        x.beginPath();
        x.moveTo(0, -p.r);
        x.bezierCurveTo(p.r * 0.95, -p.r * 0.55, p.r * 0.7, p.r * 0.75, 0, p.r);
        x.bezierCurveTo(-p.r * 0.7, p.r * 0.75, -p.r * 0.95, -p.r * 0.55, 0, -p.r);
        x.fill();
        x.restore();
      }
    })();
    return () => { run = false; cancelAnimationFrame(raf); removeEventListener('resize', size); x.clearRect(0, 0, W, H); canvas.hidden = true; };
  }
  const PETAL_COLS = ['#fffaf2', '#f6e0e2', '#efcad2', '#f2e4c4', '#e9d3a6'];
  const small = innerWidth < 600;
  let stopCover = null, stopDust = null;
  if (!reduce) stopCover = ambience($('#petals'), { motes: small ? 14 : 26, petals: small ? 3 : 5, glow: 0.5, cols: PETAL_COLS });

  // --- a soft light and the seal follow the pointer (desktop) ----------
  if (!reduce && matchMedia('(pointer:fine)').matches) {
    cover.addEventListener('pointermove', e => {
      if (root.classList.contains('is-opening')) return;
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      cover.classList.add('has-pointer');
      cover.style.setProperty('--mx', (50 + nx * 100).toFixed(2) + '%');
      cover.style.setProperty('--my', (46 + ny * 100).toFixed(2) + '%');
      cover.style.setProperty('--sx', (nx * 14).toFixed(2) + 'px');
      cover.style.setProperty('--sy', (ny * 10).toFixed(2) + 'px');
    });
    cover.addEventListener('pointerleave', () => {
      cover.classList.remove('has-pointer');
      cover.style.setProperty('--sx', '0px');
      cover.style.setProperty('--sy', '0px');
    });
  }

  // --- opening the card ----------------------------------------------
  let opened = false;
  function openCard() {
    if (opened) return;
    opened = true;
    if (stopCover) { stopCover(); stopCover = null; }
    cover.style.setProperty('--sx', '0px');
    cover.style.setProperty('--sy', '0px');
    root.classList.add('is-opening');
    playMusic();
    setTimeout(() => {
      root.classList.remove('is-closed');
      root.classList.add('is-open');
      $('#invite').focus({ preventScroll: true });
    }, reduce ? 0 : 120);
    if (!reduce) setTimeout(petals, 650);
    setTimeout(() => {
      cover.hidden = true;
      root.classList.add('is-done');
      if (!reduce && !stopDust) stopDust = ambience($('#dust'), { motes: small ? 12 : 22, petals: 0, glow: 0.4, cols: PETAL_COLS });
    }, reduce ? 650 : 2900);
  }
  cover.addEventListener('click', openCard);
  addEventListener('keydown', e => {
    if (!opened && (e.key === 'Enter' || e.key === ' ') && document.activeElement === document.body) { e.preventDefault(); openCard(); }
  });

  // --- falling petals --------------------------------------------------
  function petals() {
    const c = $('#petals');
    if (!c.getContext) return;
    c.hidden = false;
    const x = c.getContext('2d');
    const dpr = Math.min(2, devicePixelRatio || 1);
    let W = 0, H = 0;
    const size = () => { W = c.width = innerWidth * dpr; H = c.height = innerHeight * dpr; };
    size();
    addEventListener('resize', size);
    const colours = ['#fffaf2', '#f6e0e2', '#efcad2', '#f2e4c4', '#ffffff', '#e9d3a6'];
    const count = innerWidth < 600 ? 22 : 40;
    const ps = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * W,
      y: -Math.random() * H * 0.9 - 30 * dpr,
      r: (5 + Math.random() * 6) * dpr,
      vy: (0.8 + Math.random() * 1.1) * dpr,
      ph: Math.random() * 6.28, sw: 0.4 + Math.random() * 1.1,
      rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.045,
      fl: Math.random() * 6.28, col: colours[i % colours.length]
    }));
    const t0 = performance.now(), LIFE = 9500;
    (function frame(t) {
      const age = t - t0;
      x.clearRect(0, 0, W, H);
      const fade = Math.min(1, age / 600) * (age > LIFE - 2200 ? Math.max(0, (LIFE - age) / 2200) : 1);
      for (const p of ps) {
        p.y += p.vy; p.ph += 0.016 * p.sw; p.x += Math.sin(p.ph) * 0.75 * dpr;
        p.rot += p.vr; p.fl += 0.03;
        x.save();
        x.globalAlpha = 0.9 * fade;
        x.translate(p.x, p.y); x.rotate(p.rot); x.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(p.fl)));
        x.fillStyle = p.col;
        x.shadowColor = 'rgba(60,40,30,.16)'; x.shadowBlur = 3 * dpr; x.shadowOffsetY = 1 * dpr;
        x.beginPath();
        x.moveTo(0, -p.r);
        x.bezierCurveTo(p.r * 0.95, -p.r * 0.55, p.r * 0.7, p.r * 0.75, 0, p.r);
        x.bezierCurveTo(-p.r * 0.7, p.r * 0.75, -p.r * 0.95, -p.r * 0.55, 0, -p.r);
        x.fill();
        x.restore();
      }
      if (age < LIFE) requestAnimationFrame(frame);
      else { x.clearRect(0, 0, W, H); c.hidden = true; removeEventListener('resize', size); }
    })(t0);
  }

  // --- celebrations open and close --------------------------------------
  $$('.ev-head').forEach(btn => {
    btn.addEventListener('click', () => {
      const ev = btn.closest('.ev');
      const open = !ev.classList.contains('is-open');
      ev.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  // --- countdown to the muhurtham --------------------------------------
  const cd = $('#countdown');
  const target = Date.parse(cd.dataset.target);
  const units = { d: $('[data-u=d]', cd), h: $('[data-u=h]', cd), m: $('[data-u=m]', cd), s: $('[data-u=s]', cd) };
  const shown = {};
  const istDay = ms => new Date(ms + 330 * 60000).toISOString().slice(0, 10);
  function tick() {
    const ms = target - Date.now();
    if (!(ms > 0)) {
      cd.hidden = true;
      const done = $('#cdDone');
      done.textContent = istDay(Date.now()) === istDay(target) ? 'Shubh Vivah — today is the day!' : 'Happily married · thank you for your blessings';
      done.hidden = false;
      return false;
    }
    const s = Math.floor(ms / 1000);
    const v = { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
    for (const k in v) {
      const txt = String(v[k]).padStart(2, '0');
      if (shown[k] === txt) continue;
      const el = units[k];
      el.textContent = txt;
      if (shown[k] !== undefined && root.classList.contains('is-open') && !reduce) {
        el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick');
      }
      shown[k] = txt;
    }
    return true;
  }
  (function loop() { if (tick()) setTimeout(loop, 1000 - (Date.now() % 1000) + 8); })();

  // --- "Today" / "Up next" tags on the celebrations ---------------------
  const today = istDay(Date.now());
  const evs = $$('.ev');
  const nextDate = evs.map(ev => ev.dataset.date).filter(d => d >= today).sort()[0];
  evs.forEach(ev => {
    const d = ev.dataset.date;
    if (d < today) { ev.classList.add('is-past'); return; }
    if (d !== nextDate) return;
    const days = Math.round((Date.parse(d) - Date.parse(today)) / 864e5);
    const label = days === 0 ? 'Today' : days <= 10 ? 'Up next' : '';
    if (label) {
      const tag = document.createElement('span');
      tag.className = 'ev-tag';
      tag.textContent = label;
      $('.ev-name', ev).append(tag);
    }
  });

  // --- save the date: Google Calendar link + .ics with every celebration -
  const stamp = ms => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const compact = d => d.replace(/-/g, '');
  function times(ev) {
    const { date, time, end } = ev.dataset;
    if (time) {
      const s = Date.parse(`${date}T${time}:00${IST}`);
      const e = end ? Date.parse(`${date}T${end}:00${IST}`) : s + 3 * 36e5;
      return { allDay: false, s: stamp(s), e: stamp(e) };
    }
    const next = new Date(Date.parse(date) + 864e5).toISOString().slice(0, 10);
    return { allDay: true, s: compact(date), e: compact(next) };
  }
  const main = $('.ev--main');
  const mt = times(main);
  $('#gcal').href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({
    action: 'TEMPLATE',
    text: `${COUPLE} · Wedding`,
    dates: `${mt.s}/${mt.e}`,
    details: (main.dataset.note || '') + (framed ? '' : `\nInvitation: ${baseUrl}`),
    location: main.dataset.venue || ''
  });
  const esc = s => String(s).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
  $('#icsBtn').addEventListener('click', () => {
    const now = stamp(Date.now());
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Siddesh and Sandhya//Wedding Invitation//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    evs.forEach((ev, i) => {
      const t = times(ev);
      L.push('BEGIN:VEVENT', `UID:siddesh-sandhya-${ev.dataset.date}-${i}@wedding-invite`, `DTSTAMP:${now}`,
        t.allDay ? `DTSTART;VALUE=DATE:${t.s}` : `DTSTART:${t.s}`,
        t.allDay ? `DTEND;VALUE=DATE:${t.e}` : `DTEND:${t.e}`,
        `SUMMARY:${esc(`${ev.dataset.title} · ${COUPLE}`)}`,
        `DESCRIPTION:${esc((ev.dataset.note ? ev.dataset.note + '\n' : (t.allDay ? 'Time to be announced\n' : '')) + 'Invitation: ' + baseUrl)}`);
      if (ev.dataset.venue) L.push(`LOCATION:${esc(ev.dataset.venue)}`);
      L.push('END:VEVENT');
    });
    L.push('END:VCALENDAR');
    const url = URL.createObjectURL(new Blob([L.join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'siddesh-sandhya-wedding.ics' });
    document.body.append(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 2000);
    closeMenu();
  });
  const stdBtn = $('#stdBtn'), stdMenu = $('#stdMenu');
  function closeMenu() { stdMenu.hidden = true; stdBtn.setAttribute('aria-expanded', 'false'); }
  stdBtn.addEventListener('click', e => {
    e.stopPropagation();
    const open = stdMenu.hidden;
    stdMenu.hidden = !open;
    stdBtn.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', e => { if (!stdMenu.hidden && !e.target.closest('.std')) closeMenu(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  // --- personal link maker (for the family): add #make-links to the address
  const wa = text => 'https://wa.me/?text=' + encodeURIComponent(text);
  async function copy(text, msg) {
    try { await navigator.clipboard.writeText(text); toast(msg); }
    catch { toast(text); }
  }
  const maker = $('#maker');
  const mkName = $('#mkName'), mkUrl = $('#mkUrl'), mkWa = $('#mkWa');
  const personal = () => mkName.value.trim() ? `${baseUrl}?to=${encodeURIComponent(mkName.value.trim())}` : baseUrl;
  function updateMaker() {
    const link = personal();
    mkUrl.textContent = link;
    mkWa.href = wa(`${mkName.value.trim() ? 'Dear ' + mkName.value.trim() + ', ' : ''}${SHARE_TEXT} ${link}`);
  }
  function showMaker() {
    if (location.hash !== '#make-links' && !qs.has('make')) return;
    maker.hidden = false;
    updateMaker();
  }
  mkName.addEventListener('input', updateMaker);
  $('#mkCopy').addEventListener('click', () => copy(personal(), 'Personal link copied.'));
  $('#makerClose').addEventListener('click', () => { maker.hidden = true; });
  maker.addEventListener('click', e => e.stopPropagation());
  addEventListener('hashchange', showMaker);
  showMaker();
}