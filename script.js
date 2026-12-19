/* =========================================================
   Hafıza Nebulası — Flash Card
   Saf JS, build yok, file:// ile çalışır.
   Bölümler: CONFIG · Util · Store · Parser · State · Deck · Anim · Background · UI · Input · init
   ========================================================= */
(function () {
  'use strict';

  /* ===================== CONFIG ===================== */
  const CONFIG = {
    EASE_OUT: 'power3.out',
    EASE_IN: 'power2.in',
    EASE_INOUT: 'power3.inOut',
    EASE_SPRING: 'back.out(1.7)',
    EASE_ELASTIC: 'elastic.out(1,0.5)',
    CSS_EASE_OUT: 'cubic-bezier(.22,1,.36,1)',
    D: { fast: 150, base: 300, flip: 600, fly: 500, view: 700, count: 1200 },
    SWIPE_DIST: 110,
    SWIPE_VEL: 0.5,      // px/ms
    SWIPE_MIN_FOR_VEL: 40,
    TAP_SLOP: 10,        // yön kilidi / dokunma eşiği
    QUEUE_MIN_GAP: 250,  // ilk aksiyondan bu kadar ms sonra gelen aksiyon kuyruğa alınır
    GHOSTS: [            // i=1..3 (+4: giriş için bir sonraki kademe)
      null,
      { y: 14, m: 14, s: 0.95, r: -2, o: 0.85 },
      { y: 28, m: 26, s: 0.90, r: 2.5, o: 0.60 },
      { y: 44, m: 40, s: 0.85, r: -1, o: 0.38 },
      { y: 56, m: 50, s: 0.80, r: 1, o: 0 }
    ],
    STORE_PREFIX: 'hn.v1.',
    MAX_GHOSTS: 3,
    TOAST_MAX: 3,
    TOAST_LIFE: 2800,
    SAMPLE_COUNT: 12,
    POOLS: {
      B2: [
        ['accomplish', 'başarmak'], ['acknowledge', 'kabul etmek'], ['adequate', 'yeterli'],
        ['anticipate', 'beklemek, öngörmek'], ['apparent', 'belli, görünürdeki'], ['approach', 'yaklaşım'],
        ['assume', 'varsaymak'], ['attitude', 'tutum'], ['awareness', 'farkındalık'],
        ['barely', 'zar zor, ancak'], ['beneficial', 'faydalı'], ['bias', 'önyargı'],
        ['capable', 'yetenekli, muktedir'], ['cautious', 'temkinli'], ['challenge', 'zorluk, meydan okuma'],
        ['commitment', 'bağlılık, taahhüt'], ['compromise', 'uzlaşma'], ['concern', 'endişe'],
        ['consequence', 'sonuç'], ['considerable', 'kayda değer'], ['convince', 'ikna etmek'],
        ['crucial', 'çok önemli'], ['decline', 'düşüş; reddetmek'], ['deliberately', 'kasıtlı olarak'],
        ['demanding', 'zahmetli, talepkâr'], ['distinguish', 'ayırt etmek'], ['eager', 'istekli, hevesli'],
        ['efficient', 'verimli'], ['emphasize', 'vurgulamak'], ['encounter', 'karşılaşmak'],
        ['enhance', 'geliştirmek, artırmak'], ['essential', 'temel, gerekli'], ['evaluate', 'değerlendirmek'],
        ['evidence', 'kanıt'], ['exaggerate', 'abartmak'], ['feasible', 'uygulanabilir'],
        ['frustrated', 'hayal kırıklığına uğramış'], ['genuine', 'gerçek, samimi'], ['hesitate', 'tereddüt etmek'],
        ['ignore', 'görmezden gelmek'], ['impact', 'etki'], ['inevitable', 'kaçınılmaz'],
        ['insight', 'kavrayış, içgörü'], ['maintain', 'sürdürmek, korumak'], ['obvious', 'apaçık'],
        ['occur', 'meydana gelmek'], ['overcome', 'üstesinden gelmek'], ['persuade', 'ikna etmek'],
        ['precise', 'kesin, tam'], ['pursue', 'peşinden gitmek'], ['reluctant', 'isteksiz'],
        ['rely on', 'güvenmek, dayanmak'], ['significant', 'önemli, anlamlı'], ['sufficient', 'yeterli'],
        ['suspicious', 'şüpheli'], ['tend to', 'eğiliminde olmak'], ['thorough', 'kapsamlı, eksiksiz'],
        ['vague', 'belirsiz, muğlak'], ['widespread', 'yaygın'], ['worthwhile', 'zahmete değer']
      ],
      C1: [
        ['abundant', 'bol, bereketli'], ['acquiesce', 'boyun eğmek, razı olmak'], ['adamant', 'kararlı, inatçı'],
        ['advocate', 'savunmak; savunucu'], ['aesthetic', 'estetik'], ['alleviate', 'hafifletmek'],
        ['ambiguous', 'belirsiz, iki anlamlı'], ['ameliorate', 'iyileştirmek'], ['arbitrary', 'keyfi, rastgele'],
        ['articulate', 'açıkça ifade etmek'], ['benevolent', 'iyiliksever'], ['candid', 'açık sözlü'],
        ['coherent', 'tutarlı'], ['complacent', 'kendini beğenmiş, rehavete kapılmış'], ['comprehensive', 'kapsamlı'],
        ['conscientious', 'vicdanlı, özenli'], ['contemplate', 'düşünüp taşınmak'], ['conundrum', 'çetrefil sorun'],
        ['detrimental', 'zararlı'], ['diligent', 'çalışkan, gayretli'], ['discrepancy', 'tutarsızlık'],
        ['disparity', 'eşitsizlik, fark'], ['elusive', 'yakalanması zor'], ['eloquent', 'etkili konuşan'],
        ['embark on', 'girişmek, başlamak'], ['ephemeral', 'geçici, kısa ömürlü'], ['exacerbate', 'kötüleştirmek'],
        ['explicit', 'açık, net'], ['fluctuate', 'dalgalanmak'], ['formidable', 'zorlu, heybetli'],
        ['frivolous', 'havai, ciddiyetsiz'], ['hinder', 'engellemek'], ['implicit', 'örtük, dolaylı'],
        ['indispensable', 'vazgeçilmez'], ['inherent', 'doğasında olan'], ['intricate', 'karmaşık, girift'],
        ['jeopardize', 'tehlikeye atmak'], ['meticulous', 'titiz'], ['mitigate', 'azaltmak, hafifletmek'],
        ['notorious', 'kötü şöhretli'], ['obsolete', 'modası geçmiş, eskimiş'], ['ostensibly', 'görünüşte'],
        ['paramount', 'en önemli, birincil'], ['pervasive', 'her yere yayılan'], ['pragmatic', 'pragmatik, gerçekçi'],
        ['precarious', 'tehlikeli, belirsiz'], ['prevalent', 'yaygın'], ['prudent', 'sağduyulu, tedbirli'],
        ['reconcile', 'uzlaştırmak'], ['resilient', 'dayanıklı, çabuk toparlanan'], ['scrutinize', 'dikkatle incelemek'],
        ['serendipity', 'mutlu tesadüf'], ['substantiate', 'kanıtlamak, doğrulamak'], ['superfluous', 'gereksiz, fazlalık'],
        ['tenacious', 'azimli, inatçı'], ['tentative', 'geçici, kesin olmayan'], ['ubiquitous', 'her yerde bulunan'],
        ['undermine', 'baltalamak'], ['unprecedented', 'eşi görülmemiş'], ['versatile', 'çok yönlü']
      ]
    },
    SAMPLE: [
      ['ephemeral', 'geçici'],
      ['resilient', 'dayanıklı'],
      ['serendipity', 'mutlu tesadüf'],
      ['meticulous', 'titiz'],
      ['ubiquitous', 'her yerde bulunan'],
      ['eloquent', 'etkili konuşan'],
      ['ambiguous', 'belirsiz'],
      ['diligent', 'çalışkan'],
      ['inevitable', 'kaçınılmaz'],
      ['benevolent', 'iyiliksever'],
      ['candid', 'açık sözlü'],
      ['tenacious', 'azimli']
    ]
  };

  /* ===================== Util ===================== */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));
  const G = () => window.gsap || null;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const mqReduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const mqHover = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : null;
  let REDUCED = !!(mqReduced && mqReduced.matches);
  const canHover = () => !!(mqHover && mqHover.matches);
  const mqSmall = window.matchMedia ? window.matchMedia('(max-width: 600px)') : null;
  const num = (v) => { const n = Math.floor(Number(v)); return Number.isFinite(n) && n > 0 ? n : 0; };
  const uid = (() => { let n = 0; return () => 'c' + Date.now().toString(36) + (n++).toString(36); })();
  const tweenP = (fn) => new Promise((resolve) => { fn(resolve); });
  function reflow(el) { void el.offsetWidth; }
  function restartClass(el, cls) { el.classList.remove(cls); reflow(el); el.classList.add(cls); }
  function fmtTime(ms) {
    const s = Math.max(0, Math.round(ms / 1000));
    const m = Math.floor(s / 60);
    return String(m).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }
  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* ===================== Store ===================== */
  const Store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(CONFIG.STORE_PREFIX + key);
        if (raw == null) return fallback;
        return JSON.parse(raw);
      } catch (e) {
        try { localStorage.removeItem(CONFIG.STORE_PREFIX + key); } catch (_) { /* yok say */ }
        return fallback;
      }
    },
    set(key, val) {
      try { localStorage.setItem(CONFIG.STORE_PREFIX + key, JSON.stringify(val)); } catch (e) { /* kota/erişim yok */ }
    },
    remove(key) { try { localStorage.removeItem(CONFIG.STORE_PREFIX + key); } catch (e) { /* yok say */ } }
  };

  /* ===================== Parser ===================== */
  const Parser = {
    splitLine(line) {
      if (line.indexOf('\t') !== -1) return line.split('\t');
      if (line.indexOf(';') !== -1) return line.split(';');
      if (/\s[-–]\s/.test(line)) return line.split(/\s+[-–]\s+/);
      return [line];
    },
    parse(text) {
      const cards = [];
      let skipped = 0;
      const lines = String(text || '').split(/\r?\n/);
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].replace(/\r/g, '');
        if (!line.trim()) continue; // tamamen boş satır: sayılmaz
        const cols = Parser.splitLine(line).map((c) => c.trim());
        if (cols.length < 2 || !cols[0] || !cols[1]) { skipped++; continue; }
        cards.push([cols[0], cols[1]]);
      }
      return { cards: cards, skipped: skipped };
    }
  };

  /* ===================== State ===================== */
  const State = {
    view: 'create',
    prefs: { shuffle: true, swap: false, pools: ['B2', 'C1'] },
    saved: [],          // [{front, back}]
    session: null,      // { all:[card], deck:[card], stats, segStart }
    flipped: false
  };

  function newStats() {
    return { correct: 0, wrong: 0, saved: 0, streak: 0, bestStreak: 0, noFlip: 0, elapsed: 0 };
  }

  /* Sık çağrılır (her aksiyon/çevirme): yazımı birleştirip animasyon dışına ertele.
     Sayfa gizlenince / kapanınca hemen yazılır. */
  let persistT = 0;
  function persistSession() {
    if (persistT) return;
    persistT = setTimeout(flushSession, 600);
  }
  function flushSession() {
    clearTimeout(persistT);
    persistT = 0;
    writeSession();
  }
  function writeSession() {
    const s = State.session;
    if (!s || !s.deck.length) { Store.remove('session'); return; }
    Store.set('session', {
      all: s.all,
      deck: s.deck.map((c) => c.id),
      stats: Object.assign({}, s.stats, { elapsed: s.stats.elapsed + (Date.now() - s.segStart) }),
      savedAt: Date.now()
    });
  }

  function loadSession() {
    if (persistT) flushSession();
    const raw = Store.get('session', null);
    try {
      if (!raw || !Array.isArray(raw.all) || !Array.isArray(raw.deck)) return null;
      const byId = {};
      const all = raw.all.filter((c) => c && typeof c.front === 'string' && typeof c.back === 'string' && c.id)
        .map((c) => ({ id: String(c.id), front: c.front, back: c.back, wrongCount: num(c.wrongCount), flippedOnce: !!c.flippedOnce, result: c.result === 'correct' || c.result === 'saved' ? c.result : null }));
      all.forEach((c) => { byId[c.id] = c; });
      const deck = raw.deck.map((id) => byId[id]).filter(Boolean);
      if (!deck.length) return null;
      const stats = newStats();
      const rs = raw.stats && typeof raw.stats === 'object' ? raw.stats : {};
      Object.keys(stats).forEach((k) => { stats[k] = num(rs[k]); });
      return { all: all, deck: deck, stats: stats, segStart: Date.now() };
    } catch (e) {
      Store.remove('session');
      return null;
    }
  }

  function setView(name) {
    State.view = name;
    document.body.setAttribute('data-current-view', name);
  }

  function persistSaved() { Store.set('saved', State.saved); }
  function persistPrefs() { Store.set('prefs', State.prefs); }

  /* ===================== Deck (saf mantık) ===================== */
  const Deck = {
    build(pairs, opts) {
      const list = pairs.map((p) => ({
        id: uid(),
        front: opts.swap ? p[1] : p[0],
        back: opts.swap ? p[0] : p[1],
        wrongCount: 0, flippedOnce: false, result: null
      }));
      if (opts.shuffle) shuffle(list);
      return { all: list.slice(), deck: list.slice(), stats: newStats(), segStart: Date.now() };
    },
    current(s) { return s && s.deck[0] ? s.deck[0] : null; },
    correct(s) {
      const c = s.deck.shift();
      if (!c) return null;
      c.result = 'correct';
      s.stats.correct++;
      s.stats.streak++;
      if (s.stats.streak > s.stats.bestStreak) s.stats.bestStreak = s.stats.streak;
      if (!c.flippedOnce) s.stats.noFlip++;
      return c;
    },
    wrong(s) {
      const c = s.deck.shift();
      if (!c) return null;
      c.wrongCount++;
      c.flippedOnce = false;
      s.stats.wrong++;
      s.stats.streak = 0;
      const r = s.deck.length;
      const min = Math.min(3, r);
      const idx = min + Math.floor(Math.random() * (r - min + 1)); // [min, r]
      s.deck.splice(idx, 0, c);
      return c;
    },
    save(s, savedList) {
      const c = s.deck.shift();
      if (!c) return null;
      c.result = 'saved';
      s.stats.saved++;
      Deck.addSaved(savedList, c.front, c.back);
      return c;
    },
    addSaved(list, front, back) {
      const exists = list.some((x) => x.front === front && x.back === back);
      if (!exists) list.push({ front: front, back: back });
      return !exists;
    },
    summary(s) {
      const total = s.all.length;
      const firstTry = s.all.filter((c) => c.result === 'correct' && c.wrongCount === 0).length;
      const savedN = s.all.filter((c) => c.result === 'saved').length;
      const hardest = s.all.filter((c) => c.wrongCount > 0)
        .sort((a, b) => b.wrongCount - a.wrongCount).slice(0, 5);
      return {
        total: total,
        firstTry: firstTry,
        wrong: s.stats.wrong,
        saved: savedN,
        bestStreak: s.stats.bestStreak,
        noFlip: s.stats.noFlip,
        elapsed: s.stats.elapsed,
        pct: total ? Math.round((firstTry / total) * 100) : 0,
        hardest: hardest,
        wrongCards: s.all.filter((c) => c.wrongCount > 0)
      };
    }
  };

  /* ===================== Anim ===================== */
  const Anim = {
    /* Sayı sayma */
    count(node, to, dur) {
      const from = parseInt(node.dataset.val || node.textContent, 10) || 0;
      node.dataset.val = String(to);
      const g = G();
      if (!g || REDUCED || from === to) { node.textContent = String(to); return Promise.resolve(); }
      const o = { v: from };
      if (node._tw) node._tw.kill();
      return tweenP((done) => {
        node._tw = g.to(o, {
          v: to, duration: (dur || CONFIG.D.base) / 1000, ease: dur && dur > 600 ? 'power2.out' : CONFIG.EASE_OUT,
          onUpdate: () => { node.textContent = String(Math.round(o.v)); },
          onComplete: () => { node.textContent = String(to); done(); }
        });
      });
    },
    bump(node, strength) {
      const g = G();
      if (!g || REDUCED) return;
      g.fromTo(node, { scale: 1 }, { scale: strength || 1.25, duration: 0.12, yoyo: true, repeat: 1, ease: 'power2.out', clearProps: 'transform' });
    },
    pop(node) {
      const g = G();
      if (!g || REDUCED) return;
      g.killTweensOf(node);
      g.timeline().fromTo(node, { scale: 1 }, { scale: 1.15, duration: 0.1, ease: 'power2.out' })
        .to(node, { scale: 1, duration: 0.15, ease: CONFIG.EASE_SPRING, clearProps: 'transform' });
    },
    shake(node) {
      const g = G();
      if (!g || REDUCED) return Promise.resolve();
      return tweenP((done) => {
        g.fromTo(node, { x: 0 }, {
          keyframes: { x: [0, -14, 12, -8, 6, 0] }, duration: 0.38, ease: 'none',
          onComplete: done
        });
      });
    },

    /* Görünüm geçişi (A15) */
    async switchView(fromEl, toEl, opts) {
      opts = opts || {};
      const g = G();
      fromEl.classList.add('is-transit');
      toEl.classList.add('is-transit');
      if (g && !REDUCED) {
        await tweenP((done) => g.to(fromEl, Object.assign({ opacity: 0, y: -20, duration: 0.35, ease: CONFIG.EASE_IN, onComplete: done }, opts.out || {})));
      } else if (g) {
        await tweenP((done) => g.to(fromEl, { opacity: 0, duration: 0.15, onComplete: done }));
      }
      fromEl.hidden = true;
      fromEl.classList.remove('is-active', 'is-transit');
      if (g) g.set(fromEl, { clearProps: 'all' });
      toEl.hidden = false;
      toEl.classList.add('is-active');
      window.scrollTo(0, 0);
      if (opts.beforeIn) opts.beforeIn();
      if (g && !REDUCED && !opts.skipIn) {
        await tweenP((done) => g.fromTo(toEl, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, ease: CONFIG.EASE_OUT, onComplete: done, clearProps: 'transform,opacity' }));
      } else if (g && !opts.skipIn) {
        await tweenP((done) => g.fromTo(toEl, { opacity: 0 }, { opacity: 1, duration: 0.15, onComplete: done, clearProps: 'opacity' }));
      }
      toEl.classList.remove('is-transit');
    },

    /* Açılış (A1) */
    intro() {
      const root = document.documentElement;
      const g = G();
      const title = $('#heroTitle');
      const sub = $('#heroSub');
      const panel = $('#createPanel');
      const banner = $('#resumeBanner');
      if (!g || REDUCED) { root.classList.remove('intro-pending'); return; }
      UI.splitTitle(title);
      const chars = $$('.ch', title);
      g.set(chars, { y: 40, opacity: 0, rotateX: -60 });
      g.set([sub, panel], { opacity: 0 });
      if (!banner.hidden) g.set(banner, { opacity: 0 });
      root.classList.remove('intro-pending');
      const tl = g.timeline({ delay: 0.25 });
      tl.to(chars, { y: 0, opacity: 1, rotateX: 0, duration: 0.9, ease: 'power4.out', stagger: 0.03 })
        .fromTo(sub, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: CONFIG.EASE_OUT }, 0.3)
        .fromTo(panel, { y: 30, scale: 0.97, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.8, ease: CONFIG.EASE_OUT, clearProps: 'transform' }, 0.55);
      if (!banner.hidden) tl.fromTo(banner, { y: -12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: CONFIG.EASE_OUT, clearProps: 'transform' }, 0.7);
    },

    /* Dağıtım (A3) — create panelinden çalışma görünümüne */
    async deal(n, createView, studyView, onShown) {
      const g = G();
      const deck = UI.els.deck;
      const bar = UI.els.studyBar;
      const actions = $$('.action', UI.els.studyActions);
      if (!g || REDUCED) {
        await Anim.switchView(createView, studyView, { beforeIn: onShown });
        return;
      }
      await tweenP((done) => g.to(createView, { opacity: 0, scale: 0.95, duration: 0.4, ease: CONFIG.EASE_IN, onComplete: done }));
      createView.hidden = true;
      createView.classList.remove('is-active');
      g.set(createView, { clearProps: 'all' });
      studyView.hidden = false;
      studyView.classList.add('is-active', 'is-transit');
      window.scrollTo(0, 0);
      if (onShown) onShown();
      g.set(deck, { opacity: 0 });
      g.set(bar, { y: -20, opacity: 0 });
      g.set(actions, { y: 20, opacity: 0 });

      const r = deck.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const layer = UI.els.fx;
      const count = Math.min(12, Math.max(1, n));
      const minis = [];
      for (let i = 0; i < count; i++) {
        const m = el('div', 'mini-card');
        layer.appendChild(m);
        minis.push(m);
      }
      const mid = (count - 1) / 2;
      g.set(minis, { x: cx - 60, y: cy - 40, scale: 0.5, opacity: 0, rotation: 0 });
      const spread = Math.min(30, (window.innerWidth * 0.36) / Math.max(1, count));
      await tweenP((done) => {
        const tl = g.timeline({ onComplete: done });
        tl.to(minis, {
          opacity: 1, scale: 1, duration: 0.4, ease: CONFIG.EASE_OUT, stagger: 0.03,
          rotation: (i) => count === 1 ? 0 : -30 + (60 * i) / (count - 1),
          x: (i) => cx - 60 + (i - mid) * spread,
          y: (i) => cy - 40 + Math.abs(i - mid) * 4 - 20
        }, 0)
          .to(minis, { x: cx - 60, y: cy - 40, rotation: 0, scaleX: r.width / 120, scaleY: r.height / 80, duration: 0.3, ease: CONFIG.EASE_INOUT, stagger: 0.01 }, 0.62)
          .to(minis, { opacity: 0, duration: 0.12 }, 0.98)
          .to(deck, { opacity: 1, duration: 0.2, clearProps: 'opacity' }, 0.92)
          .to(bar, { y: 0, opacity: 1, duration: 0.45, ease: CONFIG.EASE_OUT, clearProps: 'transform,opacity' }, 0.7)
          .to(actions, { y: 0, opacity: 1, duration: 0.4, ease: CONFIG.EASE_OUT, stagger: 0.08, clearProps: 'transform,opacity' }, 0.75);
      });
      minis.forEach((m) => m.remove());
      studyView.classList.remove('is-transit');
    },

    /* Çevirme kaldırma + parlama (A4) — rotasyon CSS'te */
    flipFx() {
      if (REDUCED) return;
      restartClass(UI.els.lift, 'is-lifting');
      restartClass(UI.els.card, 'is-sheen');
    },

    /* Uçan klon: gerçek kartın o anki görünümünün kopyası, fx-layer içinde */
    makeClone() {
      const g = G();
      const shell = UI.els.shell;
      const r = UI.els.deck.getBoundingClientRect(); // shell'in dönüşümsüz kutusu
      const c = shell.cloneNode(true);
      c.removeAttribute('id');
      $$('[id]', c).forEach((n) => n.removeAttribute('id'));
      $$('[tabindex]', c).forEach((n) => n.removeAttribute('tabindex'));
      $$('[role]', c).forEach((n) => n.removeAttribute('role'));
      $$('[aria-live]', c).forEach((n) => n.removeAttribute('aria-live'));
      c.classList.add('fx-clone');
      c.setAttribute('aria-hidden', 'true');
      const tilt = c.querySelector('.card-tilt');
      if (tilt) tilt.classList.remove('is-hover');
      c.style.left = r.left + 'px';
      c.style.top = r.top + 'px';
      c.style.width = r.width + 'px';
      c.style.height = r.height + 'px';
      c.style.right = 'auto';
      c.style.bottom = 'auto';
      c.style.opacity = '';
      c.style.willChange = 'transform, opacity';
      UI.els.fx.appendChild(c);
      g.set(c, {
        x: g.getProperty(shell, 'x') || 0,
        y: g.getProperty(shell, 'y') || 0,
        rotation: g.getProperty(shell, 'rotation') || 0,
        scale: g.getProperty(shell, 'scale') || 1
      });
      return c;
    },

    /* Doğru (A6) */
    async correct(clone, fromDrag, reveal) {
      const g = G();
      const card = clone.querySelector('.card');
      card.classList.add('glow-correct');
      const r = clone.getBoundingClientRect();
      Background.boost(400);
      Anim.confetti({
        particleCount: 40, spread: 70, startVelocity: 35, ticks: 120,
        origin: { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight },
        colors: ['#2EE59D', '#22D3EE', '#FFFFFF']
      });
      if (!fromDrag) await sleep(100);
      reveal();
      await tweenP((done) => g.to(clone, {
        x: window.innerWidth * 1.2, y: '-=40', rotation: 25, duration: CONFIG.D.fly / 1000, ease: CONFIG.EASE_IN, onComplete: done
      }));
    },

    /* Yanlış (A8) */
    async wrong(clone, fromDrag, reveal) {
      const g = G();
      const card = clone.querySelector('.card');
      card.classList.add('glow-wrong');
      restartClass(UI.els.vignette, 'is-on');
      if (!fromDrag) await Anim.shake(clone);
      reveal();
      const w = clone.offsetWidth;
      await tweenP((done) => g.to(clone, {
        x: '+=' + (-0.6 * w), y: '+=30', rotation: fromDrag ? '+=0' : -6, scale: 0.85, opacity: 0, duration: 0.45, ease: CONFIG.EASE_INOUT, onComplete: done
      }));
      const ghostsOn = UI.els.ghosts.filter((x) => !x.classList.contains('is-off'));
      if (ghostsOn[0]) restartClass(ghostsOn[0], 'is-flash');
    },

    /* Kaydet (A9) */
    async save(clone, fromDrag, reveal) {
      const g = G();
      const badge = UI.els.badge;
      const r = UI.els.deck.getBoundingClientRect();
      const b = badge.getBoundingClientRect();
      const dx = (b.left + b.width / 2) - (r.left + r.width / 2);
      const dy = (b.top + b.height / 2) - (r.top + r.height / 2);
      reveal();
      await tweenP((done) => {
        const tl = g.timeline({ onComplete: done });
        tl.to(clone, { x: dx, duration: 0.6, ease: 'power1.in' }, 0)
          .to(clone, { y: dy, duration: 0.6, ease: 'power2.out' }, 0)
          .to(clone, { scale: 0.12, rotation: 0, duration: 0.42, ease: 'power2.out' }, 0)
          .to(clone, { opacity: 0, duration: 0.12, ease: 'none' }, 0.48);
      });
      Anim.badgeHit();
    },
    badgeHit() {
      const g = G();
      const badge = UI.els.badge;
      restartClass(badge, 'is-glow');
      if (!g || REDUCED) return;
      g.killTweensOf(badge);
      g.timeline().fromTo(badge, { scale: 1 }, { scale: 1.35, duration: 0.12, ease: 'power2.out' })
        .to(badge, { scale: 1, duration: 0.7, ease: CONFIG.EASE_ELASTIC, clearProps: 'transform' });
      const b = badge.getBoundingClientRect();
      Anim.confetti({
        particleCount: 12, spread: 360, startVelocity: 14, ticks: 60, gravity: 0.6, scalar: 0.8,
        shapes: ['star'], colors: ['#FFC24B', '#FFE08A', '#FFFFFF'],
        origin: { x: (b.left + b.width / 2) / window.innerWidth, y: (b.top + b.height / 2) / window.innerHeight }
      });
    },

    /* "+1" yükselen sayı (wow 3) */
    plusOne(type) {
      const g = G();
      if (!g || REDUCED) return;
      const btn = type === 'correct' ? UI.els.btnCorrect : type === 'wrong' ? UI.els.btnWrong : UI.els.btnSave;
      const r = btn.getBoundingClientRect();
      if (!r.width) return;
      const n = el('span', 'plus-one is-' + type, '+1');
      UI.els.fx.appendChild(n);
      g.set(n, { x: r.left + r.width / 2, y: r.top - 4, xPercent: -50, yPercent: -100, opacity: 1 });
      g.to(n, { y: '-=36', opacity: 0, duration: 0.65, ease: 'power2.out', onComplete: () => n.remove() });
    },

    /* Animasyonsuz çıkış (reduced / gsap yok) */
    quickOut() {
      const shell = UI.els.shell;
      const g = G();
      if (g) return tweenP((done) => g.to(shell, { opacity: 0, duration: 0.15, ease: 'none', onComplete: done }));
      shell.style.opacity = '0';
      return Promise.resolve();
    },

    /* Yeni kart (A10) — reduced / gsap yok yolu */
    async cardIn() {
      const g = G();
      const shell = UI.els.shell;
      if (!g) { shell.style.transform = ''; shell.style.opacity = ''; return; }
      if (REDUCED) {
        g.set(shell, { clearProps: 'transform' });
        await tweenP((done) => g.fromTo(shell, { opacity: 0 }, { opacity: 1, duration: 0.15, ease: 'none', onComplete: done, clearProps: 'opacity' }));
        return;
      }
      g.set(shell, { x: 0, y: 12, rotation: 0, scale: 0.955, opacity: 0 });
      await tweenP((done) => g.to(shell, { y: 0, scale: 1, opacity: 1, duration: 0.35, ease: CONFIG.EASE_OUT, onComplete: done, clearProps: 'transform,opacity' }));
    },

    /* Swipe geri dönüş (A11) */
    springBack() {
      const g = G();
      const shell = UI.els.shell;
      UI.setOverlay(null, 0);
      if (!g) { shell.style.transform = ''; return Promise.resolve(); }
      return tweenP((done) => g.to(shell, { x: 0, y: 0, rotation: 0, duration: REDUCED ? 0.15 : 0.6, ease: REDUCED ? 'none' : CONFIG.EASE_ELASTIC, onComplete: () => { shell.style.willChange = ''; done(); }, clearProps: 'transform' }));
    },

    /* Seri (A7) */
    streak(n) {
      const pop = UI.els.streakPop;
      pop.textContent = n + "'li seri!";
      pop.hidden = false;
      const br = UI.els.studyBar.getBoundingClientRect();
      // Masaüstü: barın 16px altı. Mobil: barın ortasında, barın üzerinde (kartı örtmesin)
      pop.style.top = (mqSmall && mqSmall.matches)
        ? Math.round(br.top + br.height / 2 - pop.offsetHeight / 2) + 'px'
        : Math.round(br.bottom + 16) + 'px';
      const g = G();
      if (!REDUCED) {
        Anim.confetti({ particleCount: 80, angle: 60, spread: 60, startVelocity: 55, origin: { x: 0, y: 0.75 }, colors: ['#7C5CFF', '#22D3EE', '#FF4FD8', '#FFC24B'] });
        Anim.confetti({ particleCount: 80, angle: 120, spread: 60, startVelocity: 55, origin: { x: 1, y: 0.75 }, colors: ['#7C5CFF', '#22D3EE', '#FF4FD8', '#FFC24B'] });
      }
      if (g && !REDUCED) {
        g.killTweensOf(pop);
        g.timeline()
          .fromTo(pop, { scale: 0, xPercent: -50, x: 0, y: -12, opacity: 1 }, { scale: 1, y: 0, duration: 0.5, ease: CONFIG.EASE_SPRING })
          .to(pop, { opacity: 0, y: -16, duration: 0.3, ease: CONFIG.EASE_IN, delay: 1.5, onComplete: () => { pop.hidden = true; g.set(pop, { clearProps: 'transform,opacity' }); } });
      } else {
        clearTimeout(Anim._streakT);
        Anim._streakT = setTimeout(() => { pop.hidden = true; }, 1800);
      }
    },

    /* Özet (A14) */
    async summaryIn(view, sum) {
      const g = G();
      const ring = UI.els.ringFill;
      const C = 2 * Math.PI * 86;
      ring.style.strokeDasharray = C.toFixed(2);
      const target = C * (1 - sum.pct / 100);
      const boxes = $$('.sum-box', view);
      const nums = [
        [$('#sTotal'), sum.total], [$('#sFirst'), sum.firstTry], [$('#sWrong'), sum.wrong],
        [$('#sSaved'), sum.saved], [$('#sStreak'), sum.bestStreak]
      ];
      $('#sTime').textContent = fmtTime(sum.elapsed);
      if (!g || REDUCED) {
        ring.style.strokeDashoffset = target.toFixed(2);
        $('#ringPct').textContent = String(sum.pct);
        nums.forEach((p) => { p[0].textContent = String(p[1]); });
        return;
      }
      ring.style.strokeDashoffset = C.toFixed(2);
      nums.forEach((p) => { p[0].textContent = '0'; p[0].dataset.val = '0'; });
      $('#ringPct').textContent = '0'; $('#ringPct').dataset.val = '0';
      g.fromTo(boxes, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: CONFIG.EASE_OUT, stagger: 0.08, delay: 0.15, clearProps: 'transform,opacity' });
      const hl = $$('.hardest-list li', view);
      if (hl.length) g.fromTo(hl, { x: -16, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: CONFIG.EASE_OUT, stagger: 0.06, delay: 0.5, clearProps: 'transform,opacity' });
      const sb = $$('.sum-actions .btn', view).filter((b) => !b.hidden);
      if (sb.length) g.fromTo(sb, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: CONFIG.EASE_OUT, stagger: 0.06, delay: 0.6, clearProps: 'transform,opacity' });
      const o = { off: C };
      g.to(o, { off: target, duration: 1.4, ease: 'power2.out', delay: 0.2, onUpdate: () => { ring.style.strokeDashoffset = o.off.toFixed(2); } });
      Anim.count($('#ringPct'), sum.pct, 1400);
      nums.forEach((p) => Anim.count(p[0], p[1], CONFIG.D.count));
      if (sum.pct >= 70) Anim.rain(3000);
    },
    rain(ms) {
      if (REDUCED || !window.confetti) return;
      const end = Date.now() + ms;
      const colors = ['#7C5CFF', '#22D3EE', '#FF4FD8', '#2EE59D', '#FFC24B'];
      (function frame() {
        Anim.confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0, y: 0.6 }, colors: colors });
        Anim.confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1, y: 0.6 }, colors: colors });
        if (Date.now() < end && State.view === 'summary') requestAnimationFrame(frame);
      })();
    },

    confetti(opts) {
      if (REDUCED || typeof window.confetti !== 'function') return;
      try { window.confetti(Object.assign({ disableForReducedMotion: true, zIndex: 65 }, opts)); } catch (e) { /* yok say */ }
    },

    /* Toast (A17) */
    toastIn(node) {
      const g = G();
      if (!g || REDUCED) return;
      g.fromTo(node, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: CONFIG.EASE_SPRING });
    },
    toastOut(node) {
      const g = G();
      if (!g || REDUCED) { node.remove(); return; }
      g.to(node, { opacity: 0, y: 10, duration: 0.25, ease: CONFIG.EASE_IN, onComplete: () => node.remove() });
    },

    /* Drawer (A18) */
    async drawerIn(drawer, backdrop) {
      const g = G();
      if (!g || REDUCED) return;
      const mobile = window.innerWidth <= 720;
      g.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'none' });
      const items = $$('.saved-item', drawer).slice(0, 14);
      if (items.length) g.fromTo(items, { x: 24, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, ease: CONFIG.EASE_OUT, stagger: 0.04, delay: 0.12, clearProps: 'transform,opacity' });
      return tweenP((done) => g.fromTo(drawer, mobile ? { yPercent: 100 } : { xPercent: 100 }, { xPercent: 0, yPercent: 0, duration: 0.45, ease: CONFIG.EASE_OUT, clearProps: 'transform', onComplete: done }));
    },
    drawerOut(drawer, backdrop) {
      const g = G();
      if (!g || REDUCED) return Promise.resolve();
      const mobile = window.innerWidth <= 720;
      g.to(backdrop, { opacity: 0, duration: 0.3, ease: 'none' });
      return tweenP((done) => g.to(drawer, Object.assign(mobile ? { yPercent: 100 } : { xPercent: 100 }, { duration: 0.35, ease: CONFIG.EASE_IN, onComplete: () => { g.set([drawer, backdrop], { clearProps: 'all' }); done(); } })));
    },
    collapse(item) {
      const g = G();
      if (!g || REDUCED) return Promise.resolve();
      const h = item.offsetHeight;
      return tweenP((done) => g.fromTo(item, { height: h }, { height: 0, opacity: 0, x: 40, duration: 0.3, ease: CONFIG.EASE_INOUT, onComplete: done }));
    },
    modalIn(modal, backdrop) {
      const g = G();
      if (!g || REDUCED) return;
      g.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.25 });
      g.fromTo(modal, { opacity: 0, scale: 0.94, xPercent: -50, yPercent: -46, x: 0, y: 0 }, { opacity: 1, scale: 1, yPercent: -50, duration: 0.4, ease: CONFIG.EASE_SPRING });
    },
    modalOut(modal, backdrop) {
      const g = G();
      if (!g || REDUCED) return Promise.resolve();
      g.to(backdrop, { opacity: 0, duration: 0.2 });
      return tweenP((done) => g.to(modal, { opacity: 0, scale: 0.96, duration: 0.2, ease: CONFIG.EASE_IN, onComplete: () => { g.set([modal, backdrop], { clearProps: 'all' }); done(); } }));
    }
  };

  /* ===================== Background ===================== */
  const Background = {
    canvas: null, ctx: null, parts: [], w: 0, h: 0, dpr: 1,
    running: false, raf: 0, last: 0, boostUntil: 0,
    mx: 0, my: 0, px: 0, py: 0,
    init() {
      this.canvas = $('#stars');
      if (!this.canvas || !this.canvas.getContext) return;
      this.ctx = this.canvas.getContext('2d');
      this.resize();
      let t = 0;
      window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => this.resize(), 150); });
      window.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        this.mx = (e.clientX / window.innerWidth) * 2 - 1;
        this.my = (e.clientY / window.innerHeight) * 2 - 1;
      }, { passive: true });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) this.stop(); else this.start();
      });
      this.start();
    },
    resize() {
      this.dpr = Math.min(2, window.devicePixelRatio || 1);
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.canvas.width = Math.round(this.w * this.dpr);
      this.canvas.height = Math.round(this.h * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      const n = this.w < 720 ? 45 : 90;
      if (this.parts.length !== n) {
        this.parts = [];
        for (let i = 0; i < n; i++) this.parts.push(this.make(true));
      } else {
        this.parts.forEach((p) => { if (p.x > this.w) p.x = Math.random() * this.w; if (p.y > this.h) p.y = Math.random() * this.h; });
      }
      this.draw(0);
    },
    make(anywhere) {
      const r = rand(0.5, 1.8);
      return {
        x: Math.random() * this.w,
        y: anywhere ? Math.random() * this.h : this.h + 5,
        r: r,
        vy: rand(4, 14) * (r / 1.8 + 0.4),   // px/s
        ph: Math.random() * Math.PI * 2,
        tw: rand(0.6, 2.2),
        hue: Math.random() < 0.25 ? (Math.random() < 0.5 ? '200,240,255' : '255,200,245') : '244,242,255'
      };
    },
    start() {
      if (this.running || !this.ctx) return;
      if (REDUCED) { this.draw(0); return; }
      this.running = true;
      this.last = performance.now();
      // Dokunmatik cihazlarda 30 fps yeterli (pil/ısı). Ara karelerde rAF istenmez,
      // böylece ana thread her vsync'te uyanmaz. Masaüstünde tam hız.
      const lite = !canHover();
      const loop = (now) => {
        this.raf = 0;
        if (!this.running) return;
        const dt = Math.min(0.05, (now - this.last) / 1000); // sekme dönüşünde sıçrama yok
        this.last = now;
        this.draw(dt, now);
        if (lite) this.tmr = setTimeout(() => { this.tmr = 0; if (this.running) this.raf = requestAnimationFrame(loop); }, 18);
        else this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    },
    stop() { this.running = false; cancelAnimationFrame(this.raf); clearTimeout(this.tmr); this.raf = this.tmr = 0; },
    boost(ms) { this.boostUntil = performance.now() + ms; },
    draw(dt, now) {
      const ctx = this.ctx;
      if (!ctx) return;
      now = now || performance.now();
      const speed = now < this.boostUntil ? 9 : 1;
      this.px += (this.mx * 12 - this.px) * 0.05;
      this.py += (this.my * 12 - this.py) * 0.05;
      ctx.clearRect(0, 0, this.w, this.h);
      for (let i = 0; i < this.parts.length; i++) {
        const p = this.parts[i];
        p.y -= p.vy * dt * speed;
        if (p.y < -5) { Object.assign(p, this.make(false)); }
        const depth = p.r / 1.8;
        const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(p.ph + now / 1000 * p.tw));
        const x = p.x + this.px * depth;
        const y = p.y + this.py * depth;
        ctx.globalAlpha = a * (0.5 + depth * 0.5);
        ctx.fillStyle = 'rgb(' + p.hue + ')';
        ctx.beginPath();
        ctx.arc(x, y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
    onReducedChange() {
      if (REDUCED) { this.stop(); this.draw(0); } else this.start();
    }
  };

  /* ===================== UI ===================== */
  const UI = {
    els: {},
    busy: false,
    queued: null,

    cache() {
      const E = this.els;
      E.views = {};
      $$('[data-view]').forEach((v) => { E.views[v.dataset.view] = v; });
      E.input = $('#dataInput');
      E.pcCards = $('#pcCards');
      E.pcSkipped = $('#pcSkipped');
      E.pcSkipWrap = $('#pcSkipWrap');
      E.optShuffle = $('#optShuffle');
      E.optSwap = $('#optSwap');
      E.banner = $('#resumeBanner');
      E.bannerText = $('#resumeText');
      E.studyBar = $('#studyBar');
      E.studyActions = $('#studyActions');
      E.progress = $('#progress');
      E.progressFill = $('#progressFill');
      E.cntCorrect = $('#cntCorrect');
      E.cntWrong = $('#cntWrong');
      E.cntLeft = $('#cntLeft');
      E.cntStreak = $('#cntStreak');
      E.streakStat = $('#streakStat');
      E.statsLive = $('#statsLive');
      E.deck = $('#deck');
      E.ghosts = $$('.ghost', E.deck); // sıra: lvl3, lvl2, lvl1
      E.shell = $('#cardShell');
      E.tilt = $('#cardTilt');
      E.lift = $('#cardLift');
      E.card = $('#card');
      E.frontText = $('#frontText');
      E.backText = $('#backText');
      E.cardLive = $('#cardLive');
      E.overlay = $('#swipeOverlay');
      E.overlayLabel = $('#swipeLabel');
      E.badge = $('#savedBadge');
      E.savedCount = $('#savedCount');
      E.savedCountLive = $('#savedCountLive');
      E.drawer = $('#drawer');
      E.drawerBackdrop = $('#drawerBackdrop');
      E.savedList = $('#savedList');
      E.savedEmpty = $('#savedEmpty');
      E.drawerCount = $('#drawerCount');
      E.helpModal = $('#helpModal');
      E.helpBackdrop = $('#helpBackdrop');
      E.streakPop = $('#streakPop');
      E.fx = $('#fx-layer');
      E.frontHint = $('#frontHint');
      E.sparkTrack = $('#progressSparkTrack');
      E.spark = $('#progressSpark');
      E.btnCorrect = $('#btnCorrect');
      E.btnWrong = $('#btnWrong');
      E.btnSave = $('#btnSave');
      E.toasts = $('#toasts');
      E.vignette = $('#vignette');
      E.ringFill = $('#ringFill');
    },

    splitTitle(title) {
      if (title.classList.contains('is-split')) return;
      const text = title.textContent;
      title.textContent = '';
      title.setAttribute('aria-label', text);
      text.split(' ').forEach((w, wi, arr) => {
        const word = el('span', 'word');
        word.setAttribute('aria-hidden', 'true');
        for (const ch of w) word.appendChild(el('span', 'ch', ch));
        title.appendChild(word);
        if (wi < arr.length - 1) title.appendChild(document.createTextNode(' '));
      });
      title.classList.add('is-split');
      UI.measureTitle(title);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => UI.measureTitle(title));
    },
    measureTitle(title) {
      // her harfe başlığın tamamına yayılan gradient'in kendi dilimini ver
      const tr = title.getBoundingClientRect();
      $$('.ch', title).forEach((c) => {
        const r = c.getBoundingClientRect();
        c.style.setProperty('--bw', tr.width + 'px');
        c.style.setProperty('--bx', (tr.left - r.left) + 'px');
      });
    },

    /* --- Toast --- */
    toast(msg, type) {
      const t = el('div', 'toast' + (type ? ' is-' + type : ''), msg);
      this.els.toasts.appendChild(t);
      const all = $$('.toast', this.els.toasts);
      while (all.length > CONFIG.TOAST_MAX) { const o = all.shift(); clearTimeout(o._t); o.remove(); }
      Anim.toastIn(t);
      t._t = setTimeout(() => Anim.toastOut(t), CONFIG.TOAST_LIFE);
    },

    /* --- Ayrıştırma sayacı --- */
    lastParse: { cards: [], skipped: 0 },
    updateCounter(pop) {
      const res = Parser.parse(this.els.input.value);
      const prev = this.lastParse;
      this.lastParse = res;
      Anim.count(this.els.pcCards, res.cards.length, CONFIG.D.base);
      this.els.pcSkipWrap.hidden = res.skipped === 0;
      Anim.count(this.els.pcSkipped, res.skipped, CONFIG.D.base);
      if (pop || prev.cards.length !== res.cards.length) Anim.pop(this.els.pcCards);
      return res;
    },

    /* --- Görünüm --- */
    /* Görünüm geçişi — tek seferde bir geçiş (Ö3) */
    viewBusy: false,
    pendingExit: false,
    async show(name, opts) {
      if (this.viewBusy) return false;
      const from = this.els.views[State.view];
      const to = this.els.views[name];
      if (from === to) return true;
      this.viewBusy = true;
      try {
        setView(name);
        await Anim.switchView(from, to, opts);
      } finally {
        this.viewBusy = false;
        this.syncViews();
      }
      return true;
    },
    /* Geçiş sonunda yalnız State.view'ın görünümü açık kalsın */
    syncViews() {
      const g = G();
      Object.keys(this.els.views).forEach((k) => {
        const v = this.els.views[k];
        const on = k === State.view;
        if (v.hidden === on || (!on && v.classList.contains('is-active'))) {
          v.hidden = !on;
          v.classList.toggle('is-active', on);
          v.classList.remove('is-transit');
          if (g) g.set(v, { clearProps: 'all' });
        }
      });
    },
    /* Kilit kalkınca bekleyen Esc'yi uygula (Kü2) */
    flushPendingExit() {
      if (!this.pendingExit) return;
      this.pendingExit = false;
      if (State.view === 'study' && !this.busy && !this.viewBusy) this.exitStudy();
    },

    /* --- Kaydedilen rozeti --- */
    updateSavedBadge(animate) {
      const n = State.saved.length;
      if (animate) Anim.count(this.els.savedCount, n, CONFIG.D.base);
      else { this.els.savedCount.textContent = String(n); this.els.savedCount.dataset.val = String(n); }
      this.els.savedCountLive.textContent = n + ' kaydedilen kart';
      this.els.badge.setAttribute('aria-label', 'Kaydedilen kartlar: ' + n);
    },

    /* --- Çalışma: render --- */
    setCardText(c) {
      const E = this.els;
      [[E.frontText, c ? c.front : ''], [E.backText, c ? c.back : '']].forEach((p) => {
        const t = p[0], txt = p[1];
        t.textContent = txt;
        t.classList.toggle('is-long', txt.length > 120 && txt.length <= 220);
        t.classList.toggle('is-xlong', txt.length > 220);
        t.parentNode.scrollTop = 0;
      });
      E.cardLive.textContent = c ? 'Soru: ' + c.front : '';
      this.checkOverflow();
    },
    /* Taşan metin: maske + ipucu; yukarı swipe=Kaydet bu kartta kapalı */
    checkOverflow() {
      const E = this.els;
      [E.frontText.parentNode, E.backText.parentNode].forEach((fc) => {
        const over = fc.scrollHeight > fc.clientHeight + 2;
        fc.classList.toggle('is-overflow', over);
        fc.classList.toggle('at-end', !over || fc.scrollTop + fc.clientHeight >= fc.scrollHeight - 2);
        fc.classList.toggle('is-scrolled', over && fc.scrollTop > 0);
      });
      const frontOver = E.frontText.parentNode.classList.contains('is-overflow');
      E.frontHint.textContent = frontOver
        ? (canHover() ? '↕ Kaydır · Çevirmek için tıkla / Boşluk' : '↕ Kaydır · Çevirmek için dokun')
        : 'Çevirmek için dokun / Boşluk';
    },
    visibleContent() {
      return (State.flipped ? this.els.backText : this.els.frontText).parentNode;
    },
    resetFlip() {
      const card = this.els.card;
      State.flipped = false;
      card.classList.add('no-anim');
      card.classList.remove('is-flipped', 'is-sheen', 'glow-correct', 'glow-wrong');
      this.els.lift.classList.remove('is-lifting');
      reflow(card);
      card.classList.remove('no-anim');
    },
    ghostVals(lvl) {
      const v = CONFIG.GHOSTS[clamp(lvl, 1, 4)];
      const y = mqSmall && mqSmall.matches ? v.m : v.y;
      return { t: 'translateY(' + y + 'px) rotate(' + v.r + 'deg) scale(' + v.s + ')', o: v.o };
    },
    /* Hayalet kartlar (V5/A10): adımda her biri bir arkadaki kademeden kendi kademesine kayar */
    setGhosts(animateStep) {
      const s = State.session;
      const remaining = s ? s.deck.length : 0;
      const n = clamp(remaining - 1, 0, CONFIG.MAX_GHOSTS);
      const ghosts = this.els.ghosts; // [lvl3, lvl2, lvl1]
      const step = animateStep && !REDUCED;
      ghosts.forEach((g) => {
        const lvl = parseInt(g.dataset.lvl, 10);
        const off = lvl > n;
        g.classList.toggle('is-off', off);
        if (step && !off) {
          const from = this.ghostVals(lvl + 1);
          g.style.transition = 'none';
          g.style.transform = from.t;
          g.style.opacity = String(from.o);
        }
      });
      if (step) reflow(this.els.deck);
      ghosts.forEach((g) => {
        const lvl = parseInt(g.dataset.lvl, 10);
        const off = lvl > n;
        const v = this.ghostVals(lvl);
        g.style.transition = '';
        g.style.transitionDelay = step ? ((lvl - 1) * 40) + 'ms' : '';
        g.style.transform = v.t;
        g.style.opacity = off ? '0' : String(v.o);
      });
      if (step) setTimeout(() => ghosts.forEach((g) => { g.style.transitionDelay = ''; }), 500);
    },
    updateStats(animate) {
      const s = State.session;
      if (!s) return;
      const E = this.els;
      const total = s.all.length;
      const done = total - s.deck.length;
      const pct = total ? done / total : 0;
      E.progressFill.style.transform = 'scaleX(' + pct.toFixed(4) + ')';
      E.sparkTrack.style.transform = 'translateX(' + (pct * 100).toFixed(2) + '%)';
      E.spark.classList.toggle('is-on', pct > 0);
      E.progress.setAttribute('aria-valuenow', String(Math.round(pct * 100)));
      const d = animate ? CONFIG.D.base : 0;
      if (animate && pct > 0 && !REDUCED) restartClass(E.spark, 'is-pulse');
      const pairs = [[E.cntCorrect, s.stats.correct], [E.cntWrong, s.stats.wrong], [E.cntLeft, s.deck.length], [E.cntStreak, s.stats.streak]];
      pairs.forEach((p) => {
        const old = parseInt(p[0].dataset.val || p[0].textContent, 10) || 0;
        if (d) { Anim.count(p[0], p[1], d); if (p[1] > old && p[0] !== E.cntLeft) Anim.bump(p[0]); }
        else { p[0].textContent = String(p[1]); p[0].dataset.val = String(p[1]); }
      });
      E.streakStat.classList.toggle('is-hot', s.stats.streak >= 3);
      E.statsLive.textContent = 'Doğru ' + s.stats.correct + ', Yanlış ' + s.stats.wrong + ', Kalan ' + s.deck.length + ', Seri ' + s.stats.streak;
    },
    renderStudy() {
      const c = Deck.current(State.session);
      this.resetFlip();
      this.setGhosts(false);
      this.updateStats(false);
      const g = G();
      if (g) g.set(this.els.shell, { clearProps: 'transform,opacity' });
      else { this.els.shell.style.transform = ''; this.els.shell.style.opacity = ''; }
      UI.setOverlay(null, 0);
      this.setCardText(c);
    },

    flip() {
      if (State.view !== 'study' || this.busy || Drag.active) return;
      const c = Deck.current(State.session);
      if (!c) return;
      State.flipped = !State.flipped;
      if (State.flipped && !c.flippedOnce) { c.flippedOnce = true; persistSession(); }
      this.els.card.classList.toggle('is-flipped', State.flipped);
      this.els.cardLive.textContent = State.flipped ? 'Cevap: ' + c.back : 'Soru: ' + c.front;
      Anim.flipFx();
    },

    setOverlay(dir, amount) {
      const o = this.els.overlay;
      if (!dir) { o.style.opacity = '0'; o.removeAttribute('data-dir'); return; }
      if (o.dataset.dir !== dir) {
        o.dataset.dir = dir;
        this.els.overlayLabel.textContent = dir === 'correct' ? 'DOĞRU' : dir === 'wrong' ? 'YANLIŞ' : 'KAYDET';
      }
      o.style.opacity = String(clamp(amount, 0, 1));
    },

    /* --- Aksiyon (kilit + en fazla 1 kuyruk; Ö2) --- */
    actStart: 0,
    revealNow: null, // aksiyon animasyonu sürerken sıradaki kartı anında hazırlar (sürükleme için)
    async act(type, opts) {
      opts = opts || {};
      if (State.view !== 'study' || this.viewBusy) return;
      const s = State.session;
      if (!s || !s.deck.length) return;
      if (this.busy) {
        // Çift tık / tuş tekrarı kuyruğa girmez; yalnız ilk aksiyondan ≥250ms sonra gelen tek aksiyon
        if (!opts.repeat && !this.queued && performance.now() - this.actStart >= CONFIG.QUEUE_MIN_GAP) this.queued = { type: type, fromDrag: !!opts.fromDrag };
        else if (opts.fromDrag) Anim.springBack(); // kuyruğa alınamayan swipe: kart yerine dönsün
        return;
      }
      this.busy = true;
      this.actStart = performance.now();
      if (!opts.fromDrag || opts.queued) Drag.abort();
      Tilt.reset();
      let finished = false;
      try {
        // 1) Önce state
        const prevSavedLen = State.saved.length;
        let res;
        if (type === 'correct') res = Deck.correct(s);
        else if (type === 'wrong') res = Deck.wrong(s);
        else res = Deck.save(s, State.saved);
        if (!res) return;
        persistSession();
        const dupSave = type === 'save' && State.saved.length === prevSavedLen;
        if (type === 'save' && !dupSave) persistSaved();
        if (dupSave) this.toast('Zaten kayıtlı', 'warn');
        this.updateStats(true);
        Anim.plusOne(type);
        if (type === 'correct') {
          const st = s.stats.streak;
          if (st === 5 || (st >= 10 && st % 10 === 0)) Anim.streak(st);
        }
        const ended = !s.deck.length;
        const g = G();
        const shell = this.els.shell;

        if (g && !REDUCED) {
          // 2a) Klon uçar; gerçek kart anında bir sonraki kartın ön yüzünü gösterir
          const clone = Anim.makeClone();
          Drag.stopMomentum();
          this.resetFlip();
          this.setOverlay(null, 0);
          if (ended) {
            g.set(shell, { clearProps: 'transform', opacity: 0 });
          } else {
            g.set(shell, { x: 0, y: 0, rotation: 0, scale: 0.95, opacity: 0.85 });
            this.setCardText(Deck.current(s));
          }
          this.setGhosts(true);
          let revealed = false;
          const reveal = () => {
            if (revealed || ended) return;
            revealed = true;
            g.to(shell, { scale: 1, opacity: 1, duration: 0.35, ease: CONFIG.EASE_OUT, clearProps: 'transform,opacity' });
          };
          // Uçuş sürerken yeni kart sürüklenebilir (hızlı swipe kaybolmasın): girişi anında bitir
          this.revealNow = ended ? null : () => {
            revealed = true;
            g.killTweensOf(shell);
            g.set(shell, { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1 });
          };
          try {
            if (type === 'correct') await Anim.correct(clone, opts.fromDrag, reveal);
            else if (type === 'wrong') await Anim.wrong(clone, opts.fromDrag, reveal);
            else await Anim.save(clone, opts.fromDrag, reveal);
          } finally {
            this.revealNow = null;
            reveal();
            clone.remove();
          }
          shell.style.willChange = '';
          if (type === 'save') { this.updateSavedBadge(true); if (this.drawerOpen) this.renderDrawerList(); }
        } else {
          // 2b) Animasyonsuz / reduced: kısa crossfade
          if (type === 'save') Anim.badgeHit();
          await Anim.quickOut();
          this.setOverlay(null, 0);
          if (type === 'save') { this.updateSavedBadge(true); if (this.drawerOpen) this.renderDrawerList(); }
          if (!ended) {
            this.resetFlip();
            this.setCardText(Deck.current(s));
            this.setGhosts(true);
            await Anim.cardIn();
          }
        }
        if (ended) { finished = true; this.queued = null; await this.finish(); }
      } finally {
        this.busy = false;
      }
      if (finished) { this.queued = null; this.pendingExit = false; return; }
      if (this.pendingExit) { this.queued = null; this.flushPendingExit(); return; }
      if (this.queued && State.view === 'study') {
        const q = this.queued; this.queued = null;
        this.act(q.type, { fromDrag: q.fromDrag, queued: true });
      } else this.queued = null;
    },

    /* --- Oturum --- */
    async startSession(pairs, opts) {
      if (!pairs.length) return;
      if (this.busy || this.viewBusy) return;
      this.busy = true;
      this.viewBusy = true;
      this.queued = null;
      try {
        State.session = Deck.build(pairs, { shuffle: State.prefs.shuffle, swap: !!(opts && opts.swap) });
        persistSession();
        const from = this.els.views[State.view];
        const to = this.els.views.study;
        if (from !== to) {
          setView('study');
          // study görünümü görünür olmadan önce metin ölçülemez → render'ı görünür yap ardından
          if (opts && opts.deal) {
            await Anim.deal(pairs.length, from, to, () => this.renderStudy());
          } else {
            await Anim.switchView(from, to, { beforeIn: () => this.renderStudy() });
          }
        } else {
          this.renderStudy();
          await Anim.cardIn();
        }
        this.els.card.focus({ preventScroll: true });
      } finally {
        this.busy = false;
        this.viewBusy = false;
        this.queued = null; // Ö1: geçiş sırasında biriken bayat kuyruk temizlenir
        this.syncViews();
      }
      this.flushPendingExit();
    },
    async resume() {
      if (this.busy || this.viewBusy) return;
      const s = loadSession();
      if (!s) { this.els.banner.hidden = true; this.toast('Kayıtlı oturum bulunamadı.', 'warn'); return; }
      State.session = s;
      this.queued = null;
      await this.show('study', { beforeIn: () => this.renderStudy() });
      this.els.card.focus({ preventScroll: true });
      this.flushPendingExit();
    },
    async exitStudy() {
      if (State.view !== 'study') return;
      if (this.busy || this.viewBusy) { this.pendingExit = true; return; }
      this.pendingExit = false;
      const s = State.session;
      if (s) { persistSession(); s.stats.elapsed += Date.now() - s.segStart; s.segStart = Date.now(); }
      this.queued = null;
      Drag.stopMomentum();
      this.refreshBanner();
      await this.show('create');
    },
    async finish() {
      const s = State.session;
      this.viewBusy = true;
      try {
        s.stats.elapsed += Date.now() - s.segStart;
        s.segStart = Date.now();
        Store.remove('session');
        const sum = Deck.summary(s);
        this.lastSummary = sum;
        this.renderSummary(sum);
        await sleep(300);
        const view = this.els.views.summary;
        const g = G();
        setView('summary');
        await Anim.switchView(this.els.views.study, view, {
          out: (g && !REDUCED) ? { opacity: 0, scale: 0.96, filter: 'blur(8px)', y: 0, duration: 0.45 } : undefined,
          beforeIn: () => { if (g && !REDUCED) g.set(view, { opacity: 0 }); }
        });
        Anim.summaryIn(view, sum);
        $('#againBtn').focus({ preventScroll: true });
        this.refreshBanner();
      } finally {
        this.viewBusy = false;
        this.syncViews();
      }
    },
    renderSummary(sum) {
      const titles = sum.pct >= 90 ? 'Efsane!' : sum.pct >= 70 ? 'Harika iş!' : sum.pct >= 40 ? 'İyi gidiyorsun' : 'Tekrar zamanı';
      $('#sumTitle').textContent = titles;
      const note = $('#sumNote');
      if (sum.noFlip > 0) { note.hidden = false; note.textContent = sum.noFlip + ' kartı çevirmeden bildin.'; }
      else note.hidden = true;
      const list = $('#hardestList');
      list.textContent = '';
      sum.hardest.forEach((c) => {
        const li = el('li');
        const t = el('span', 'hl-text');
        t.appendChild(el('span', '', c.front));
        t.appendChild(el('span', 'arrow', '→'));
        t.appendChild(el('span', 'hl-back', c.back));
        li.appendChild(t);
        li.appendChild(el('span', 'hl-count', c.wrongCount + ' yanlış'));
        list.appendChild(li);
      });
      $('#hardestWrap').hidden = !sum.hardest.length;
      // Kümesi boş olan butonlar gizlenir (devre dışı görünen buton kalmasın)
      $('#wrongOnlyBtn').hidden = !sum.wrongCards.length;
      $('#savedOnlyBtn').hidden = !State.saved.length;
      $('#againBtn').hidden = !sum.total;
    },

    refreshBanner() {
      const s = loadSession(); // Kü1: ham uzunluk değil, gerçekten devam edilebilir kart sayısı
      const n = s ? s.deck.length : 0;
      if (!s) Store.remove('session');
      this.els.banner.hidden = !n;
      if (n) this.els.bannerText.textContent = 'Kaldığın yerden devam et (' + n + ' kart kaldı)';
    },

    /* --- Oluştur --- */
    async generate() {
      if (this.busy || this.viewBusy) return;
      if (this.typing) {
        // Ö7: örnek veri yazılıyorsa önce yazmayı anında tamamla
        this.typingCancel = true;
        this.els.input.value = (this.sampleLines || []).join('\n');
        Store.set('input', this.els.input.value);
      }
      const res = this.updateCounter(false);
      if (!res.cards.length) {
        this.invalidInput();
        return;
      }
      if (res.skipped) this.toast(res.cards.length + ' kart oluşturuldu · ' + res.skipped + ' satır atlandı', 'warn');
      else this.toast(res.cards.length + ' kart oluşturuldu', 'success');
      this.els.banner.hidden = true;
      await this.startSession(res.cards, { swap: State.prefs.swap, deal: true });
    },
    invalidInput() {
      const ta = this.els.input;
      ta.classList.add('is-invalid');
      clearTimeout(this._invT);
      this._invT = setTimeout(() => ta.classList.remove('is-invalid'), 600);
      Anim.shake(ta);
      this.toast('Lütfen en az 1 geçerli satır girin (kelime⇥anlam).', 'error');
      ta.focus();
    },
    typing: false,
    sampleLines: null,
    /* Seçili havuzlardan (B2/C1) rastgele, tekrarsız örnek kelimeler; havuz seçili değilse varsayılan liste */
    pickSample() {
      const sel = State.prefs.pools.filter((k) => CONFIG.POOLS[k]);
      if (!sel.length) return CONFIG.SAMPLE.slice();
      const seen = new Set();
      const all = [];
      sel.forEach((k) => CONFIG.POOLS[k].forEach((p) => { if (!seen.has(p[0])) { seen.add(p[0]); all.push(p); } }));
      for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = all[i]; all[i] = all[j]; all[j] = t; }
      return all.slice(0, CONFIG.SAMPLE_COUNT);
    },
    async loadSample() {
      if (this.typing) return;
      this.typing = true;
      const ta = this.els.input;
      const lines = this.pickSample().map((p) => p[0] + '\t' + p[1]);
      this.sampleLines = lines;
      ta.value = '';
      this.lastParse = { cards: [], skipped: 0 };
      this.updateCounter(false);
      try {
        if (REDUCED) { ta.value = lines.join('\n'); this.updateCounter(true); }
        else {
          this.typingCancel = false;
          for (let i = 0; i < lines.length; i++) {
            if (this.typingCancel) break;
            ta.value += (i ? '\n' : '') + lines[i];
            ta.scrollTop = ta.scrollHeight;
            this.updateCounter(true);
            await sleep(40);
          }
        }
      } finally {
        this.typing = false;
      }
      if (this.typingCancel) { this.typingCancel = false; return; }
      Store.set('input', ta.value);
    },

    /* --- Drawer --- */
    drawerOpen: false,
    lastFocus: null,
    renderDrawerList() {
      const list = this.els.savedList;
      list.textContent = '';
      State.saved.forEach((it, i) => {
        const li = el('li', 'saved-item');
        li.dataset.idx = String(i);
        const row = el('div', 'saved-row');
        const t = el('span', 'saved-text');
        t.appendChild(el('span', '', it.front));
        t.appendChild(el('span', 'arrow', '→'));
        t.appendChild(el('span', 'back-t', it.back));
        const rm = el('button', 'saved-remove', '×');
        rm.type = 'button';
        rm.setAttribute('aria-label', 'Kaldır: ' + it.front);
        row.appendChild(t);
        row.appendChild(rm);
        li.appendChild(row);
        list.appendChild(li);
      });
      const empty = !State.saved.length;
      this.els.savedEmpty.hidden = !empty;
      list.hidden = empty;
      this.els.drawerCount.textContent = String(State.saved.length);
      $('#studySavedBtn').disabled = empty;
      $('#copySavedBtn').disabled = empty;
      $('#clearSavedBtn').disabled = empty;
      this.resetClearBtn();
    },
    openDrawer() {
      if (this.drawerOpen) return;
      if (this.helpOpen) this.closeHelp();
      this.drawerOpen = true;
      this.lastFocus = document.activeElement;
      this.renderDrawerList();
      this.els.drawer.hidden = false;
      this.els.drawerBackdrop.hidden = false;
      // GSAP, fixed konumlu öğenin transform'unu ölçerken onu DOM'da geçici taşır ve odağı düşürür;
      // bu yüzden tween önce (senkron olarak) kurulur, odak ardından verilir.
      const opening = Anim.drawerIn(this.els.drawer, this.els.drawerBackdrop);
      $('#drawerClose').focus({ preventScroll: true });
      Promise.resolve(opening).then(() => {
        if (this.drawerOpen && !this.els.drawer.contains(document.activeElement)) $('#drawerClose').focus({ preventScroll: true });
      });
    },
    async closeDrawer() {
      if (!this.drawerOpen) return;
      this.drawerOpen = false;
      await Anim.drawerOut(this.els.drawer, this.els.drawerBackdrop);
      if (this.drawerOpen) return;
      this.els.drawer.hidden = true;
      this.els.drawerBackdrop.hidden = true;
      if (this.lastFocus && document.contains(this.lastFocus)) this.lastFocus.focus({ preventScroll: true });
    },
    async removeSaved(li) {
      const idx = parseInt(li.dataset.idx, 10);
      const item = State.saved[idx];
      if (!item) return;
      State.saved.splice(idx, 1);
      persistSaved();
      this.updateSavedBadge(true);
      // indeksleri güncelle
      $$('.saved-item', this.els.savedList).forEach((n) => {
        const j = parseInt(n.dataset.idx, 10);
        if (j > idx) n.dataset.idx = String(j - 1);
      });
      li.dataset.idx = '-1';
      await Anim.collapse(li);
      li.remove();
      this.renderDrawerList();
      if (State.view === 'summary') $('#savedOnlyBtn').hidden = !State.saved.length;
      const next = $('.saved-remove', this.els.savedList) || $('#drawerClose');
      if (this.drawerOpen && next) next.focus({ preventScroll: true });
    },
    async copySaved() {
      const text = State.saved.map((x) => x.front + '\t' + x.back).join('\n');
      let ok = false;
      try {
        if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); ok = true; }
      } catch (e) { ok = false; }
      if (!ok) {
        const ta = el('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.opacity = '0'; ta.style.top = '0';
        document.body.appendChild(ta);
        ta.select();
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        ta.remove();
      }
      this.toast(ok ? State.saved.length + ' kart panoya kopyalandı' : 'Kopyalanamadı', ok ? 'success' : 'error');
    },
    resetClearBtn() {
      const b = $('#clearSavedBtn');
      clearTimeout(this._clrT);
      b.classList.remove('is-confirm');
      b.textContent = 'Tümünü Temizle';
      b.dataset.armed = '';
    },
    clearSaved() {
      const b = $('#clearSavedBtn');
      if (b.dataset.armed !== '1') {
        b.dataset.armed = '1';
        b.classList.add('is-confirm');
        b.textContent = 'Emin misin? Tekrar bas';
        clearTimeout(this._clrT);
        this._clrT = setTimeout(() => this.resetClearBtn(), 3000);
        return;
      }
      State.saved = [];
      persistSaved();
      this.updateSavedBadge(true);
      this.renderDrawerList();
      if (State.view === 'summary') $('#savedOnlyBtn').hidden = true;
      this.toast('Kaydedilenler temizlendi', 'warn');
      $('#drawerClose').focus({ preventScroll: true });
    },
    async studySaved() {
      if (!State.saved.length) return;
      const pairs = State.saved.map((x) => [x.front, x.back]);
      await this.closeDrawer();
      this.els.banner.hidden = true;
      await this.startSession(pairs, { swap: false });
    },

    /* --- Yardım --- */
    helpOpen: false,
    openHelp() {
      if (this.helpOpen) return;
      this.helpOpen = true;
      this.helpLastFocus = document.activeElement;
      this.els.helpModal.hidden = false;
      this.els.helpBackdrop.hidden = false;
      Anim.modalIn(this.els.helpModal, this.els.helpBackdrop);
      $('#helpClose').focus({ preventScroll: true });
    },
    async closeHelp() {
      if (!this.helpOpen) return;
      this.helpOpen = false;
      await Anim.modalOut(this.els.helpModal, this.els.helpBackdrop);
      if (this.helpOpen) return;
      this.els.helpModal.hidden = true;
      this.els.helpBackdrop.hidden = true;
      if (this.helpLastFocus && document.contains(this.helpLastFocus)) this.helpLastFocus.focus({ preventScroll: true });
    }
  };

  /* ===================== Tilt (A5) ===================== */
  const Tilt = {
    tx: 0, ty: 0, cx: 0, cy: 0, raf: 0, hovering: false, rect: null, tw: null,
    init() {
      const shell = UI.els.shell;
      shell.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') this.enter(); });
      shell.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        // Kü3: aksiyon/sürükleme sonrası imleç hâlâ kartın üzerindeyse hover'ı yeniden aç
        if (!this.hovering) { if (!e.buttons) this.enter(); if (!this.hovering) return; }
        if (!this.enabled()) { this.reset(); return; }
        const r = this.rect;
        const nx = clamp((e.clientX - r.left) / r.width, 0, 1);
        const ny = clamp((e.clientY - r.top) / r.height, 0, 1);
        this.ty = (nx - 0.5) * 16;   // rotateY ±8
        this.tx = -(ny - 0.5) * 16;  // rotateX ±8
        UI.els.tilt.style.setProperty('--mx', (nx * 100).toFixed(1) + '%');
        UI.els.tilt.style.setProperty('--my', (ny * 100).toFixed(1) + '%');
        this.kick();
      });
      shell.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') this.leave(); });
    },
    enabled() { return canHover() && !REDUCED && !UI.busy && !UI.viewBusy && !Drag.down && State.view === 'study'; },
    enter() {
      if (!this.enabled()) return;
      if (this.tw) { this.tw.kill(); this.tw = null; }
      this.rect = UI.els.deck.getBoundingClientRect();
      this.hovering = true;
      UI.els.tilt.classList.add('is-hover');
      this.kick();
    },
    leave() {
      this.hovering = false;
      UI.els.tilt.classList.remove('is-hover');
      const g = G();
      cancelAnimationFrame(this.raf); this.raf = 0;
      this.tx = this.ty = 0;
      if (this.tw) this.tw.kill();
      if (g && (this.cx || this.cy)) {
        const o = { x: this.cx, y: this.cy };
        this.tw = g.to(o, { x: 0, y: 0, duration: 0.5, ease: CONFIG.EASE_OUT, onUpdate: () => { this.cx = o.x; this.cy = o.y; this.apply(); }, onComplete: () => { this.tw = null; } });
      } else { this.cx = this.cy = 0; this.apply(); }
    },
    reset() {
      if (!this.hovering && !this.cx && !this.cy) return;
      this.leave();
    },
    kick() {
      if (this.raf) return;
      const step = () => {
        this.cx += (this.tx - this.cx) * 0.12;
        this.cy += (this.ty - this.cy) * 0.12;
        this.apply();
        if (this.hovering && (Math.abs(this.tx - this.cx) > 0.01 || Math.abs(this.ty - this.cy) > 0.01)) this.raf = requestAnimationFrame(step);
        else this.raf = 0;
      };
      this.raf = requestAnimationFrame(step);
    },
    apply() {
      const t = UI.els.tilt;
      if (Math.abs(this.cx) < 0.01 && Math.abs(this.cy) < 0.01) { t.style.transform = ''; return; }
      t.style.transform = 'rotateX(' + this.cx.toFixed(2) + 'deg) rotateY(' + this.cy.toFixed(2) + 'deg)';
    }
  };

  /* ===================== Drag / Swipe (A11) + dokunmatik iç kaydırma ===================== */
  const Drag = {
    active: false, down: false, id: null, sx: 0, sy: 0, dx: 0, dy: 0, samples: [], raf: 0,
    lock: null,          // null | 'h' | 'v' | 'scroll'
    scroller: null, scrollStart: 0, overflow: false,
    momRaf: 0,
    init() {
      const shell = UI.els.shell;
      shell.addEventListener('pointerdown', (e) => this.onDown(e));
      shell.addEventListener('pointermove', (e) => this.onMove(e));
      shell.addEventListener('pointerup', (e) => this.onUp(e));
      shell.addEventListener('pointercancel', (e) => this.onCancel(e));
      shell.addEventListener('lostpointercapture', (e) => { if (this.down && e.pointerId === this.id) this.onCancel(e); });
      // Kaydırma (tekerlek / JS) sonrası maske durumunu güncelle
      [UI.els.frontText.parentNode, UI.els.backText.parentNode].forEach((fc) => {
        fc.addEventListener('scroll', () => {
          fc.classList.toggle('at-end', fc.scrollTop + fc.clientHeight >= fc.scrollHeight - 2);
          fc.classList.toggle('is-scrolled', fc.scrollTop > 0);
        }, { passive: true });
      });
    },
    stopMomentum() { cancelAnimationFrame(this.momRaf); this.momRaf = 0; },
    /* Sürükleme sürerken klavye/buton aksiyonu gelirse sürüklemeyi sessizce bırak */
    abort() {
      if (!this.down) return;
      const id = this.id;
      this.down = false; this.active = false; this.lock = null;
      cancelAnimationFrame(this.raf); this.raf = 0;
      try { UI.els.shell.releasePointerCapture(id); } catch (_) { /* yok say */ }
    },
    onDown(e) {
      if (State.view !== 'study' || UI.viewBusy || this.down) return;
      // Aksiyon animasyonu sürerken: yalnız sıradaki kart hazırsa ve kuyruk boşsa sürüklemeye izin ver
      if (UI.busy && (!UI.revealNow || UI.queued)) return;
      if (e.button !== undefined && e.button !== 0) return;
      if (UI.busy) UI.revealNow();
      this.stopMomentum();
      this.down = true; this.active = false; this.lock = null;
      this.id = e.pointerId;
      this.sx = e.clientX; this.sy = e.clientY; this.dx = 0; this.dy = 0;
      this.samples = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
      this.scroller = UI.visibleContent();
      this.overflow = this.scroller.scrollHeight > this.scroller.clientHeight + 2;
      this.scrollStart = this.scroller.scrollTop;
      try { UI.els.shell.setPointerCapture(e.pointerId); } catch (_) { /* yok say */ }
    },
    onMove(e) {
      if (!this.down || e.pointerId !== this.id) return;
      this.dx = e.clientX - this.sx;
      this.dy = e.clientY - this.sy;
      const now = performance.now();
      this.samples.push({ x: e.clientX, y: e.clientY, t: now });
      while (this.samples.length > 2 && now - this.samples[0].t > 100) this.samples.shift();
      if (!this.lock && Math.hypot(this.dx, this.dy) >= CONFIG.TAP_SLOP) {
        // Yön kilidi: yatay her zaman swipe; dikey + taşan metin → iç kaydırma
        if (Math.abs(this.dx) > Math.abs(this.dy)) this.lock = 'h';
        else this.lock = this.overflow ? 'scroll' : 'v';
        if (this.lock !== 'scroll') {
          this.active = true;
          Tilt.reset();
          UI.els.shell.style.willChange = 'transform';
        }
      }
      if (this.lock === 'scroll') {
        this.scroller.scrollTop = this.scrollStart - this.dy;
        return;
      }
      if (this.active && !this.raf) this.raf = requestAnimationFrame(() => { this.raf = 0; this.paint(); });
    },
    dir(dx, dy) {
      if (this.lock !== 'h' && dy < 0 && -dy > Math.abs(dx)) return 'save';
      return dx >= 0 ? 'correct' : 'wrong';
    },
    paint() {
      if (!this.active) return;
      const dx = this.dx, dy = this.dy;
      const g = G();
      const rot = dx * 0.06;
      if (g) g.set(UI.els.shell, { x: dx, y: dy, rotation: rot });
      else UI.els.shell.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + rot + 'deg)';
      const d = this.dir(dx, dy);
      const dist = d === 'save' ? -dy : Math.abs(dx);
      UI.setOverlay(d, dist / CONFIG.SWIPE_DIST);
    },
    velocity() {
      const s = this.samples;
      if (s.length < 2) return { vx: 0, vy: 0 };
      const a = s[0], b = s[s.length - 1];
      const dt = Math.max(1, b.t - a.t);
      return { vx: (b.x - a.x) / dt, vy: (b.y - a.y) / dt };
    },
    momentum(vy) {
      // px/ms → her karede ×0.94, |v|<0.05'te dur
      if (REDUCED) return;
      let v = -vy;
      let last = performance.now();
      const sc = this.scroller;
      const step = (now) => {
        const dt = Math.min(32, now - last); last = now;
        sc.scrollTop += v * dt;
        v *= 0.94;
        const atEdge = sc.scrollTop <= 0 || sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 1;
        if (Math.abs(v) < 0.05 || atEdge) { this.momRaf = 0; return; }
        this.momRaf = requestAnimationFrame(step);
      };
      this.momRaf = requestAnimationFrame(step);
    },
    onUp(e) {
      if (!this.down || e.pointerId !== this.id) return;
      this.down = false;
      cancelAnimationFrame(this.raf); this.raf = 0;
      try { UI.els.shell.releasePointerCapture(e.pointerId); } catch (_) { /* yok say */ }
      if (!this.lock) { UI.flip(); return; }
      if (this.lock === 'scroll') {
        this.lock = null;
        const v = this.velocity();
        if (Math.abs(v.vy) > 0.05) this.momentum(v.vy);
        return;
      }
      this.paint();
      const v = this.velocity();
      const dx = this.dx, dy = this.dy;
      const d = this.dir(dx, dy);
      let pass = false;
      if (d === 'save') pass = -dy > CONFIG.SWIPE_DIST || (-v.vy > CONFIG.SWIPE_VEL && -dy > CONFIG.SWIPE_MIN_FOR_VEL);
      else if (d === 'correct') pass = dx > CONFIG.SWIPE_DIST || (v.vx > CONFIG.SWIPE_VEL && dx > CONFIG.SWIPE_MIN_FOR_VEL);
      else pass = -dx > CONFIG.SWIPE_DIST || (-v.vx > CONFIG.SWIPE_VEL && -dx > CONFIG.SWIPE_MIN_FOR_VEL);
      this.active = false;
      this.lock = null;
      if (pass) UI.act(d, { fromDrag: true });
      else Anim.springBack();
    },
    onCancel(e) {
      if (!this.down || (e && e.pointerId !== this.id)) return;
      this.down = false;
      this.lock = null;
      cancelAnimationFrame(this.raf); this.raf = 0;
      if (this.active) { this.active = false; Anim.springBack(); }
    }
  };

  /* ===================== Input ===================== */
  const Input = {
    init() {
      const E = UI.els;

      // Butonlar
      $('#generateBtn').addEventListener('click', () => UI.generate());
      $('#sampleBtn').addEventListener('click', () => UI.loadSample());
      $('#btnCorrect').addEventListener('click', () => UI.act('correct'));
      $('#btnWrong').addEventListener('click', () => UI.act('wrong'));
      $('#btnSave').addEventListener('click', () => UI.act('save'));
      $('#exitBtn').addEventListener('click', () => UI.exitStudy());
      // Kü7: ekran okuyucu / programatik click (detail 0) ile çevirme; işaretçi tıkları Drag'de işlenir
      E.card.addEventListener('click', (e) => { if (e.detail === 0) UI.flip(); });
      // Boyut değişince taşma ve hayalet kart kademeleri yeniden
      let rz = 0;
      window.addEventListener('resize', () => {
        clearTimeout(rz);
        rz = setTimeout(() => { if (State.view === 'study') { UI.checkOverflow(); UI.setGhosts(false); } }, 150);
      });
      $('#brandBtn').addEventListener('click', () => { if (State.view === 'study') UI.exitStudy(); else if (State.view === 'summary') UI.show('create'); });
      $('#resumeBtn').addEventListener('click', () => UI.resume());
      $('#resumeDismiss').addEventListener('click', () => {
        Store.remove('session');
        State.session = null;
        const b = E.banner;
        const g = G();
        if (g && !REDUCED) g.to(b, { opacity: 0, y: -10, duration: 0.25, onComplete: () => { b.hidden = true; g.set(b, { clearProps: 'all' }); } });
        else b.hidden = true;
        UI.toast('Yarım oturum silindi');
      });

      $('#againBtn').addEventListener('click', () => {
        const s = State.session; if (!s) return;
        UI.startSession(s.all.map((c) => [c.front, c.back]), { swap: false });
      });
      $('#wrongOnlyBtn').addEventListener('click', () => {
        const s = State.session; if (!s) return;
        const w = s.all.filter((c) => c.wrongCount > 0).map((c) => [c.front, c.back]);
        if (w.length) UI.startSession(w, { swap: false });
      });
      $('#savedOnlyBtn').addEventListener('click', () => {
        if (!State.saved.length) return;
        UI.startSession(State.saved.map((x) => [x.front, x.back]), { swap: false });
      });
      $('#newDeckBtn').addEventListener('click', () => { UI.show('create').then(() => E.input.focus({ preventScroll: true })); });

      // Drawer
      E.badge.addEventListener('click', () => UI.openDrawer());
      $('#drawerClose').addEventListener('click', () => UI.closeDrawer());
      E.drawerBackdrop.addEventListener('click', () => UI.closeDrawer());
      E.savedList.addEventListener('click', (e) => {
        const b = e.target.closest('.saved-remove');
        if (b) UI.removeSaved(b.closest('.saved-item'));
      });
      $('#studySavedBtn').addEventListener('click', () => UI.studySaved());
      $('#copySavedBtn').addEventListener('click', () => UI.copySaved());
      $('#clearSavedBtn').addEventListener('click', () => UI.clearSaved());

      // Yardım
      $('#helpBtn').addEventListener('click', () => UI.openHelp());
      $('#helpClose').addEventListener('click', () => UI.closeHelp());
      E.helpBackdrop.addEventListener('click', () => UI.closeHelp());

      // Textarea
      let t = 0;
      E.input.addEventListener('input', () => {
        clearTimeout(t);
        t = setTimeout(() => { UI.updateCounter(false); Store.set('input', E.input.value); }, 120);
      });

      // Tercihler
      E.optShuffle.addEventListener('change', () => { State.prefs.shuffle = E.optShuffle.checked; persistPrefs(); });
      E.optSwap.addEventListener('change', () => { State.prefs.swap = E.optSwap.checked; persistPrefs(); });
      const syncPools = () => {
        State.prefs.pools = [['B2', $('#poolB2')], ['C1', $('#poolC1')]].filter((x) => x[1].checked).map((x) => x[0]);
        persistPrefs();
      };
      $('#poolB2').addEventListener('change', syncPools);
      $('#poolC1').addEventListener('change', syncPools);

      // Klavye
      document.addEventListener('keydown', (e) => this.onKey(e));

      // Ripple + manyetik
      document.addEventListener('pointerdown', (e) => {
        const b = e.target.closest && e.target.closest('.btn, .action');
        if (!b || b.disabled || REDUCED) return;
        const r = b.getBoundingClientRect();
        const s = el('span', 'ripple');
        s.style.left = (e.clientX - r.left) + 'px';
        s.style.top = (e.clientY - r.top) + 'px';
        b.appendChild(s);
        s.addEventListener('animationend', () => s.remove());
        setTimeout(() => s.remove(), 700);
      });
      $$('[data-magnet]').forEach((m) => this.magnet(m));
    },

    magnet(wrap) {
      let rect = null;
      wrap.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') rect = wrap.getBoundingClientRect(); });
      wrap.addEventListener('pointermove', (e) => {
        if (!rect || e.pointerType !== 'mouse' || REDUCED || !canHover()) return;
        const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        const g = G();
        if (g) g.to(wrap, { x: x * 6, y: y * 6, duration: 0.3, ease: CONFIG.EASE_OUT });
      });
      wrap.addEventListener('pointerleave', () => {
        rect = null;
        const g = G();
        if (g) g.to(wrap, { x: 0, y: 0, duration: 0.5, ease: CONFIG.EASE_ELASTIC, clearProps: 'transform' });
      });
    },

    trapFocus(e, container) {
      const f = $$('button:not([disabled]), [href], input, textarea, [tabindex]:not([tabindex="-1"])', container).filter((n) => !n.hidden && n.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (!container.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    },

    onKey(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tgt = e.target;
      const typing = tgt && (tgt.tagName === 'TEXTAREA' || (tgt.tagName === 'INPUT' && tgt.type !== 'checkbox') || tgt.isContentEditable);
      const k = e.key;

      // Açık katmanlar
      if (UI.helpOpen) {
        if (k === 'Escape') { e.preventDefault(); UI.closeHelp(); }
        else if (k === 'Tab') this.trapFocus(e, UI.els.helpModal);
        return;
      }
      if (UI.drawerOpen) {
        if (k === 'Escape') { e.preventDefault(); UI.closeDrawer(); }
        else if (k === 'Tab') this.trapFocus(e, UI.els.drawer);
        return;
      }
      if (typing) return;

      if (k === '?') { e.preventDefault(); UI.openHelp(); return; }

      if (State.view !== 'study') return;
      const onButton = tgt && tgt.tagName === 'BUTTON';
      const lower = k.length === 1 ? k.toLocaleLowerCase('en') : k;
      const code = e.code;

      if (k === ' ' || k === 'Enter') {
        if (onButton) return; // odaklı buton kendi işini yapsın
        e.preventDefault();
        if (!e.repeat) UI.flip();
        return;
      }
      const ro = { repeat: e.repeat };
      if (k === 'ArrowRight' || lower === 'l' || code === 'KeyL') { e.preventDefault(); UI.act('correct', ro); return; }
      if (k === 'ArrowLeft' || lower === 'j' || code === 'KeyJ') { e.preventDefault(); UI.act('wrong', ro); return; }
      if (k === 'ArrowUp' || lower === 's' || code === 'KeyS') { e.preventDefault(); UI.act('save', ro); return; }
      if (k === 'Escape') { e.preventDefault(); UI.exitStudy(); }
    }
  };

  /* ===================== init ===================== */
  function init() {
    UI.cache();
    setView('create');

    // Kalıcı veriler (bozuksa sessizce sıfırla)
    const prefs = Store.get('prefs', null);
    if (prefs && typeof prefs === 'object') {
      State.prefs.shuffle = prefs.shuffle !== false;
      State.prefs.swap = !!prefs.swap;
      if (Array.isArray(prefs.pools)) State.prefs.pools = prefs.pools.filter((k) => k === 'B2' || k === 'C1');
    }
    const saved = Store.get('saved', []);
    State.saved = Array.isArray(saved) ? saved.filter((x) => x && typeof x.front === 'string' && typeof x.back === 'string').map((x) => ({ front: x.front, back: x.back })) : [];
    const input = Store.get('input', '');
    UI.els.input.value = typeof input === 'string' ? input : '';
    UI.els.optShuffle.checked = State.prefs.shuffle;
    UI.els.optSwap.checked = State.prefs.swap;
    $('#poolB2').checked = State.prefs.pools.indexOf('B2') !== -1;
    $('#poolC1').checked = State.prefs.pools.indexOf('C1') !== -1;

    UI.updateSavedBadge(false);
    UI.renderDrawerList();
    UI.lastParse = Parser.parse(UI.els.input.value);
    UI.els.pcCards.textContent = String(UI.lastParse.cards.length);
    UI.els.pcCards.dataset.val = String(UI.lastParse.cards.length);
    UI.els.pcSkipped.textContent = String(UI.lastParse.skipped);
    UI.els.pcSkipped.dataset.val = String(UI.lastParse.skipped);
    UI.els.pcSkipWrap.hidden = UI.lastParse.skipped === 0;
    UI.refreshBanner();
    UI.setGhosts(false);

    Input.init();
    Tilt.init();
    Drag.init();
    Background.init();
    // Ertelenmiş oturum kaydı kaybolmasın (mobilde sekme kapanması / arka plana alınma)
    window.addEventListener('pagehide', () => { if (persistT) flushSession(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && persistT) flushSession(); });

    const onReduced = () => {
      REDUCED = !!(mqReduced && mqReduced.matches);
      Background.onReducedChange();
    };
    if (mqReduced) {
      if (mqReduced.addEventListener) mqReduced.addEventListener('change', onReduced);
      else if (mqReduced.addListener) mqReduced.addListener(onReduced);
    }

    // Ö5: GSAP async yüklenir; açılışı en fazla 1.2 sn bekle, gelmezse animasyonsuz devam et
    whenGsap(1200).then(() => {
      if (!G()) document.documentElement.classList.add('no-gsap');
      Anim.intro();
    });
  }

  function whenGsap(timeout) {
    return new Promise((resolve) => {
      if (G()) { resolve(); return; }
      let done = false;
      const fin = () => { if (!done) { done = true; resolve(); } };
      const sc = document.getElementById('gsapScript');
      if (sc) { sc.addEventListener('load', fin); sc.addEventListener('error', fin); }
      setTimeout(fin, timeout);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
