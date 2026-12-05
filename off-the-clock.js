/*! Off the clock v1.2.0 — carousel slide projector for pask-design.com
 *  Self-contained: injects its own scoped styles, draws from the line-art frame,
 *  generates its own sound. Reads window.OffTheClockConfig (see webflow-embed.html).
 */
(function () {
  'use strict';
  if (window.OffTheClock && window.OffTheClock.loaded) return;

  var NS = 'http://www.w3.org/2000/svg';
  var SLOTS = 80, STEP = 360 / SLOTS, FMAX = 3;
  var BG = '#080808', ORANGE = '#fd6a02', LAMP_WHITE = '#f3ecdc';

  /* ------------------------------------------------------------------ *
   * Default art: John's Illustrator frame (photo-projector.svg) with named
   * layers. Any SVG with the same layer names (id or data-name) can replace it
   * via config.artUrl or a <template data-oc-art> on the page.
   * ------------------------------------------------------------------ */
  // Focus dial: 7 stops, 9 o'clock (-3) … 12 (sharp) … 3 o'clock (+3), marked by dots.
  var KNOB_C = { x: 1389.75, y: 870.52 };
  function stopDots() {
    var out = '';
    for (var p = -FMAX; p <= FMAX; p++) {
      var a = (p * 30 - 90) * Math.PI / 180;
      out += '<circle cx="' + (KNOB_C.x + Math.cos(a) * 88).toFixed(2) + '" cy="' + (KNOB_C.y + Math.sin(a) * 88).toFixed(2) +
        '" r="2.6" fill="' + (p === 0 ? '#fd6a02" data-oc-mark="stop12' : '#fff') + '"/>';
    }
    return out;
  }
  var TXT = 'fill="#fff" stroke="none" font-family="IBM Plex Sans, IBMPlexSans-Bold, sans-serif" font-weight="700"';

  var DEFAULT_ART =
'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2047 1032">' +
'<rect id="screen" x="494" y="52" width="1058" height="716" fill="none"/>' +
'<g id="body" fill="#080808" stroke="#fff" stroke-miterlimit="10">' +
 '<path d="M1260.94 941.35C1260.36 940.45 1259.37 939.9 1258.3 939.9L735.36 941.81C734.31 941.81 733.32 942.36 732.75 943.25L619.01 1120.7L1377.68 1119.81L1260.94 941.35Z"/>' +
 '<ellipse cx="993.51" cy="973.13" rx="266.51" ry="141.75"/>' +
 '<ellipse cx="996.85" cy="947.17" rx="263.17" ry="141.75"/>' +
'</g>' +
'<g id="tray" fill="#080808" stroke="#fff" stroke-miterlimit="10">' +
 '<path d="M1208.59 895.5C1207.47 896.62 1205.68 896.72 1204.46 895.72C1162.57 861.67 1082.96 838.68 991.65 838.68C905.21 838.68 829.26 859.29 785.86 890.37C784.64 891.25 782.95 891.1 781.88 890.03L749.28 857.48C747.29 855.49 743.89 856.97 743.99 859.78L747.45 956.04L747.7 955.71C753.42 1015.25 860.44 1062.7 991.64 1062.7C1122.84 1062.7 1235.6 1012.66 1235.84 950.89C1235.84 950.76 1235.85 950.63 1235.87 950.5L1248.62 863.4C1249.06 860.45 1245.47 858.66 1243.36 860.77L1208.57 895.5Z"/>' +
 '<ellipse id="tray-ring" cx="996.85" cy="854.17" rx="253.14" ry="106.74"/>' +
 '<g id="tray-hub">' +
  '<path d="M1065.7 882.16C1066.28 882.34 1066.9 882.34 1067.49 882.18C1100.49 872.66 1122.13 856.73 1122.13 838.68C1122.13 809.52 1065.64 785.89 995.97 785.89C926.29 785.89 869.81 809.52 869.81 838.68C869.81 855.65 888.94 870.75 918.67 880.4C919.25 880.59 919.88 880.61 920.46 880.44C940.44 874.89 964.41 871.65 990.19 871.65C1018.51 871.650 1044.66 875.56 1065.71 882.16Z"/>' +
  '<path d="M1066.59 882.44C1045.38 875.67 1018.9 871.66 990.18 871.66C964.02 871.66 939.71 874.99 919.56 880.7C940.77 887.46 967.25 891.48 995.97 891.48C1022.13 891.48 1046.44 888.15 1066.59 882.44Z"/>' +
 '</g>' +
'</g>' +
'<g id="focus-knob" fill="#080808" stroke="#fff" stroke-miterlimit="10">' +
 '<g id="knob-stops" stroke="none">' + stopDots() + '</g>' +
 '<circle cx="1390" cy="880.5" r="76.5"/>' +
 '<circle id="knob-face" cx="' + KNOB_C.x + '" cy="' + KNOB_C.y + '" r="65.56"/>' +
 '<g id="knob-dial"><g transform="translate(-0.25 1.52)">' +
  '<rect x="1378.5" y="792.5" width="23" height="153" rx="5.5" ry="5.5"/>' +
  '<rect x="1378.5" y="792.5" width="23" height="29" rx="5.5" ry="5.5"/>' +
 '</g></g>' +
 '<text x="1364" y="988.72" font-size="16.51" ' + TXT + '>FOCUS</text>' +
'</g>' +
'<g id="btn-forward" stroke-miterlimit="10">' +
 '<path fill="none" stroke="#fff" d="M503.32 878.77L434.69 879.37C432.11 879.4 430.1 877.17 430.38 874.61L439.61 818.69C439.85 816.52 441.69 814.87 443.88 814.88L496.86 814.97C499.34 814.97 501.29 817.07 501.13 819.54L507.56 874.77C507.42 877.01 505.57 878.76 503.33 878.78Z"/>' +
 '<path id="forward-arrow" fill="#080808" stroke="#fd6a02" d="M460.01 829.78L455.35 865.29C455.29 865.76 455.79 866.1 456.2 865.87L489.43 847.8C490.28 847.34 490.32 846.14 489.5 845.62L462.61 828.56C461.56 827.89 460.17 828.54 460.01 829.78Z"/>' +
 '<text x="432.63" y="804.72" font-size="16.51" ' + TXT + '>FORWARD</text>' +
'</g>' +
'<g id="btn-reverse" stroke-miterlimit="10">' +
 '<path fill="none" stroke="#fff" d="M425.02 926.78L433.22 984.16C432.95 986.48 434.76 988.52 437.09 988.52H488.51C492.34 988.52 495.54 985.59 495.86 981.77L505.72 924.9C505.9 922.83 504.27 921.06 502.19 921.06H431.45C428.16 921.06 425.39 923.52 425.02 926.78Z"/>' +
 '<path id="reverse-arrow" fill="#080808" stroke="#fd6a02" d="M475.56 973.17L478.91 935.98C478.97 935.29 478.22 934.82 477.63 935.19L444.76 955.36C444.28 955.65 444.28 956.35 444.76 956.65L473.32 974.29C474.25 974.86 475.46 974.26 475.55 973.17Z"/>' +
 '<text x="429.9" y="911.28" font-size="16.51" ' + TXT + '>REVERSE</text>' +
'</g>' +
'<g id="power-switch" stroke-miterlimit="10">' +
 '<text x="571" y="807.04" font-size="16.51" ' + TXT + '>POWER</text>' +
 '<rect data-oc-mark="lampcue" x="610" y="819.63" width="40.5" height="48.9" rx="6" ry="6" fill="#fd6a02" stroke="none"/>' +
 '<g id="switch-thumb" fill="#080808" stroke="#fff">' +
  '<rect x="544.16" y="819.63" width="46.76" height="48.9" rx="8.51" ry="8.51"/>' +
  '<polygon points="566.82 868.67 566.82 817.16 572.64 819.57 572.31 868.67 566.82 868.67"/>' +
  '<rect x="560.74" y="816.91" width="5.08" height="51.76"/>' +
 '</g>' +
 '<g font-size="14.15" ' + TXT + '>' +
  '<text x="536.84" y="890.04">OFF</text>' +
  '<text x="574.23" y="890.04">FAN</text>' +
  '<text x="613.48" y="890.04">LAMP</text>' +
 '</g>' +
 '<rect id="switch-track" x="539.84" y="814.87" width="115.21" height="57.78" rx="7.4" ry="7.4" fill="none" stroke="#fff"/>' +
'</g>' +
'</svg>';

  /* Where the HTML-only parts sit on desktop, in frame units, if the art
   * doesn't include `tabs`, `caption` or `mute` layers. */
  var DEFAULT_BOXES = {
    tabs: { x: 1531, y: 808, w: 196, h: 134 },
    caption: { x: 1584, y: 696, w: 420, h: 70 },
    mute: { x: 1968, y: 20, w: 56, h: 56 }
  };

  var ALIAS = {
    screen: ['screen', 'projection'],
    body: ['body', 'bodylines', 'projectorbody'],
    tray: ['tray', 'carousel'],
    ring: ['trayring', 'ring'],
    hub: ['trayhub', 'hub'],
    fwd: ['btnforward', 'btnfwd', 'forward'],
    rev: ['btnreverse', 'btnrev', 'reverse'],
    sw: ['powerswitch', 'switch'],
    track: ['switchtrack', 'switchhousing', 'track'],
    thumb: ['switchthumb', 'switchslider', 'thumb'],
    knob: ['focusknob', 'knob'],
    face: ['knobface', 'face'],
    dial: ['knobdial', 'dial'],
    tabs: ['tabs', 'traytabs'],
    caption: ['caption'],
    mute: ['mute', 'sound']
  };

  /* ----------------------------- helpers ----------------------------- */
  function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
  function svgEl(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function h(tag, cls, parent, attrs) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function matStr(m) { return 'matrix(' + [m.a, m.b, m.c, m.d, m.e, m.f].join(' ') + ')'; }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  // Resolves when an animation ends, or after its duration if the timeline is paused (background tab).
  function finished(anim) {
    if (!anim || !anim.finished) return Promise.resolve();
    var ms = 0; try { ms = anim.effect.getComputedTiming().endTime || 0; } catch (e) {}
    return Promise.race([anim.finished.catch(function () {}), wait(ms + 80)]).then(function () {
      try { anim.finish(); } catch (e) {}
    });
  }
  function parseRatio(r) {
    if (typeof r === 'number') return r;
    if (typeof r === 'string' && r.indexOf(':') > 0) { var p = r.split(':'); return parseFloat(p[0]) / parseFloat(p[1]); }
    return null;
  }

  /* ------------------------------ sound ------------------------------ */
  function Sound() {
    var ctx = null, master = null, noiseBuf = null, fan = null;
    var muted = store('oc-muted') === '1';
    var wantFan = false;
    function ensure() {
      if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.7;
      master.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      if (wantFan) setFan(true);
      return ctx;
    }
    function live() { return ctx && !muted; }
    function noise(t, dur, freq, q, type, gain) {
      var s = ctx.createBufferSource(); s.buffer = noiseBuf;
      var f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f); f.connect(g); g.connect(master);
      s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
      return f;
    }
    function tone(t, f0, f1, dur, gain, type) {
      var o = ctx.createOscillator(); o.type = type || 'sine';
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + dur + 0.05);
    }
    function setFan(on) {
      wantFan = on;
      if (!ctx) return;
      if (!fan) {
        var s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
        var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; lp.Q.value = 0.6;
        var o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 118;
        var olp = ctx.createBiquadFilter(); olp.type = 'lowpass'; olp.frequency.value = 260;
        var og = ctx.createGain(); og.gain.value = 0.18;
        var g = ctx.createGain(); g.gain.value = 0;
        s.connect(lp); lp.connect(g);
        o.connect(olp); olp.connect(og); og.connect(g);
        g.connect(master);
        s.start(); o.start();
        fan = g;
      }
      fan.gain.setTargetAtTime(on ? 0.16 : 0, ctx.currentTime, on ? 0.35 : 0.2);
    }
    // Leaving the page: fade quickly, then release the audio device entirely.
    // wantFan is kept, so the fan comes back on the next interaction if the page is restored.
    function close() {
      if (!ctx) return;
      var c = ctx; ctx = null; fan = null; master = null;
      try { c.close(); } catch (e) {}
    }
    function pause() { if (ctx && ctx.state === 'running') try { ctx.suspend(); } catch (e) {} }
    function resume() { if (ctx && ctx.state === 'suspended') try { ctx.resume(); } catch (e) {} }
    return {
      unlock: ensure,
      close: close,
      pause: pause,
      resume: resume,
      get muted() { return muted; },
      setMuted: function (m) {
        muted = m; store('oc-muted', m ? '1' : '0');
        if (ctx) master.gain.setTargetAtTime(m ? 0 : 0.7, ctx.currentTime, 0.03);
      },
      fan: setFan,
      clunk: function () {
        if (!live()) return; var t = ctx.currentTime;
        noise(t, 0.05, 1800, 1, 'bandpass', 0.45); tone(t, 150, 60, 0.09, 0.45);
        var t2 = t + 0.13;
        noise(t2, 0.08, 900, 1, 'bandpass', 0.55); tone(t2, 115, 45, 0.15, 0.65);
        noise(t2 + 0.02, 0.12, 3200, 0.7, 'highpass', 0.05);
      },
      click: function () {
        if (!live()) return; var t = ctx.currentTime;
        noise(t, 0.02, 4200, 0.8, 'highpass', 0.5); tone(t, 1800, 900, 0.015, 0.12, 'square');
      },
      tick: function () {
        if (!live()) return; noise(ctx.currentTime, 0.012, 6000, 1, 'highpass', 0.2);
      },
      lift: function () {
        if (!live()) return; var t = ctx.currentTime;
        noise(t, 0.03, 2500, 1, 'bandpass', 0.25);
        var f = noise(t + 0.02, 0.45, 300, 1.2, 'bandpass', 0.12);
        f.frequency.exponentialRampToValueAtTime(1400, t + 0.45);
      },
      drop: function () {
        if (!live()) return; var t = ctx.currentTime;
        tone(t, 95, 36, 0.28, 0.9); noise(t, 0.12, 600, 0.8, 'lowpass', 0.6);
        noise(t + 0.05, 0.16, 2600, 0.5, 'bandpass', 0.07);
      }
    };
  }

  /* --------------------------- art pipeline -------------------------- */
  // Rewrites an Illustrator/Figma <style> block so it only applies inside the projector.
  function scopeCss(css) {
    return css.replace(/(^|\})\s*([^{}@]+)\{/g, function (m, close, sel) {
      return close + sel.split(',').map(function (s) { return '.oc-root ' + s.trim(); }).join(',') + '{';
    });
  }

  function loadArtText(cfg) {
    var tpl = document.querySelector('template[data-oc-art]');
    if (tpl) return Promise.resolve(tpl.innerHTML);
    if (cfg.artUrl) {
      return fetch(cfg.artUrl).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
        .catch(function (e) { console.warn('[off-the-clock] art failed to load, using built-in art', e); return DEFAULT_ART; });
    }
    return Promise.resolve(DEFAULT_ART);
  }

  // Parses the frame, measures every named layer and returns self-contained "pieces".
  function buildArt(text, host) {
    var doc = new DOMParser().parseFromString(text, 'image/svg+xml');
    var src = doc.documentElement;
    if (!src || src.nodeName.toLowerCase() !== 'svg' || doc.querySelector('parsererror')) return null;
    var svg = document.importNode(src, true);
    Array.prototype.forEach.call(svg.querySelectorAll('script,foreignObject,image'), function (n) { n.remove(); });
    var css = '';
    Array.prototype.forEach.call(svg.querySelectorAll('style'), function (s) { css += s.textContent; s.remove(); });

    var vb = svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width ? svg.viewBox.baseVal : null;
    var frame = vb ? { x: vb.x, y: vb.y, w: vb.width, h: vb.height }
                   : { x: 0, y: 0, w: parseFloat(svg.getAttribute('width')) || 1440, h: parseFloat(svg.getAttribute('height')) || 1024 };
    svg.setAttribute('width', frame.w); svg.setAttribute('height', frame.h);
    var meas = h('div', 'oc-measure', host);
    meas.appendChild(svg);

    var named = svg.querySelectorAll('[id],[data-name]');
    function find(key, within) {
      var names = ALIAS[key];
      var list = within ? within.querySelectorAll('[id],[data-name]') : named;
      for (var n = 0; n < names.length; n++)
        for (var i = 0; i < list.length; i++) {
          var e = list[i];
          if (norm(e.id) === names[n] || norm(e.getAttribute('data-name')) === names[n]) return e;
        }
      return null;
    }
    var L = {};
    Object.keys(ALIAS).forEach(function (k) { L[k] = find(k); });
    if (!L.ring && L.tray) L.ring = L.tray.querySelector('ellipse');
    var missing = ['tray', 'fwd', 'rev', 'sw', 'knob'].filter(function (k) { return !L[k]; });
    if (missing.length) { meas.remove(); console.warn('[off-the-clock] art is missing layers: ' + missing.join(', ')); return null; }

    var rootInv = svg.getScreenCTM().inverse();
    function rel(e) { return rootInv.multiply(e.getScreenCTM()); }
    function box(e) {
      var b = e.getBBox(), m = rel(e), xs = [], ys = [];
      [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].forEach(function (p) {
        var q = new DOMPoint(p[0], p[1]).matrixTransform(m); xs.push(q.x); ys.push(q.y);
      });
      var x = Math.min.apply(0, xs), y = Math.min.apply(0, ys);
      return { x: x, y: y, w: Math.max.apply(0, xs) - x, h: Math.max.apply(0, ys) - y };
    }
    // Ids referenced by url(#…) / href must survive; all other ids are stripped from clones.
    var refd = {};
    (svg.outerHTML.match(/url\(#([^)]+)\)|href="#([^"]+)"/g) || []).forEach(function (r) {
      refd[r.replace(/^url\(#|\)$|^(xlink:)?href="#|"$/g, '')] = 1;
    });
    var defs = svg.querySelector('defs');
    var INHERIT = ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit',
      'font-family', 'font-size', 'font-weight', 'letter-spacing', 'color', 'class'];

    // Mark the parts we need to find again inside the clones.
    var marks = { ring: L.ring, hub: L.hub, face: L.face, dial: L.dial, thumb: L.thumb, track: L.track };
    Object.keys(marks).forEach(function (k) { if (marks[k]) marks[k].setAttribute('data-oc-mark', k); });
    [L.fwd, L.rev].forEach(function (b) {
      var a = null;
      Array.prototype.forEach.call(b.querySelectorAll('[id],[data-name]'), function (e) {
        if (!a && /arrow|triangle/.test(norm(e.id) + norm(e.getAttribute('data-name')))) a = e;
      });
      if (!a) Array.prototype.forEach.call(b.querySelectorAll('path,polygon'), function (e) {
        if (!a && /fd6a02/i.test((e.getAttribute('stroke') || '') + getComputedStyle(e).stroke + (e.getAttribute('class') ? '' : ''))) a = e;
      });
      if (!a) a = b.querySelector('polygon') || b.querySelectorAll('path')[1];
      if (a) a.setAttribute('data-oc-mark', 'arrow');
    });

    function piece(layer, padding) {
      var bx = box(layer), p = padding == null ? 3 : padding;
      var v = { x: bx.x - p, y: bx.y - p, w: bx.w + 2 * p, h: bx.h + 2 * p };
      var s = svgEl('svg', { viewBox: [v.x, v.y, v.w, v.h].join(' '), 'aria-hidden': 'true', focusable: 'false',
        preserveAspectRatio: 'xMidYMid meet' });
      s.style.aspectRatio = v.w + ' / ' + v.h;
      if (defs) s.appendChild(defs.cloneNode(true));
      var g = svgEl('g', { transform: matStr(rel(layer)) }, s);
      // Carry over inherited presentation attributes from ancestors.
      for (var a = layer.parentNode; a && a.nodeType === 1; a = a.parentNode) {
        INHERIT.forEach(function (n) {
          var val = a.getAttribute(n);
          if (val && !g.hasAttribute(n)) g.setAttribute(n, val);
        });
        if (a === svg) break;
      }
      var c = layer.cloneNode(true);
      c.removeAttribute('transform');
      g.appendChild(c);
      [c].concat(Array.prototype.slice.call(c.querySelectorAll('[id]'))).forEach(function (e) {
        if (e.id && !refd[e.id]) e.removeAttribute('id');
      });
      return { svg: s, vb: v, box: bx, g: g, clone: c,
        mark: function (k) { return c.getAttribute('data-oc-mark') === k ? c : c.querySelector('[data-oc-mark="' + k + '"]'); } };
    }

    var out = {
      frame: frame, css: css,
      screen: L.screen ? box(L.screen) : null,
      tabs: L.tabs ? box(L.tabs) : null, caption: L.caption ? box(L.caption) : null, mute: L.mute ? box(L.mute) : null,
      ring: box(L.ring || L.tray),
      hub: L.hub ? box(L.hub) : null,
      face: L.face ? box(L.face) : null,
      track: L.track ? box(L.track) : null,
      thumb: L.thumb ? box(L.thumb) : null,
      thumbScale: L.thumb ? rel(L.thumb.parentNode).a || 1 : 1,
      body: L.body ? piece(L.body) : null,
      tray: piece(L.tray, 4),
      fwd: piece(L.fwd, 6), rev: piece(L.rev, 6),
      sw: piece(L.sw, 6), knob: piece(L.knob, 4)
    };
    meas.remove();
    return out;
  }

  /* --------------------------- placeholders -------------------------- */
  function placeholder(label, n, ratio) {
    var w = ratio >= 1 ? 1200 : Math.round(1200 * ratio), hh = ratio >= 1 ? Math.round(1200 / ratio) : 1200;
    var hue = (n * 47 + 200) % 360;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + hh + '" viewBox="0 0 ' + w + ' ' + hh + '">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(' + hue + ',35%,62%)"/>' +
      '<stop offset="1" stop-color="hsl(' + ((hue + 40) % 360) + ',30%,30%)"/></linearGradient></defs>' +
      '<rect width="100%" height="100%" fill="url(#g)"/>' +
      '<g fill="none" stroke="rgba(255,255,255,.35)" stroke-width="3"><circle cx="' + w / 2 + '" cy="' + hh * 0.42 + '" r="' + Math.min(w, hh) * 0.18 + '"/>' +
      '<path d="M0 ' + hh * 0.75 + ' L' + w * 0.3 + ' ' + hh * 0.55 + ' L' + w * 0.55 + ' ' + hh * 0.7 + ' L' + w * 0.8 + ' ' + hh * 0.5 + ' L' + w + ' ' + hh * 0.66 + '"/></g>' +
      '<text x="50%" y="88%" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="' + Math.round(Math.min(w, hh) / 16) + '" fill="#fff">' +
      String(label).replace(/[<&]/g, '') + '</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
  }

  /* ------------------------------ styles ----------------------------- */
  var CSS = [
'.oc-root{--oc-bg:' + BG + ';--oc-accent:' + ORANGE + ';--oc-lamp:' + LAMP_WHITE + ';--oc-top:var(--oc-nav-height,80px);position:relative;display:flex;align-items:center;justify-content:center;min-height:calc(100vh - var(--oc-top));min-height:calc(100svh - var(--oc-top));background:var(--oc-bg);color:#fff;font-family:"IBM Plex Sans",IBMPlexSans-Bold,ui-sans-serif,system-ui,sans-serif;font-weight:700;line-height:1.3;overflow:hidden;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;-webkit-font-smoothing:antialiased;isolation:isolate;text-align:left}',
'.oc-root *,.oc-root *::before,.oc-root *::after{box-sizing:border-box}',
'.oc-root button{all:unset;box-sizing:border-box;cursor:pointer;display:block;font:inherit;color:inherit;-webkit-tap-highlight-color:transparent}',
'.oc-root svg{display:block;width:100%;height:100%;overflow:visible;max-width:none}',
'.oc-root svg *{vector-effect:non-scaling-stroke}',
'.oc-root :focus{outline:none}',
'.oc-root :focus-visible{outline:2px solid var(--oc-accent);outline-offset:4px;border-radius:6px}',
'.oc-root .oc-stage{position:relative;width:100%;container-type:inline-size}',
'.oc-root.oc-d .oc-stage{aspect-ratio:var(--oc-ar);max-width:calc((100vh - var(--oc-top)) * var(--oc-arn));max-width:calc((100svh - var(--oc-top)) * var(--oc-arn));overflow:hidden}',
'.oc-root.oc-d .oc-abs{position:absolute;left:var(--x);top:var(--y);width:var(--w);height:var(--h)}',
'.oc-root .oc-scr{z-index:2;touch-action:pan-y;cursor:pointer}',
'.oc-root .oc-frame{position:absolute;left:50%;bottom:0;transform:translateX(-50%);overflow:hidden;opacity:0;background:var(--oc-lamp);transition:opacity .07s linear}',
'.oc-root .oc-frame.is-lit{opacity:1;transition:opacity .22s ease-out;box-shadow:0 0 50px 8px rgba(255,214,160,.16),0 0 200px 50px rgba(255,200,140,.08)}',
'.oc-root .oc-frame.is-warm{transition:opacity .45s ease-in}',
'.oc-root .oc-content{position:absolute;left:0;top:0;width:100%;height:100%}',
'.oc-root .oc-dust{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}',
'.oc-root .oc-img{position:absolute;left:0;top:0;width:100%;height:100%;max-width:none;object-fit:cover;display:block;border:0;margin:0}',
'.oc-root .oc-content.is-blank .oc-img{visibility:hidden}',
'.oc-root .oc-note{position:absolute;left:6%;bottom:6%;font-size:clamp(10px,1.1cqw,15px);letter-spacing:.14em;text-transform:uppercase;color:rgba(8,8,8,.5)}',
'.oc-root .oc-grain{position:absolute;left:-60px;top:-60px;right:-60px;bottom:-60px;background-size:160px 160px;opacity:.1;pointer-events:none;animation:oc-grain .6s steps(1) infinite}',
'@keyframes oc-grain{0%{transform:translate(0,0)}20%{transform:translate(-31px,17px)}40%{transform:translate(23px,-41px)}60%{transform:translate(-47px,-9px)}80%{transform:translate(11px,37px)}}',
'.oc-root .oc-vig{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 55%,rgba(0,0,0,.34) 100%)}',
'.oc-root .oc-flick{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;background:#000;opacity:0;animation:oc-flick 4.3s infinite}',
'@keyframes oc-flick{0%,100%{opacity:0}7%{opacity:.045}9%{opacity:0}31%{opacity:.025}33%{opacity:0}57%{opacity:.055}58%{opacity:.01}61%{opacity:.035}63%{opacity:0}84%{opacity:.02}86%{opacity:0}}',
'.oc-root.oc-rm .oc-grain,.oc-root.oc-rm .oc-flick{animation:none}',
/* first-visit cues: orange band toward LAMP until the lamp is on; 12 o'clock dot pulses while the image is out of focus */
'@keyframes oc-cue{0%,100%{opacity:.22}50%{opacity:.7}}',
'@keyframes oc-dot{0%,100%{opacity:1}50%{opacity:.25}}',
'.oc-root [data-oc-mark=lampcue]{animation:oc-cue 2.6s ease-in-out infinite}',
'.oc-root.oc-lampon [data-oc-mark=lampcue]{display:none}',
'.oc-root.oc-needfocus [data-oc-mark=stop12]{animation:oc-dot 1.4s ease-in-out infinite}',
'.oc-root.oc-rm [data-oc-mark=lampcue]{animation:none;opacity:.45}',
'.oc-root.oc-rm.oc-needfocus [data-oc-mark=stop12]{animation:none}',
'.oc-root .oc-body{z-index:4;pointer-events:none}',
'.oc-root .oc-trayw{z-index:5;pointer-events:none}',
'.oc-root .oc-ctl{z-index:6}',
'.oc-root .oc-btn{touch-action:manipulation}',
'.oc-root .oc-btn svg{transition:transform .06s}',
'.oc-root .oc-btn.is-pressed svg{transform:translateY(3px)}',
'.oc-root .oc-btn.is-pressed [data-oc-mark=arrow]{fill:var(--oc-accent)!important}',
'.oc-root .oc-btn[aria-disabled=true]{cursor:default}',
'.oc-root .oc-btn[aria-disabled=true] svg{opacity:.4}',
'.oc-root .oc-sw,.oc-root .oc-knob{cursor:grab;touch-action:none}',
'.oc-root .oc-sw.is-drag,.oc-root .oc-knob.is-drag{cursor:grabbing}',
'.oc-root .oc-thumb{transition:transform .15s cubic-bezier(.3,1.5,.5,1)}',
'.oc-root .oc-sw.is-drag .oc-thumb{transition:none}',
'.oc-root.oc-rm .oc-thumb{transition:transform .12s ease}',
'.oc-root .oc-tabs{display:flex;flex-direction:column;gap:10px;justify-content:flex-end}',
'.oc-root .oc-tab{min-height:44px;display:flex!important;align-items:center;gap:10px;padding:0 14px;border:1px solid rgba(255,255,255,.35);border-radius:8px;font-size:clamp(11px,.95cqw,14px);letter-spacing:.08em;text-transform:uppercase;white-space:nowrap;color:rgba(255,255,255,.65);transition:color .15s,border-color .15s}',
'.oc-root .oc-tab:hover{color:#fff}',
'.oc-root .oc-tab[aria-selected=true]{border-color:#fff;color:#fff}',
'.oc-root.oc-d .oc-tabs{justify-content:center;gap:8px}',
'.oc-root.oc-d .oc-tab{flex:1;min-height:36px;max-height:52px;justify-content:center;padding:0 12px;font-size:clamp(10px,.68cqw,13px)}',
'.oc-root .oc-tab::before{content:"";flex:none;width:7px;height:7px;border-radius:50%;border:1px solid currentColor}',
'.oc-root .oc-tab[aria-selected=true]::before{background:var(--oc-accent);border-color:var(--oc-accent)}',
'.oc-root .oc-cap{display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-end;text-align:right;gap:5px;font-size:clamp(11px,.95cqw,14px);letter-spacing:.08em;text-transform:uppercase;pointer-events:none}',
'.oc-root .oc-cam{color:rgba(255,255,255,.55)}',
'.oc-root .oc-cnt{font-variant-numeric:tabular-nums}',
'.oc-root .oc-mute{display:flex!important;align-items:center;justify-content:center;min-width:44px;min-height:44px}',
'.oc-root .oc-mute svg{width:26px;height:26px}',
'.oc-root .oc-sr{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap}',
'.oc-measure{position:absolute;left:-20000px;top:0;visibility:hidden;pointer-events:none}',
/* phone: a separate arrangement, positioned in px by layoutPhone() */
'.oc-root.oc-m{align-items:flex-start}',
'.oc-root.oc-m .oc-stage{height:var(--oc-sh)}',
'.oc-root.oc-m .oc-abs{position:absolute;left:var(--mx);top:var(--my);width:var(--mw);height:var(--mh)}',
'.oc-root.oc-m .oc-body{display:none}',
'.oc-root.oc-m .oc-tabs{flex-direction:row;gap:12px}',
'.oc-root.oc-m .oc-tab{flex:1;min-height:0;justify-content:center;font-size:clamp(10px,3vw,13px)}',
'.oc-root.oc-m .oc-cap{flex-direction:row;justify-content:center;align-items:center;text-align:center;white-space:nowrap;gap:0;font-size:clamp(9px,2.75vw,12px);letter-spacing:.06em}',
'.oc-root.oc-m .oc-cam::after{content:"\\00a0·\\00a0"}'
  ].join('\n');

  function injectStyles(extra) {
    if (document.getElementById('oc-styles')) return;
    var s = h('style', '', document.head, { id: 'oc-styles' });
    s.textContent = CSS + '\n' + (extra || '');
  }

  function noiseTile() {
    try {
      var c = document.createElement('canvas'); c.width = c.height = 160;
      var x = c.getContext('2d'), d = x.createImageData(160, 160);
      for (var i = 0; i < d.data.length; i += 4) { var v = Math.random() * 255 | 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
      x.putImageData(d, 0, 0);
      return 'url(' + c.toDataURL() + ')';
    } catch (e) { return 'none'; }
  }

  /* ---------------------------- projector ---------------------------- */
  function Projector(mount, cfg, art) {
    var snd = Sound();
    var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    var RM = !!mq.matches;
    var uid = 'oc' + Math.random().toString(36).slice(2, 7);

    /* data */
    var locs = (cfg.locations || []).map(function (l, li) {
      var gaps = [].concat(l.gapAfter == null ? [] : l.gapAfter).map(Number);
      var photos = (l.photos || []).map(function (p, i) {
        var r = parseRatio(p.ratio) || 1.5;
        return { src: p.src || placeholder(l.label + ' · ' + (i + 1), li * 13 + i, r), alt: p.alt || '', ratio: parseRatio(p.ratio) };
      });
      var slots = [];
      photos.forEach(function (p, i) { slots.push({ photo: p, n: i + 1 }); if (gaps.indexOf(i + 1) > -1) slots.push({ gap: true }); });
      slots.push({ end: true });
      return { id: l.id || 'tray' + li, label: l.label || ('Tray ' + (li + 1)), photos: photos, slots: slots.slice(0, SLOTS) };
    });
    if (!locs.length) { console.warn('[off-the-clock] no locations configured'); return; }

    var S = { li: 0, pos: 0, power: 0, focus: 0, trayOn: true, swapping: false, want: 0 };
    function loc() { return locs[S.li]; }

    /* images */
    var cache = {};
    function getImg(p) {
      if (!cache[p.src]) cache[p.src] = new Promise(function (res) {
        var im = new Image(); im.decoding = 'async';
        im.onload = function () {
          if (!p.ratio && im.naturalHeight) p.ratio = im.naturalWidth / im.naturalHeight;
          (im.decode ? im.decode().catch(function () {}) : Promise.resolve()).then(function () { res(im); });
        };
        im.onerror = function () { res(null); };
        im.src = p.src;
      });
      return cache[p.src];
    }
    function preload() {
      var sl = loc().slots;
      [S.pos - 1, S.pos + 1, S.pos + 2].forEach(function (i) { if (sl[i] && sl[i].photo) getImg(sl[i].photo); });
      locs.forEach(function (l) { if (l.photos[0]) getImg(l.photos[0]); });
    }

    /* DOM */
    var F = art.frame;
    var root = h('div', 'oc-root oc-d', null, { role: 'region', 'aria-label': cfg.title || 'Off the clock: travel slide projector' });
    if (RM) root.classList.add('oc-rm');
    var stage = h('div', 'oc-stage', root);
    stage.style.setProperty('--oc-ar', F.w + ' / ' + F.h);
    stage.style.setProperty('--oc-arn', String(F.w / F.h));
    function place(e, b) {
      e.classList.add('oc-abs');
      e.style.setProperty('--x', ((b.x - F.x) / F.w * 100) + '%');
      e.style.setProperty('--y', ((b.y - F.y) / F.h * 100) + '%');
      e.style.setProperty('--w', (b.w / F.w * 100) + '%');
      e.style.setProperty('--h', (b.h / F.h * 100) + '%');
      return e;
    }


    // Screen
    var ringB = art.ring;
    var scrBox = art.screen || { x: ringB.x + ringB.w * 0.1, y: F.y + F.h * 0.03, w: ringB.w * 0.8, h: ringB.y - F.y - F.h * 0.03 + 6 };
    var scr = place(h('div', 'oc-scr', stage, { id: uid + '-screen', role: 'tabpanel' }), scrBox);
    var frameEl = h('div', 'oc-frame', scr);
    var content = h('div', 'oc-content', frameEl);
    var img = h('img', 'oc-img', content, { alt: '', draggable: 'false' });
    // Dust sits on the slide itself, so it moves and blurs with the photo.
    var canvas = h('canvas', 'oc-dust', content, { 'aria-hidden': 'true' });
    var cx2 = canvas.getContext('2d');
    var note = h('div', 'oc-note', frameEl); note.textContent = 'End of tray'; note.hidden = true;
    var grain = h('div', 'oc-grain', frameEl, { 'aria-hidden': 'true' }); grain.style.backgroundImage = noiseTile();
    h('div', 'oc-vig', frameEl, { 'aria-hidden': 'true' });
    h('div', 'oc-flick', frameEl, { 'aria-hidden': 'true' });

    // Body and tray
    if (art.body) { var bodyW = place(h('div', 'oc-body', stage, { 'aria-hidden': 'true' }), art.body.vb); bodyW.appendChild(art.body.svg); }
    var trayW = place(h('div', 'oc-trayw', stage, { 'aria-hidden': 'true' }), art.tray.vb);
    var T = art.tray;
    var lift = svgEl('g', {});
    while (T.svg.lastChild && T.svg.lastChild.nodeName !== 'defs') lift.insertBefore(T.svg.lastChild, lift.firstChild);
    T.svg.appendChild(lift);
    trayW.appendChild(T.svg);
    var R = { cx: ringB.x + ringB.w / 2, cy: ringB.y + ringB.h / 2, rx: ringB.w / 2, ry: ringB.h / 2 };
    var K = R.ry / R.rx;
    var hubR = art.hub ? art.hub.w / 2 * 1.02 : R.rx * 0.45;
    // Occluder so the beam and the screen's lower edge disappear behind the tray.
    var occ = svgEl('g', { fill: BG, stroke: 'none' });
    svgEl('ellipse', { cx: R.cx, cy: R.cy, rx: R.rx, ry: R.ry }, occ);
    svgEl('rect', { x: R.cx - R.rx, y: R.cy, width: R.rx * 2, height: T.vb.y + T.vb.h - R.cy + 400 }, occ);
    lift.insertBefore(occ, lift.firstChild);
    // Slots, drawn in code and clipped to the top ring.
    var defs = svgEl('defs', {}, T.svg);
    var clip = svgEl('clipPath', { id: uid + '-ring' }, defs);
    svgEl('ellipse', { cx: R.cx, cy: R.cy, rx: R.rx - 1, ry: R.ry - 1 }, clip);
    var slotsG = svgEl('g', { 'clip-path': 'url(#' + uid + '-ring)' });
    var squash = svgEl('g', { transform: 'translate(' + R.cx + ' ' + R.cy + ') scale(1 ' + K + ')' }, slotsG);
    var rotG = svgEl('g', {}, squash);
    var linesG = svgEl('g', { stroke: '#fff', 'stroke-opacity': '.32', fill: 'none' }, rotG);
    var mountsG = svgEl('g', { fill: '#fff', stroke: 'none' }, rotG);
    var rIn = hubR * 0.98, rOut = R.rx * 0.985;
    var lp = [];
    for (var i = 0; i < SLOTS; i++) {
      var a = (i * STEP - STEP / 2) * Math.PI / 180;
      lp.push('M' + (Math.cos(a) * rIn).toFixed(2) + ' ' + (Math.sin(a) * rIn).toFixed(2) + 'L' + (Math.cos(a) * rOut).toFixed(2) + ' ' + (Math.sin(a) * rOut).toFixed(2));
    }
    svgEl('path', { d: lp.join('') }, linesG);
    svgEl('ellipse', { cx: 0, cy: 0, rx: rOut * 0.93, ry: rOut * 0.93, 'stroke-opacity': '.18' }, linesG);
    var hubEl = T.mark('hub');
    var ringEl = T.mark('ring');
    if (hubEl && hubEl.parentNode) hubEl.parentNode.insertBefore(slotsG, hubEl);
    else if (ringEl && ringEl.parentNode) ringEl.parentNode.insertBefore(slotsG, ringEl.nextSibling);
    else lift.appendChild(slotsG);

    function drawMounts() {
      while (mountsG.firstChild) mountsG.removeChild(mountsG.firstChild);
      if (!S.trayOn && !S.swapping) return;
      var sl = loc().slots, d = '', cur = '';
      var r0 = rIn * 1.04, r1 = rOut * 0.965;
      for (var i = 0; i < sl.length; i++) {
        if (!sl[i].photo) continue;
        var a0 = (i * STEP - STEP * 0.36) * Math.PI / 180, a1 = (i * STEP + STEP * 0.36) * Math.PI / 180;
        var q = 'M' + (Math.cos(a0) * r0).toFixed(2) + ' ' + (Math.sin(a0) * r0).toFixed(2) +
             'L' + (Math.cos(a0) * r1).toFixed(2) + ' ' + (Math.sin(a0) * r1).toFixed(2) +
             'L' + (Math.cos(a1) * r1).toFixed(2) + ' ' + (Math.sin(a1) * r1).toFixed(2) +
             'L' + (Math.cos(a1) * r0).toFixed(2) + ' ' + (Math.sin(a1) * r0).toFixed(2) + 'Z';
        if (i === S.pos && S.trayOn) cur += q; else d += q;
      }
      if (d) svgEl('path', { d: d, 'fill-opacity': '.92' }, mountsG);
      if (cur) svgEl('path', { d: cur, fill: ORANGE }, mountsG);
    }

    /* tray rotation: always derived from S.pos, so it can't drift */
    var rot = { from: -90, to: -90, cur: -90, t0: 0, dur: 1 };
    function setRot() { rotG.setAttribute('transform', 'rotate(' + rot.cur.toFixed(3) + ')'); }
    function rotTo(instant) {
      var target = -90 - S.pos * STEP;
      if (instant) { rot.from = rot.to = rot.cur = target; setRot(); return; }
      rot.from = rot.cur; rot.to = target; rot.t0 = performance.now(); rot.dur = RM ? 160 : 600;
      kick();
    }
    function easeOutBack(t) { var c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
    function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

    // Controls
    function makeBtn(cls, p, label) {
      var b = place(h('button', 'oc-btn oc-ctl ' + cls, stage, { type: 'button', 'aria-label': label, 'aria-controls': uid + '-screen' }), p.vb);
      b.appendChild(p.svg);
      return b;
    }
    var fwd = makeBtn('oc-fwd', art.fwd, 'Forward: next slide');
    var rev = makeBtn('oc-rev', art.rev, 'Reverse: previous slide');

    var sw = place(h('div', 'oc-sw oc-ctl', stage, { role: 'slider', tabindex: '0', 'aria-label': 'Power switch',
      'aria-valuemin': '0', 'aria-valuemax': '2', 'aria-orientation': 'horizontal' }), art.sw.vb);
    sw.appendChild(art.sw.svg);
    var thumbEl = art.sw.mark('thumb'), thumbG = null, stops = [0, 0, 0], axis = 'x';
    if (thumbEl && art.track && art.thumb) {
      thumbG = svgEl('g', { 'class': 'oc-thumb' });
      thumbEl.parentNode.insertBefore(thumbG, thumbEl); thumbG.appendChild(thumbEl);
      var tr = art.track, th = art.thumb;
      axis = tr.w >= tr.h ? 'x' : 'y';
      var start = axis === 'x' ? th.x : th.y + th.h, inset = axis === 'x' ? th.x - tr.x : tr.y + tr.h - (th.y + th.h);
      var far = axis === 'x' ? tr.x + tr.w - inset - th.w : tr.y + inset + th.h;
      var sc = art.thumbScale || 1;
      stops = [0, (far - start) / 2 / sc, (far - start) / sc];
    }
    var POWER_TXT = ['Off', 'Fan', 'Lamp'];

    var knob = place(h('div', 'oc-knob oc-ctl', stage, { role: 'slider', tabindex: '0', 'aria-label': 'Focus',
      'aria-valuemin': String(-FMAX), 'aria-valuemax': String(FMAX) }), art.knob.vb);
    knob.appendChild(art.knob.svg);
    var face = art.face || { x: art.knob.box.x, y: art.knob.box.y, w: art.knob.box.w, h: art.knob.box.w };
    var FC = { cx: face.x + face.w / 2, cy: face.y + face.h / 2, r: face.w / 2, ry: face.h / 2 };
    var kdefs = svgEl('defs', {}, art.knob.svg);
    var kclip = svgEl('clipPath', { id: uid + '-face' }, kdefs);
    svgEl('ellipse', { cx: FC.cx, cy: FC.cy, rx: FC.r - 1.5, ry: FC.ry - 1.5 }, kclip);
    // The face and bar turn together like a real dial; the outer ring and hashes stay put.
    var dial = art.knob.mark('dial');
    var faceEl = art.knob.mark('face');
    if (!dial) { dial = svgEl('g', {}); if (faceEl && faceEl.parentNode) faceEl.parentNode.insertBefore(dial, faceEl.nextSibling); else art.knob.svg.appendChild(dial); }
    var grips = svgEl('g', { 'clip-path': 'url(#' + uid + '-face)', stroke: '#fff', fill: 'none' });
    dial.insertBefore(grips, dial.firstChild);
    function drawGrips() {
      while (grips.firstChild) grips.removeChild(grips.firstChild);
      var N = 18;
      for (var j = 0; j < N; j++) {
        var ph = (j + 0.5) * 2 * Math.PI / N;
        var c = Math.cos(ph); if (c <= 0.05) continue;
        var y = FC.cy + Math.sin(ph) * FC.ry * 0.96;
        svgEl('line', { x1: FC.cx - FC.r, y1: y, x2: FC.cx + FC.r, y2: y, 'stroke-opacity': (0.12 + 0.4 * c).toFixed(2) }, grips);
      }
    }
    // The bar points at 12 in the art (sharp); each step is one hour (30deg).
    var dialRot = { from: 0, to: 0, cur: 0, t0: 0, dur: 1 };
    function setDial() { dial.setAttribute('transform', 'rotate(' + dialRot.cur.toFixed(2) + ' ' + FC.cx + ' ' + FC.cy + ')'); }
    function turnDial(instant) {
      var target = S.focus * 30;
      if (instant || RM) { dialRot.from = dialRot.to = dialRot.cur = target; setDial(); return; }
      dialRot.from = dialRot.cur; dialRot.to = target; dialRot.t0 = performance.now(); dialRot.dur = 180;
      kick();
    }

    // Tabs
    var tabsBox = art.tabs || DEFAULT_BOXES.tabs;
    var tabs = place(h('div', 'oc-tabs oc-ctl', stage, { role: 'tablist', 'aria-label': 'Slide trays' }), tabsBox);
    var tabBtns = locs.map(function (l, i) {
      var b = h('button', 'oc-tab', tabs, { type: 'button', role: 'tab', id: uid + '-tab-' + i, 'aria-controls': uid + '-screen' });
      b.textContent = l.label;
      b.addEventListener('click', function () { requestTray(i); });
      return b;
    });
    tabs.addEventListener('keydown', function (e) {
      var i = tabBtns.indexOf(document.activeElement); if (i < 0) return;
      var n = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % tabBtns.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + tabBtns.length) % tabBtns.length;
      else if (e.key === 'Home') n = 0; else if (e.key === 'End') n = tabBtns.length - 1;
      if (n == null) return;
      e.preventDefault(); tabBtns[n].focus(); requestTray(n);
    });

    // Caption
    var cap = place(h('div', 'oc-cap oc-ctl', stage), art.caption || DEFAULT_BOXES.caption);
    var camEl = h('div', 'oc-cam', cap); camEl.textContent = cfg.camera || 'Sony a6000 · Sigma 30mm';
    var locLine = h('div', '', cap);
    var locEl = h('span', '', locLine); h('span', '', locLine).textContent = ' · ';
    var cntEl = h('span', 'oc-cnt', locLine);

    // Mute
    var mute = place(h('button', 'oc-mute oc-ctl', stage, { type: 'button', 'aria-label': 'Mute sound' }), art.mute || DEFAULT_BOXES.mute);
    var live = h('div', 'oc-sr', root, { 'aria-live': 'polite', 'aria-atomic': 'true' });

    mount.appendChild(root);

    /* -------------------------- rendering -------------------------- */
    function view() {
      if (!S.trayOn) return { blank: true };
      var sl = loc().slots[S.pos];
      if (sl.photo) return { photo: sl.photo, n: sl.n };
      return { blank: true, end: !!sl.end, gap: !!sl.gap };
    }
    var curRatio = 1;
    function sizeFrame() {
      var w = scr.clientWidth, hh = scr.clientHeight;
      if (!w || !hh) return;
      var fw = Math.min(w, hh * curRatio), fh = fw / curRatio;
      frameEl.style.width = Math.round(fw) + 'px';
      frameEl.style.height = Math.round(fh) + 'px';
    }
    function apply(v) {
      if (v.photo) {
        if (img.getAttribute('src') !== v.photo.src) { img.src = v.photo.src; newSpecks(); }
        img.alt = v.photo.alt;
        content.classList.remove('is-blank');
        curRatio = v.photo.ratio || 1.5;
      } else {
        img.alt = '';
        content.classList.add('is-blank');
        curRatio = 1;
      }
      note.hidden = !v.end;
      img.style.filter = '';
      applyFocus();
      sizeFrame();
    }
    // Blur per dial step away from 12: 11/1 slight, 10/2 more, 9/3 most.
    var FOCUS_BLUR = [0, 1.6, 4.5, 9];
    function focusPx(f) { return FOCUS_BLUR[Math.min(FMAX, Math.abs(f == null ? S.focus : f))] * (frameEl.clientWidth || 700) / 700; }
    function applyFocus() {
      var px = focusPx();
      content.style.filter = px ? 'blur(' + px.toFixed(2) + 'px)' : '';
      note.style.filter = content.style.filter;
    }

    var tok = 0, fx = [];
    function stopFx(list) { (list || fx).forEach(function (a) { try { a.cancel(); } catch (e) {} }); if (!list) fx = []; }
    function blurS(px) { return 'blur(' + Math.max(0, px).toFixed(2) + 'px)'; }
    function shutBlur() { return (frameEl.clientWidth || 700) / 45; }
    // mode: 'drop' (slide blurs and goes dark, next slide drops in and sharpens),
    //       'warm' (lamp comes up), undefined (immediate)
    function present(mode) {
      var t = ++tok;
      updateCaption();
      var lit = S.power === 2;
      if (!lit) { stopFx(); frameEl.classList.remove('is-lit', 'is-warm'); kick(); return Promise.resolve(); }
      var v = view();
      var wasLit = frameEl.classList.contains('is-lit');
      var ready = v.photo ? getImg(v.photo) : Promise.resolve();
      var gate = Promise.resolve();
      if (mode === 'drop' && wasLit) {
        var op = parseFloat(getComputedStyle(frameEl).opacity), fNow = getComputedStyle(content).filter;
        var dur = RM ? 120 : 300;
        stopFx();
        fx.push(frameEl.animate([{ opacity: isNaN(op) ? 1 : op }, { opacity: 0 }], { duration: dur, easing: 'ease-in', fill: 'forwards' }));
        if (!RM) fx.push(content.animate([{ filter: fNow && fNow !== 'none' ? fNow : 'blur(0px)' }, { filter: blurS(focusPx() + shutBlur()) }],
          { duration: dur, easing: 'ease-in', fill: 'forwards' }));
        gate = wait(dur + (RM ? 0 : 60));
      }
      return Promise.all([ready, gate]).then(function () {
        if (t !== tok) return;
        apply(view());
        frameEl.classList.toggle('is-warm', mode === 'warm');
        frameEl.classList.add('is-lit');
        var old = fx; fx = [];
        if (mode === 'drop' || mode === 'warm') {
          if (RM) fx.push(content.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' }));
          else {
            var b = focusPx(), sb = shutBlur();
            if (old.length) fx.push(frameEl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }));
            fx.push(content.animate([
              { transform: 'translateY(-6%)', filter: blurS(b + sb) },
              { transform: 'translateY(1.4%)', filter: blurS(b + sb * 0.35), offset: 0.5 },
              { transform: 'translateY(-0.5%)', filter: blurS(b + sb * 0.1), offset: 0.78 },
              { transform: 'none', filter: blurS(b) }
            ], { duration: 580, easing: 'cubic-bezier(.3,.6,.4,1)' }));
          }
        }
        stopFx(old);
        kick();
      });
    }

    function updateCaption() {
      var l = loc(), v = view();
      locEl.textContent = l.label;
      var total = pad2(l.photos.length);
      cntEl.textContent = (v.photo ? pad2(v.n) : '—') + ' / ' + total;
      fwd.setAttribute('aria-disabled', String(S.swapping || !S.trayOn || S.pos >= l.slots.length - 1));
      rev.setAttribute('aria-disabled', String(S.swapping || !S.trayOn || S.pos <= 0));
      tabBtns.forEach(function (b, i) {
        var on = i === S.want;
        b.setAttribute('aria-selected', String(on));
        b.tabIndex = on ? 0 : -1;
      });
      scr.setAttribute('aria-labelledby', uid + '-tab-' + S.want);
    }
    function announce(msg) { live.textContent = ''; setTimeout(function () { live.textContent = msg; }, 30); }
    function describe() {
      var l = loc(), v = view();
      if (!S.trayOn) return 'No tray on the projector';
      if (v.photo) return 'Slide ' + v.n + ' of ' + l.photos.length + '. ' + v.photo.alt + (S.power < 2 ? ' (lamp is off)' : '');
      if (v.end) return 'End of tray. Empty slot.';
      return 'Empty slot.';
    }

    /* --------------------------- actions --------------------------- */
    function flash(b) { b.classList.add('is-pressed'); setTimeout(function () { b.classList.remove('is-pressed'); }, 140); }
    function step(d, viaKey) {
      if (S.swapping || !S.trayOn) return;
      var n = S.pos + d;
      if (n < 0 || n >= loc().slots.length) return;
      if (viaKey) flash(d > 0 ? fwd : rev);
      S.pos = n;
      snd.clunk();
      rotTo(false);
      drawMounts();
      present('drop');
      preload();
      announce(describe());
    }
    fwd.addEventListener('click', function () { step(1); });
    rev.addEventListener('click', function () { step(-1); });
    [fwd, rev].forEach(function (b) {
      b.addEventListener('pointerdown', function () { if (b.getAttribute('aria-disabled') !== 'true') b.classList.add('is-pressed'); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, function () { b.classList.remove('is-pressed'); }); });
      b.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') b.classList.add('is-pressed'); });
      b.addEventListener('keyup', function () { b.classList.remove('is-pressed'); });
    });

    // Power
    function positionThumb(px) {
      if (!thumbG) return;
      var v = px != null ? px : stops[S.power];
      thumbG.style.transform = axis === 'x' ? 'translate(' + v + 'px,0)' : 'translate(0,' + v + 'px)';
    }
    function setPower(p) {
      p = clamp(p, 0, 2);
      positionThumb();
      if (p === S.power) return;
      var was = S.power;
      S.power = p;
      syncCues();
      positionThumb();
      snd.click();
      snd.fan(p >= 1);
      sw.setAttribute('aria-valuenow', String(p));
      sw.setAttribute('aria-valuetext', POWER_TXT[p]);
      if (p === 2) present(was < 2 ? 'warm' : 'drop'); else present();
      announce(p === 2 ? 'Lamp on. ' + describe() : p === 1 ? 'Fan on, lamp off.' : 'Projector off.');
    }
    (function () {
      var drag = null;
      function svgPos(e) {
        var m = art.sw.svg.getScreenCTM(); if (!m) return 0;
        var pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
        return axis === 'x' ? pt.x : pt.y;
      }
      sw.addEventListener('pointerdown', function (e) {
        if (e.button > 0) return;
        drag = { id: e.pointerId, start: svgPos(e), x: e.clientX, y: e.clientY, moved: false, base: stops[S.power] };
        sw.setPointerCapture(e.pointerId);
      });
      sw.addEventListener('pointermove', function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 4) { drag.moved = true; sw.classList.add('is-drag'); }
        if (drag.moved) {
          var lo = Math.min(stops[0], stops[2]), hi = Math.max(stops[0], stops[2]);
          positionThumb(clamp(drag.base + svgPos(e) - drag.start, lo, hi));
          drag.cur = clamp(drag.base + svgPos(e) - drag.start, lo, hi);
        }
      });
      function end(e) {
        if (!drag || e.pointerId !== drag.id) return;
        sw.classList.remove('is-drag');
        if (drag.moved && drag.cur != null) {
          var best = 0;
          for (var i = 1; i < 3; i++) if (Math.abs(stops[i] - drag.cur) < Math.abs(stops[best] - drag.cur)) best = i;
          setPower(best); positionThumb();
        } else if (!drag.moved && e.type === 'pointerup') {
          // Tap: jump to the position tapped, or step on if the thumb itself was tapped.
          var at = svgPos(e), tr = art.track, th = art.thumb, target = (S.power + 1) % 3;
          if (tr && th) {
            var origin = (axis === 'x' ? th.x + th.w / 2 : th.y + th.h / 2);
            var near = 0;
            for (var k = 1; k < 3; k++) if (Math.abs(origin + stops[k] - at) < Math.abs(origin + stops[near] - at)) near = k;
            var half = (axis === 'x' ? th.w : th.h) / 2;
            if (near !== S.power && Math.abs(origin + stops[near] - at) < half * 1.4) target = near;
          }
          setPower(target);
        }
        drag = null;
      }
      sw.addEventListener('pointerup', end);
      sw.addEventListener('pointercancel', end);
      sw.addEventListener('keydown', function (e) {
        var p = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') p = S.power + 1;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') p = S.power - 1;
        else if (e.key === 'Home') p = 0; else if (e.key === 'End') p = 2;
        else if (e.key === ' ' || e.key === 'Enter') p = (S.power + 1) % 3;
        if (p == null) return;
        e.preventDefault(); setPower(p);
      });
    })();

    // Focus
    function setFocus(v) {
      v = clamp(Math.round(v), -FMAX, FMAX);
      if (v === S.focus) return;
      S.focus = v;
      syncCues();
      snd.tick();
      turnDial(); applyFocus(); updateKnobAria();
    }
    function updateKnobAria() {
      var a = Math.abs(S.focus);
      knob.setAttribute('aria-valuenow', String(S.focus));
      knob.setAttribute('aria-valuetext', a === 0 ? 'Sharp' : (a === 1 ? 'Slightly soft' : a === 2 ? 'Soft' : 'Very soft') + (S.focus < 0 ? ', focused near' : ', focused far'));
    }
    (function () {
      var drag = null, wheelAcc = 0, STEP_DEG = 24;
      // Angle of the pointer around the dial's centre, in degrees (0 = 3 o'clock, -90 = 12).
      function angleAt(e) {
        var m = art.knob.svg.getScreenCTM(); if (!m) return null;
        var c = new DOMPoint(FC.cx, FC.cy).matrixTransform(m);
        return Math.atan2(e.clientY - c.y, e.clientX - c.x) * 180 / Math.PI;
      }
      knob.addEventListener('pointerdown', function (e) {
        if (e.button > 0) return;
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, a: angleAt(e), acc: 0, moved: false };
        knob.setPointerCapture(e.pointerId); knob.classList.add('is-drag');
      });
      knob.addEventListener('pointermove', function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 4) drag.moved = true;
        var a = angleAt(e); if (a == null || drag.a == null) { drag.a = a; return; }
        var d = a - drag.a; if (d > 180) d -= 360; if (d < -180) d += 360;
        drag.a = a; drag.acc += d;
        while (Math.abs(drag.acc) >= STEP_DEG) {
          var dir = drag.acc > 0 ? 1 : -1;
          setFocus(S.focus + dir); drag.acc -= dir * STEP_DEG;
          if (Math.abs(S.focus) === FMAX && Math.sign(S.focus) === dir) drag.acc = 0; // at a stop
        }
      });
      knob.addEventListener('pointerup', function (e) {
        if (!drag || e.pointerId !== drag.id || drag.moved) return;
        // Tap on the upper half: turn straight to the nearest hour.
        var a = angleAt(e); if (a == null || a > 0) return;
        setFocus(clamp(Math.round((a + 90) / 30), -FMAX, FMAX));
      });
      function end(e) { if (drag && e.pointerId === drag.id) { drag = null; knob.classList.remove('is-drag'); } }
      knob.addEventListener('pointerup', end); knob.addEventListener('pointercancel', end);
      knob.addEventListener('wheel', function (e) {
        e.preventDefault();
        wheelAcc += (e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY);
        while (Math.abs(wheelAcc) >= 40) { setFocus(S.focus + (wheelAcc > 0 ? -1 : 1)); wheelAcc -= 40 * Math.sign(wheelAcc); }
      }, { passive: false });
      knob.addEventListener('keydown', function (e) {
        var v = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') v = S.focus + 1;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') v = S.focus - 1;
                else if (e.key === 'Home') v = -FMAX; else if (e.key === 'End') v = FMAX;
        if (v == null) return;
        e.preventDefault(); setFocus(v);
      });
    })();

    // Screen: tap or swipe
    (function () {
      var p = null;
      scr.addEventListener('pointerdown', function (e) { if (e.button > 0) return; p = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
      scr.addEventListener('pointerup', function (e) {
        if (!p || p.id !== e.pointerId) return;
        var dx = e.clientX - p.x, dy = e.clientY - p.y; p = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1, true);
        else if (Math.abs(dx) < 10 && Math.abs(dy) < 10) step(1, true);
      });
      scr.addEventListener('pointercancel', function () { p = null; });
    })();

    // Global arrow keys (only when focus isn't somewhere else on the page)
    function onKey(e) {
      if (!root.isConnected || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var a = document.activeElement;
      if (a && a !== document.body && !root.contains(a)) return;
      if (a && (a.getAttribute('role') === 'slider' || a.getAttribute('role') === 'tab')) return;
      e.preventDefault();
      step(e.key === 'ArrowRight' ? 1 : -1, true);
    }
    document.addEventListener('keydown', onKey);

    // Mute
    var ICON_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9.5c1.2 1.4 1.2 3.6 0 5M18.5 7c2.6 2.8 2.6 7.2 0 10"/></svg>';
    var ICON_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5" stroke="' + ORANGE + '"/></svg>';
    function renderMute() {
      mute.innerHTML = snd.muted ? ICON_OFF : ICON_ON;
      mute.setAttribute('aria-pressed', String(snd.muted));
    }
    mute.addEventListener('click', function () { snd.unlock(); snd.setMuted(!snd.muted); renderMute(); });
    // Sound starts only after the visitor's first interaction.
    ['pointerdown', 'keydown'].forEach(function (ev) { root.addEventListener(ev, function () { snd.unlock(); }, true); });

    /* ------------------------- tray swapping ------------------------ */
    function requestTray(i) {
      S.want = i; updateCaption();
      if (S.swapping) return;
      if (i === S.li && S.trayOn) return;
      runSwaps();
    }
    function runSwaps() {
      S.swapping = true; updateCaption();
      var liftD = T.vb.h * 1.25;
      function once() {
        var target = S.want;
        var p;
        snd.lift();
        if (RM) p = finished(lift.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }));
        else p = finished(lift.animate([
          { transform: 'translate(0,0)', opacity: 1 },
          { transform: 'translate(0,-' + (liftD * 0.12) + 'px)', opacity: 1, offset: 0.3 },
          { transform: 'translate(0,-' + liftD + 'px)', opacity: 0 }
        ], { duration: 560, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' }));
        // The slide leaves the gate with the tray: shutter, then bare lamp-white.
        return wait(RM ? 60 : 140).then(function () {
          S.trayOn = false; updateCaption(); present('drop'); announce('Tray lifted off.');
          return p;
        }).then(function () { return wait(RM ? 120 : 380); }).then(function () {
          S.li = target; S.pos = 0; rotTo(true); drawMounts(); updateCaption();
          var d;
          if (RM) d = finished(lift.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, fill: 'forwards' }));
          else {
            d = finished(lift.animate([
              { transform: 'translate(0,-' + (liftD * 0.7) + 'px)', opacity: 0, easing: 'cubic-bezier(.55,0,1,.45)' },
              { transform: 'translate(0,0)', opacity: 1, offset: 0.55 },
              { transform: 'translate(0,' + (liftD * 0.025) + 'px)', offset: 0.68 },
              { transform: 'translate(0,-' + (liftD * 0.012) + 'px)', offset: 0.82 },
              { transform: 'translate(0,0)', opacity: 1 }
            ], { duration: 640, fill: 'forwards' }));
            setTimeout(function () { snd.drop(); }, 640 * 0.55);
          }
          if (RM) snd.drop();
          return d;
        }).then(function () {
          S.trayOn = true;
          drawMounts();
          return wait(RM ? 60 : 160);
        }).then(function () {
          snd.clunk();
          preload();
          return present('drop');
        }).then(function () {
          announce(loc().label + ' tray loaded. ' + describe());
        });
      }
      function loop() {
        return once().then(function () { if (S.want !== S.li) return loop(); });
      }
      loop().then(function () { S.swapping = false; updateCaption(); });
    }

    /* ------------------- dust on the slide, animation ----------------- */
    // No beam: the lamp glows around the screen, and dust lives on the slide itself.
    // Bright motes drift slowly; a few dark specks (and sometimes a hair) are stuck to each slide.
    var dpr = 1, raf = 0, lampA = 0, lastT = 0, dead = false;
    var motes = [];
    for (var di = 0; di < 26; di++) motes.push({ x: Math.random(), y: Math.random(), dx: (Math.random() - 0.5) * 0.012, dy: (Math.random() - 0.5) * 0.008, r: 0.4 + Math.random() * 0.9, tw: Math.random() * 6.28 });
    var specks = [];
    function newSpecks() {
      specks = [];
      var n = 3 + Math.floor(Math.random() * 5);
      for (var i = 0; i < n; i++) specks.push({ x: Math.random(), y: Math.random(), r: 0.5 + Math.random() * 1.3, a: 0.3 + Math.random() * 0.3 });
      if (Math.random() < 0.55) {
        var x = 0.1 + Math.random() * 0.8, y = 0.1 + Math.random() * 0.8, L = 0.04 + Math.random() * 0.05, an = Math.random() * 6.28;
        specks.push({ hair: true, x: x, y: y, x2: x + Math.cos(an) * L, y2: y + Math.sin(an) * L * 1.5,
          qx: x + Math.cos(an + 0.9) * L * 0.6, qy: y + Math.sin(an + 0.9) * L * 0.9 });
      }
    }
    function drawDust(dt) {
      var w = content.clientWidth, hh = content.clientHeight, c = cx2;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      var cw = Math.max(1, Math.round(w * dpr)), ch = Math.max(1, Math.round(hh * dpr));
      if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cw, ch);
      if (lampA < 0.005 || !w || content.classList.contains('is-blank')) return;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      var k = w / 700;
      c.globalAlpha = lampA;
      c.fillStyle = '#000'; c.strokeStyle = '#000'; c.lineWidth = 0.8 * k;
      for (var i = 0; i < specks.length; i++) {
        var p = specks[i];
        if (p.hair) { c.globalAlpha = lampA * 0.45; c.beginPath(); c.moveTo(p.x * w, p.y * hh); c.quadraticCurveTo(p.qx * w, p.qy * hh, p.x2 * w, p.y2 * hh); c.stroke(); }
        else { c.globalAlpha = lampA * p.a; c.beginPath(); c.arc(p.x * w, p.y * hh, p.r * k, 0, 6.283); c.fill(); }
      }
      if (RM) { c.globalAlpha = 1; return; }
      c.fillStyle = '#fff';
      for (var m = 0; m < motes.length; m++) {
        var q = motes[m];
        q.x += q.dx * dt; q.y += q.dy * dt; q.tw += dt * 1.3;
        if (q.x < 0) q.x += 1; if (q.x > 1) q.x -= 1; if (q.y < 0) q.y += 1; if (q.y > 1) q.y -= 1;
        c.globalAlpha = lampA * (0.08 + 0.22 * (0.5 + 0.5 * Math.sin(q.tw)));
        c.beginPath(); c.arc(q.x * w, q.y * hh, q.r * k, 0, 6.283); c.fill();
      }
      c.globalAlpha = 1;
    }
    function tween(o, t, ease) {
      if (o.cur === o.to) return false;
      var k = Math.min(1, (t - o.t0) / o.dur);
      o.cur = k >= 1 ? o.to : o.from + (o.to - o.from) * ease(k);
      return true;
    }
    function frame(t) {
      raf = 0;
      if (dead) return;
      var dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0.016; lastT = t;
      var busy = false;
      if (tween(rot, t, RM ? easeOut : easeOutBack)) { setRot(); busy = true; }
      if (tween(dialRot, t, easeOut)) { setDial(); busy = true; }
      var target = frameEl.classList.contains('is-lit') ? 1 : 0;
      lampA += (target - lampA) * Math.min(1, dt * (target ? 3 : 10));
      if (Math.abs(target - lampA) < 0.003) lampA = target; else busy = true;
      drawDust(dt);
      if (busy || lampA > 0 || S.swapping) raf = requestAnimationFrame(frame);
      else lastT = 0;
    }
    function kick() { if (!raf && !dead) raf = requestAnimationFrame(frame); }

    /* ----------------------------- layout --------------------------- */
    // Phone: a one-screen stack laid out in px. Graphic parts are positioned in a
    // 603-unit-wide mock frame (John's mobile comp), scaled to fit the screen height.
    var MOCK_W = 603, TRAY_S = 1.47;
    function phoneBoxes() {
      var top = R.cy - R.ry;
      function fromTray(x, y) { return { x: MOCK_W / 2 + (x - R.cx) * TRAY_S, y: (y - top) * TRAY_S }; }
      function centered(vb, sc, cx, cy) { return { x: cx - vb.w * sc / 2, y: cy - vb.h * sc / 2, w: vb.w * sc, h: vb.h * sc }; }
      var tb = fromTray(T.vb.x, T.vb.y);
      var hubB = art.hub || { x: R.cx - R.rx * 0.5, y: R.cy - R.ry * 0.6, w: R.rx, h: R.ry * 0.9 };
      var hc = fromTray(hubB.x + hubB.w / 2, hubB.y + hubB.h / 2);
      var clipY = (hubB.y + hubB.h + 3 - top) * TRAY_S;
      var row = clipY + 12, kv = art.knob.vb, ks = 0.9;
      var knobB = { x: 486 - kv.w * ks / 2, y: row, w: kv.w * ks, h: kv.h * ks };
      var by = row + (FC.cy - kv.y) * ks + 14;
      var rv = centered(art.rev.vb, 1.3, 109, by), fw = centered(art.fwd.vb, 1.3, 252, by);
      return { tray: { x: tb.x, y: tb.y, w: T.vb.w * TRAY_S, h: T.vb.h * TRAY_S }, clipY: clipY,
        sw: centered(art.sw.vb, 1, hc.x, hc.y), knob: knobB, rev: rv, fwd: fw,
        h: Math.max(knobB.y + knobB.h, rv.y + rv.h, fw.y + fw.h) };
    }
    var PB = null;
    function setM(e, b) {
      e.style.setProperty('--mx', b.x.toFixed(1) + 'px'); e.style.setProperty('--my', b.y.toFixed(1) + 'px');
      e.style.setProperty('--mw', b.w.toFixed(1) + 'px'); e.style.setProperty('--mh', b.h.toFixed(1) + 'px');
    }
    function layoutPhone() {
      var W = root.clientWidth; if (!W) return;
      if (!PB) PB = phoneBoxes();
      var topPx = parseFloat(getComputedStyle(root).getPropertyValue('--oc-top')) || 0;
      var avail = Math.max(440, (window.innerHeight || 700) - topPx);
      var pad = 16, muteH = 44, g1 = 6, g2 = 14, g3 = 16, tabsH = 46, g4 = 12, capH = 18, padB = 14;
      var fixed = muteH + g1 + g2 + g3 + tabsH + g4 + capH + padB;
      var s0 = W / MOCK_W;
      // The tray always runs off both screen edges, as in the comp; the rest scales to fit.
      var ringW = 2 * R.rx * TRAY_S;
      function ctrlH(sc) { var t = Math.max(sc, 1.06 * W / ringW); return PB.clipY * t + (PB.h - PB.clipY) * sc; }
      var s = s0;
      while (s > s0 * 0.68 && avail - fixed - ctrlH(s) < W * 0.6) s -= s0 * 0.01;
      var ts = Math.max(s, 1.06 * W / ringW);
      var hs = Math.min(Math.max(W * 0.45, avail - fixed - ctrlH(s)), (W - 2 * pad) * 1.3);
      var y = muteH + g1;
      setM(mute, { x: W - 44 - 6, y: 0, w: 44, h: 44 });
      setM(scr, { x: pad, y: y, w: W - 2 * pad, h: hs });
      var cy0 = y + hs + g2, dy = PB.clipY * (ts - s);
      function at(b, sc, oy) { return { x: W / 2 + (b.x - MOCK_W / 2) * sc, y: cy0 + (oy || 0) + b.y * sc, w: b.w * sc, h: b.h * sc }; }
      setM(trayW, at(PB.tray, ts));
      trayW.style.clipPath = 'inset(-300% -300% ' + ((PB.tray.y + PB.tray.h - PB.clipY) * ts).toFixed(1) + 'px -300%)';
      var swB = at(PB.sw, ts); // centred in the hub at tray scale, sized at control scale
      setM(sw, { x: swB.x + (swB.w - PB.sw.w * s) / 2, y: swB.y + (swB.h - PB.sw.h * s) / 2, w: PB.sw.w * s, h: PB.sw.h * s });
      setM(rev, at(PB.rev, s, dy)); setM(fwd, at(PB.fwd, s, dy)); setM(knob, at(PB.knob, s, dy));
      y = cy0 + ctrlH(s) + g3;
      setM(tabs, { x: pad, y: y, w: W - 2 * pad, h: tabsH });
      y += tabsH + g4;
      setM(cap, { x: pad, y: y, w: W - 2 * pad, h: capH });
      stage.style.setProperty('--oc-sh', (y + capH + padB).toFixed(0) + 'px');
    }
    function layout() {
      if (dead) return;
      var phone = root.clientWidth < (cfg.phoneBreakpoint || 720);
      root.classList.toggle('oc-m', phone);
      root.classList.toggle('oc-d', !phone);
      if (phone) layoutPhone(); else trayW.style.clipPath = '';
      sizeFrame(); applyFocus(); kick();
    }
    var ro = window.ResizeObserver ? new ResizeObserver(layout) : null;
    if (ro) ro.observe(root);
    window.addEventListener('resize', layout);
    function onMotion() { RM = !!mq.matches; root.classList.toggle('oc-rm', RM); }
    if (mq.addEventListener) mq.addEventListener('change', onMotion); else if (mq.addListener) mq.addListener(onMotion);

    /* ------------------- sound stops when you leave ------------------ */
    // pagehide: navigating away (or into the back/forward cache) releases the audio entirely.
    // Hidden tab: pause. Projector removed from the page (AJAX/page-transition navigation): tear down.
    function onHide() { snd.close(); }
    function onVis() { if (document.hidden) snd.pause(); else if (root.isConnected) snd.resume(); }
    window.addEventListener('pagehide', onHide);
    document.addEventListener('visibilitychange', onVis);
    var mo = window.MutationObserver ? new MutationObserver(function () { if (!root.isConnected) teardown(); }) : null;
    function teardown() {
      if (dead) return;
      dead = true;
      snd.close();
      if (raf) cancelAnimationFrame(raf); raf = 0;
      stopFx();
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', layout);
      window.removeEventListener('pagehide', onHide);
      document.removeEventListener('visibilitychange', onVis);
      if (ro) ro.disconnect();
      if (mo) mo.disconnect();
    }

    /* ------------------------------ init ---------------------------- */
    // Every visit starts out of focus at a random stop (never 12), so the first thing to do is focus.
    var BLURRY = [-3, -2, -1, 1, 2, 3];
    S.focus = BLURRY[Math.floor(Math.random() * BLURRY.length)];
    function syncCues() {
      root.classList.toggle('oc-lampon', S.power === 2);
      root.classList.toggle('oc-needfocus', S.power === 2 && S.focus !== 0);
    }
    syncCues();
    rotTo(true); drawMounts(); drawGrips(); turnDial(true); updateKnobAria(); renderMute();
    sw.setAttribute('aria-valuenow', '0'); sw.setAttribute('aria-valuetext', POWER_TXT[0]);
    positionThumb(); updateCaption(); apply(view()); preload(); layout();
    if (mo) mo.observe(document.documentElement, { childList: true, subtree: true });

    return {
      state: S, step: step, setPower: setPower, setFocus: setFocus, requestTray: requestTray,
      destroy: function () { teardown(); root.remove(); }
    };
  }

  /* ------------------------------ boot ------------------------------- */
  function boot() {
    var cfg = window.OffTheClockConfig || {};
    var mount = document.querySelector(cfg.mount || '#off-the-clock') || document.querySelector('[data-off-the-clock]');
    if (!mount) { console.warn('[off-the-clock] mount element not found'); return; }
    if (cfg.loadFont !== false && !document.querySelector('link[href*="IBM+Plex+Sans"]')) {
      h('link', '', document.head, { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@700&display=swap' });
    }
    loadArtText(cfg).then(function (text) {
      injectStyles();
      var art = buildArt(text, mount) || buildArt(DEFAULT_ART, mount);
      var sheet = document.getElementById('oc-styles');
      if (art.css && sheet) sheet.textContent += '\n' + scopeCss(art.css);
      window.OffTheClock.instance = Projector(mount, cfg, art);
    }).catch(function (e) { console.error('[off-the-clock]', e); });
  }
  window.OffTheClock = { loaded: true, boot: boot };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
