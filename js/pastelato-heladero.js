/* Pastelato heladero: ice cream vendor pushing a cart along a track. Standalone, no dependencies.
   Usage: var h = PastelatoHeladero.mount(trackEl, {variant:'clasico', height:120}); ... h.stop();
   trackEl is a full-width block; the vendor walks from its left edge to its right edge and back.
   Colors: CSS variables --hl-ink (lines) and --hl-paper (fills) on the track element. */
(function (root) {
  var VB = [-14, -252, 300, 262];           // viewBox: ground is y = 0
  var CX = 136;                             // flip axis
  var GRIP = [72, -100], KNOB = [108, -106], INCART = [120, -70], SHOW = [114, -172];
  var HIP = [40, -72], L = 37, A = 32;
  var VARIANTS = {
    clasico: { hat: 'cap', top: 'umbrella', mustache: true, belly: 40 },
    toldo: { hat: 'paper', top: 'awning', mustache: false, belly: 40 },
    barquilla: { hat: 'boater', top: 'sign', mustache: true, belly: 50 }
  };

  var E = {
    lin: function (x) { return x; },
    in2: function (x) { return x * x; },
    out2: function (x) { return 1 - (1 - x) * (1 - x); },
    out3: function (x) { return 1 - Math.pow(1 - x, 3); },
    io: function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; },
    sine: function (x) { return -(Math.cos(Math.PI * x) - 1) / 2; },
    back: function (x) { var c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
  };
  function tr(keys, t) {
    if (t <= keys[0][0]) return keys[0][1];
    for (var i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
      var a = keys[i - 1], b = keys[i], u = (t - a[0]) / (b[0] - a[0]);
      return a[1] + (b[1] - a[1]) * E[b[2] || 'io'](u);
    }
    return keys[keys.length - 1][1];
  }
  function spr(t, amp, freq, damp) { return t < 0 ? 0 : amp * Math.exp(-damp * t) * Math.cos(2 * Math.PI * freq * t); }
  function sprs(t, amp, freq, damp) { return t < 0 ? 0 : amp * Math.exp(-damp * t) * Math.sin(2 * Math.PI * freq * t); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function f(v) { return Math.round(v * 100) / 100; }
  // two-bone IK: joint between root and target, bent to side s
  function ik(r, t, l1, l2, s) {
    var dx = t[0] - r[0], dy = t[1] - r[1], d = Math.sqrt(dx * dx + dy * dy) || 0.001, m = l1 + l2 - 0.5;
    if (d > m) { dx *= m / d; dy *= m / d; d = m; }
    var a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    return { j: [r[0] + dx * a / d - dy / d * h * s, r[1] + dy * a / d + dx / d * h * s], e: [r[0] + dx, r[1] + dy] };
  }

  // serving action. s = seconds into it, hold = how long the cone is shown, wave = wave with the other hand
  function serveLen(hold) { return 2.95 + hold; }
  function serve(s, hold, wave) {
    var b0 = 1.6 + hold, b1 = b0 + 0.4, b2 = b1 + 0.15, b3 = b2 + 0.3, b4 = b3 + 0.35;
    var P = {};
    P.hx = tr([[0.2, GRIP[0]], [0.5, KNOB[0], 'io'], [0.8, 116, 'out2'], [1.05, INCART[0], 'io'], [1.2, INCART[0]], [1.6, SHOW[0], 'back'],
      [b0, SHOW[0]], [b1, INCART[0], 'io'], [b2, INCART[0]], [b3, 126, 'out2'], [b4, GRIP[0], 'io']], s);
    P.hy = tr([[0.2, GRIP[1]], [0.5, KNOB[1], 'io'], [0.8, -130, 'out2'], [1.05, INCART[1], 'io'], [1.2, INCART[1] + 6, 'sine'], [1.6, SHOW[1], 'back'],
      [b0, SHOW[1]], [b0 + 0.12, SHOW[1] - 8, 'out2'], [b1, INCART[1], 'io'], [b2, INCART[1] + 4], [b3, -122, 'out2'], [b4, GRIP[1], 'io']], s);
    P.lid = tr([[0.5, 0], [0.82, 104, 'back'], [b2 + 0.12, 104], [b3 + 0.06, 0, 'in2']], s) - sprs(s - b3 - 0.06, 9, 3.2, 7);
    P.cone = tr([[1.18, 0], [1.46, 1, 'back'], [b1 - 0.22, 1], [b1, 0, 'in2']], s);
    P.coneRot = tr([[1.2, 0], [1.6, -10, 'out2'], [b0, -10], [b1, 0, 'io']], s) + spr(s - 1.6, 12, 2.4, 4.5);
    P.lean = tr([[0.2, 0], [0.5, 20, 'io'], [1.2, 22], [1.6, -3, 'out3'], [b0, -3], [b1, 20, 'io'], [b3, 16], [b4 + 0.1, 0, 'io']], s) + spr(s - 1.6, 4, 2.2, 4.5);
    P.dip = tr([[0.2, 0], [0.5, 2, 'io'], [1.2, 3], [1.5, 0, 'out2'], [b0, 0], [b1, 3, 'io'], [b3, 2], [b4, 0, 'io']], s);
    P.stretch = spr(s - 1.52, 0.07, 2.4, 5) - spr(s - 1.2, 0.03, 3, 6);
    P.tilt = tr([[1.2, 0], [1.6, -12, 'out2'], [b0, -12], [b1, 0, 'io']], s);
    P.cartSq = spr(s - b3 - 0.06, 0.06, 3.2, 6);
    P.slam = s - b3 - 0.06;
    P.pop = s - 1.56;
    if (wave) {
      var w0 = 1.75, w1 = b0 - 0.1, k = clamp((s - w0) / 0.3, 0, 1) * clamp((w1 + 0.3 - s) / 0.3, 0, 1);
      P.wave = E.io(k); P.wavePhase = Math.sin((s - w0) * 2 * Math.PI * 2.1);
    } else P.wave = 0;
    return P;
  }

  var ORDER = ['clasico', 'toldo', 'barquilla'];
  var TOPS = {
    umbrella: '<path class="hl-t8" d="M206 -92 V-196"/>' +
      '<path class="hl-w" d="M142 -190 Q146 -236 206 -238 Q266 -236 270 -190 q-10 -9 -21 0 q-11 -9 -21 0 q-11 -9 -22 0 q-11 -9 -21 0 q-11 -9 -21 0 q-11 -9 -22 0 Z"/>' +
      '<path class="hl-k4" d="M185 -196 Q190 -226 206 -238 Q222 -226 227 -196 q-11 -4 -21 0 q-11 -4 -21 0 Z"/>',
    awning: '<path class="hl-t8" d="M110 -92 V-176 M204 -92 V-176"/>' +
      '<path class="hl-w" d="M92 -176 L102 -204 H212 L222 -176 q-11 12 -22 0 q-11 12 -22 0 q-10 12 -21 0 q-11 12 -22 0 q-11 12 -22 0 q-10 12 -21 0 Z"/>' +
      '<path class="hl-k4" d="M114 -176 L120 -204 H140 L136 -176 Z M157 -176 V-204 H177 L179 -176 Z M200 -176 L194 -204 H212 L222 -176 Z"/>',
    sign: '<path class="hl-t8" d="M196 -92 V-128"/>' +
      '<path class="hl-w" d="M178 -150 L196 -112 L214 -150 Z"/><rect class="hl-w" x="172" y="-160" width="48" height="13" rx="6.5"/>' +
      '<path class="hl-w" d="M176 -160 A20 21 0 1 1 216 -160 Z"/><path class="hl-w" d="M183 -186 A13 14 0 1 1 209 -186 Z"/>'
  };
  var HATS = {
    cap: '<path class="hl-k4" d="M-20 -5 A20 20 0 0 1 18 -11 L33 -6 Q36 -1 31 -1 L-20 -1 Z"/>',
    paper: '<path class="hl-w6" d="M-18 -8 L-14 -34 L18 -34 L20 -8 Z"/><path class="hl-t8" d="M-17 -10 H19"/>',
    boater: '<path class="hl-w6" d="M-14 -12 V-27 H15 V-12 Z"/><path class="hl-k4" d="M-14 -19 H15 V-12 H-14 Z"/><path class="hl-t8" d="M-28 -11 H29"/>'
  };
  function markup() {
    var top = '', hat = '', k;
    for (k in TOPS) top += '<g data-hl="top_' + k + '">' + TOPS[k] + '</g>';
    for (k in HATS) hat += '<g data-hl="hat_' + k + '">' + HATS[k] + '</g>';
    var face = '<circle class="hl-dot" cx="8" cy="1" r="3"/>' +
      '<path data-hl="stache" class="hl-k4" d="M7 9 q8 -6 15 1 q-8 4 -15 -1 Z"/><path data-hl="smile" class="hl-t" d="M6 10 q6 4 11 -1"/>';
    function limb(n) { return '<path data-hl="' + n + 'b" class="hl-lb"/><path data-hl="' + n + 'w" class="hl-lw"/>'; }
    return '<svg class="hl-svg" xmlns="http://www.w3.org/2000/svg" viewBox="' + VB.join(' ') + '" overflow="visible" aria-hidden="true">' +
      '<g data-hl="rig">' +
        '<g data-hl="cartback"><path class="hl-t8" d="M100 -78 L' + GRIP[0] + ' ' + GRIP[1] + '"/><circle class="hl-dot" cx="' + GRIP[0] + '" cy="' + GRIP[1] + '" r="6"/></g>' +
        '<g data-hl="man">' +
          limb('af') + limb('lf') + '<ellipse data-hl="sf" class="hl-k4" rx="12" ry="6.5"/>' +
          '<path data-hl="tb" class="hl-tb"/><path data-hl="tw" class="hl-tw"/>' +
          '<g data-hl="head"><circle class="hl-w" r="20"/><g transform="scale(1.12)">' + face + hat + '</g></g>' +
          limb('ln') + '<ellipse data-hl="sn" class="hl-k4" rx="12" ry="6.5"/>' +
          limb('an') +
          '<g data-hl="cone"><path class="hl-w6" d="M-11 -4 L0 30 L11 -4 Z"/><rect class="hl-w6" x="-14" y="-9" width="28" height="8" rx="4"/><path class="hl-w6" d="M-15 -9 A15 16 0 1 1 15 -9 q-4 6 -8 0 q-3.500 6 -7 0 q-3.500 6 -7 0 q-4 6 -8 0 Z"/></g>' +
         
        '</g>' +
        '<g data-hl="cart">' +
          '<g data-hl="top">' + top + '<g data-hl="bell"><path class="hl-t" d="M0 0 V8"/><path class="hl-k4" d="M-8 22 Q-8 8 0 8 Q8 8 8 22 Z"/><circle class="hl-dot" cx="0" cy="26" r="3"/></g></g>' +
          '<rect class="hl-w" x="96" y="-92" width="120" height="58" rx="10"/>' +
          '<path class="hl-k4" d="M97 -72 H215 V-56 H97 Z"/>' +
          '<path class="hl-t8" d="M104 -92 H146"/>' +
          '<g data-hl="lid" transform="translate(146 -92)"><rect class="hl-w6" x="-46" y="-10" width="46" height="10" rx="4"/><circle class="hl-dot" cx="-38" cy="-14" r="4.5"/></g>' +
          '<g data-hl="w1" transform="translate(178 -24)"><circle class="hl-w" r="24"/><path class="hl-t" d="M0 -24 V24 M-20.8 -12 L20.8 12 M-20.8 12 L20.8 -12"/><circle class="hl-dot" r="5"/></g>' +
          '<g data-hl="w2" transform="translate(116 -13)"><circle class="hl-w" r="13"/><path class="hl-t" d="M0 -13 V13 M-13 0 H13"/><circle class="hl-dot" r="3"/></g>' +
        '</g>' +
        '<g data-hl="fx"><path class="hl-t" d="M-20 -8 l-13 -9 M20 -8 l13 -9 M0 -22 v-15"/></g>' +
      '</g>' +
      '<g data-hl="puff"><path class="hl-t8" d="M0 -60 v-34 M52 -30 l30 -17 M52 30 l30 17 M0 60 v34 M-52 30 l-30 17 M-52 -30 l-30 -17"/><path class="hl-t" d="M30 -52 l12 -21 M60 0 h24 M30 52 l12 21 M-30 52 l-12 21 M-60 0 h-24 M-30 -52 l-12 -21"/></g>' +
      '<g>' +
      '</g></svg>';
  }

  var CSS = '.hl-svg{display:block;position:absolute;left:0;bottom:0;height:100%;width:auto;color:var(--hl-ink,#000);will-change:transform;pointer-events:none}' +
    '.hl-svg .hl-w{fill:var(--hl-paper,#fff);stroke:currentColor;stroke-width:8;stroke-linejoin:round;stroke-linecap:round}' +
    '.hl-svg .hl-w6{fill:var(--hl-paper,#fff);stroke:currentColor;stroke-width:6;stroke-linejoin:round;stroke-linecap:round}' +
    '.hl-svg .hl-k4{fill:currentColor;stroke:currentColor;stroke-width:4;stroke-linejoin:round;stroke-linecap:round}' +
    '.hl-svg .hl-dot{fill:currentColor}' +
    '.hl-svg .hl-t{fill:none;stroke:currentColor;stroke-width:5;stroke-linecap:round;stroke-linejoin:round}' +
    '.hl-svg .hl-t8{fill:none;stroke:currentColor;stroke-width:8;stroke-linecap:round;stroke-linejoin:round}' +
    '.hl-svg .hl-lb{fill:none;stroke:currentColor;stroke-width:22;stroke-linecap:round;stroke-linejoin:round}' +
    '.hl-svg .hl-lw{fill:none;stroke:var(--hl-paper,#fff);stroke-width:8;stroke-linecap:round;stroke-linejoin:round}' +
    '.hl-svg .hl-tb{fill:none;stroke:currentColor;stroke-linecap:round}.hl-svg .hl-tw{fill:none;stroke:var(--hl-paper,#fff);stroke-linecap:round}';

  function mount(track, opts) {
    opts = opts || {};
    var fixed = VARIANTS[opts.variant] ? ORDER.indexOf(opts.variant) : -1, v = null, vi = -1;
    if (!document.getElementById('hl-css')) {
      var st = document.createElement('style'); st.id = 'hl-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    var H = opts.height || 120;
    track.style.position = track.style.position || 'relative';
    track.style.height = H + 'px';
    track.innerHTML = markup();
    var svg = track.firstChild, n = {}, list = svg.querySelectorAll('[data-hl]');
    for (var i = 0; i < list.length; i++) n[list[i].getAttribute('data-hl')] = list[i];
    var bellAt, topPivot;
    function setVariant(i) {
      if (i === vi) return;
      vi = i; v = VARIANTS[ORDER[i]];
      var k;
      for (k in TOPS) n['top_' + k].style.display = k === v.top ? '' : 'none';
      for (k in HATS) n['hat_' + k].style.display = k === v.hat ? '' : 'none';
      n.stache.style.display = v.mustache ? '' : 'none'; n.smile.style.display = v.mustache ? 'none' : '';
      n.tb.setAttribute('stroke-width', v.belly + 16); n.tw.setAttribute('stroke-width', v.belly);
      bellAt = v.top === 'umbrella' ? [150, -186] : v.top === 'awning' ? [157, -170] : [196, -104];
      topPivot = v.top === 'sign' ? [196, -92] : [206, -92];
      n.bell.style.display = v.top === 'sign' ? 'none' : '';
    }
    setVariant(fixed < 0 ? 0 : fixed);

    var K = H / VB[3], W = VB[2] * K, SPEED = (opts.pace || 118) / K * K; // px per second
    var HOLD1 = 0.75, HOLD2 = 1.7, RAMP = 0.55, TURN = 1.0;
    var D, TW, S1 = serveLen(HOLD1), S2 = serveLen(HOLD2), LEG, CYC, LOOP;
    function measure() {
      D = Math.max(0, track.clientWidth - W);
      TW = D / 2 / SPEED + RAMP;                 // one half of the way
      LEG = 2 * TW + S1 + S2 + TURN;
      CYC = LEG * 2;
      LOOP = LEG * 6;                            // three characters, two directions
    }
    measure();
    // distance walked after u seconds of a half-way walk (ease in, cruise, ease out) and its speed share
    function walk(u) {
      var h = D / 2, vm = h / (TW - RAMP) || 0, r = Math.min(RAMP, TW / 2);
      if (u < r) return [vm * u * u / (2 * r), u / r];
      if (u < TW - r) return [vm * (u - r / 2), 1];
      var q = TW - u; return [h - vm * q * q / (2 * r), q / r];
    }

    function draw(t) {
      t = ((t % LOOP) + LOOP) % LOOP;
      var legI = Math.floor(t / LEG), u = t - legI * LEG, dir = legI % 2 ? -1 : 1;
      var x, w, prog, wk = 0, P = null, turn = -1, since = 99, sinceStart = 99;
      var T1 = TW, T2 = T1 + S1, T3 = T2 + TW, T4 = T3 + S2;
      if (u < T1) { w = walk(u); prog = w[0]; wk = w[1]; sinceStart = u; }                          // first half
      else if (u < T2) { prog = D / 2; P = serve(u - T1, HOLD1, false); since = u - T1; }           // cone, half way
      else if (u < T3) { w = walk(u - T2); prog = D / 2 + w[0]; wk = w[1]; sinceStart = u - T2; }   // second half
      else if (u < T4) { prog = D; P = serve(u - T3, HOLD2, true); since = u - T3; }                // cone and wave, at the end
      else { prog = D; turn = (u - T4) / TURN; since = u - T3; }                                    // jump, swap, turn
      x = dir > 0 ? prog : D - prog;
      var dist = legI * D + prog;
      var du = dist / K, ph = du / (4 * 26);                       // units walked, walk-cycle phase
      var flip = dir, hop = 0, sq = 1;
      var puff = -1;
      if (turn >= 0) {
        // jump: crouch (anticipation), leap with stretch, swap character at the top, land with squash
        var c = tr([[0, 0], [0.2, 1, 'out2'], [0.27, 0, 'in2']], turn);
        var air = clamp((turn - 0.25) / 0.5, 0, 1);
        var fl = E.io(clamp((air - 0.2) / 0.6, 0, 1));
        flip = dir * Math.cos(Math.PI * fl);
        hop = -58 * 4 * air * (1 - air);
        sq = 1 - 0.16 * c + 0.12 * Math.sin(Math.PI * clamp(air / 0.45, 0, 1)) * (air < 0.45 ? 1 : 0) - spr((turn - 0.75) * TURN, 0.13, 3, 6.5);
        if (Math.abs(flip) < 0.05) flip = flip < 0 ? -0.05 : 0.05;
        if (fl > 0.5) legI++;
        puff = (air - 0.42) / 0.5;
      }
      if (fixed < 0) setVariant(legI % 3);
      if (puff >= 0 && puff <= 1) {
        n.puff.style.display = ''; n.puff.style.opacity = f(1 - puff * puff);
        n.puff.setAttribute('transform', 'translate(' + CX + ' -150) scale(' + f(0.5 + 0.8 * E.out3(puff)) + ') rotate(' + f(puff * 30) + ')');
      } else n.puff.style.display = 'none';
      svg.style.transform = 'translate3d(' + f(x) + 'px,0,0)';
      n.rig.setAttribute('transform', 'translate(' + CX + ' ' + f(hop) + ') scale(' + f(flip * (2 - sq)) + ' ' + f(sq) + ') translate(' + -CX + ' 0)');

      // body
      var lean = 8 * wk + spr(since, 8, 1.7, 4.5) * (since < 3 ? 1 : 0) - spr(sinceStart - 0.05, 7, 1.5, 5) + (P ? P.lean : 0);
      var a = lean * Math.PI / 180, up = [Math.sin(a), -Math.cos(a)];
      var bob = wk * 2.6 * Math.cos(4 * Math.PI * ph);
      var hip = [HIP[0] + (P ? P.dip * 0.7 : 0), HIP[1] + bob + (P ? P.dip : 0)];
      var str = 1 + (P ? P.stretch : 0);
      n.man.setAttribute('transform', 'translate(40 0) scale(' + f(2 - str) + ' ' + f(str) + ') translate(-40 0)');
      function leg(p, nb, nw, ns) {
        p = p - Math.floor(p);
        var S = 26 * wk, fx, fy = 0, rot = 0;
        if (p < 0.5) fx = S - 4 * S * p;
        else { var q = (p - 0.5) * 2; fx = -S + 2 * S * E.sine(q); fy = -15 * wk * Math.sin(Math.PI * q); rot = wk * (q < 0.5 ? 24 * q * 2 : -18 * (q - 0.5) * 2 + 24 * (1 - (q - 0.5) * 2)); }
        var foot = [HIP[0] + fx + (nb === 'lf' ? -8 : 7) * (1 - wk), fy - 5];
        var k = ik(hip, foot, L, L, -1), d = 'M' + f(hip[0]) + ' ' + f(hip[1]) + ' L' + f(k.j[0]) + ' ' + f(k.j[1]) + ' L' + f(k.e[0]) + ' ' + f(k.e[1]);
        n[nb + 'b'].setAttribute('d', d); n[nb + 'w'].setAttribute('d', d);
        n[ns].setAttribute('transform', 'translate(' + f(k.e[0] + 5) + ' ' + f(k.e[1] + 0.5) + ') rotate(' + f(rot) + ')');
      }
      leg(ph, 'ln', 'ln', 'sn'); leg(ph + 0.5, 'lf', 'lf', 'sf');
      var t1 = [hip[0] + up[0] * 8, hip[1] + up[1] * 8], t2 = [hip[0] + up[0] * 50, hip[1] + up[1] * 50];
      var td = 'M' + f(t1[0]) + ' ' + f(t1[1]) + ' L' + f(t2[0]) + ' ' + f(t2[1]);
      n.tb.setAttribute('d', td); n.tw.setAttribute('d', td);
      var hc = [hip[0] + up[0] * 90, hip[1] + up[1] * 90];
      n.head.setAttribute('transform', 'translate(' + f(hc[0]) + ' ' + f(hc[1]) + ') rotate(' + f(lean * 0.5 + (P ? P.tilt : 0) + wk * 2 * Math.sin(4 * Math.PI * ph)) + ')');

      // cart: follows through when he stops, lags when he starts
      var co = spr(since, 7, 1.9, 4.2) * (since < 3 ? 1 : 0) - spr(sinceStart, 5, 1.8, 5);
      var csq = 1 - (P ? P.cartSq : 0);
      n.cart.setAttribute('transform', 'translate(' + f(155 + co) + ' 0) scale(' + f(2 - csq) + ' ' + f(csq) + ') translate(-155 0)');
      n.cartback.setAttribute('transform', 'translate(' + f(co) + ' 0)');
      n.w1.setAttribute('transform', 'translate(178 -24) rotate(' + f((du + co) / 24 * 57.3) + ')');
      n.w2.setAttribute('transform', 'translate(116 -13) rotate(' + f((du + co) / 13 * 57.3) + ')');
      var sway = spr(since - 0.05, 8, 1.5, 3.2) * (since < 4 ? 1 : 0) - spr(sinceStart - 0.05, 7, 1.5, 3.4) + wk * 1.4 * Math.sin(4 * Math.PI * ph) + (P ? sprs(P.slam, 4, 3, 5) : 0);
      n.top.setAttribute('transform', 'rotate(' + f(sway) + ' ' + topPivot[0] + ' ' + topPivot[1] + ')');
      var bell = wk * 16 * Math.sin(4 * Math.PI * ph + 1) - sway * 2.2 + (P ? sprs(P.slam, 26, 3.4, 3) : 0);
      n.bell.setAttribute('transform', 'translate(' + bellAt[0] + ' ' + bellAt[1] + ') rotate(' + f(bell) + ')');
      n.lid.setAttribute('transform', 'translate(146 -92) rotate(' + f(P ? P.lid : 0) + ')');

      // arms
      var sh = [hip[0] + up[0] * 50 + 2, hip[1] + up[1] * 50];
      var grip = [GRIP[0] + co, GRIP[1]];
      var hn = P ? [P.hx, P.hy] : grip, hf = grip;
      if (P && P.wave > 0) {
        var wt = [sh[0] - 30 + 15 * P.wavePhase, sh[1] - 50 + 5 * Math.abs(P.wavePhase)];
        hf = [grip[0] + (wt[0] - grip[0]) * P.wave, grip[1] + (wt[1] - grip[1]) * P.wave];
      }
      function arm(target, nm, s) {
        var k = ik(sh, target, A, A, s), d = 'M' + f(sh[0]) + ' ' + f(sh[1]) + ' L' + f(k.j[0]) + ' ' + f(k.j[1]) + ' L' + f(k.e[0]) + ' ' + f(k.e[1]);
        n[nm + 'b'].setAttribute('d', d); n[nm + 'w'].setAttribute('d', d); return k.e;
      }
      arm(hf, 'af', P && P.wave > 0.5 ? -1 : 1);
      var he = arm(hn, 'an', 1);
      if (P && P.cone > 0.02) {
        n.cone.style.display = '';
        n.cone.setAttribute('transform', 'translate(' + f(he[0]) + ' ' + f(he[1] - 12) + ') rotate(' + f(P.coneRot) + ' 0 12) translate(0 12) scale(' + f(P.cone) + ') translate(0 -12)');
      } else n.cone.style.display = 'none';
      if (P && P.pop >= 0 && P.pop < 0.35) {
        var pp = P.pop / 0.35;
        n.fx.style.display = ''; n.fx.style.opacity = f(1 - pp * pp);
        n.fx.setAttribute('transform', 'translate(' + f(he[0]) + ' ' + f(he[1] - 46) + ') scale(' + f(0.8 + 0.6 * E.out3(pp)) + ')');
      } else n.fx.style.display = 'none';
    }

    var raf = 0, t0 = null, clock = 0, last = null, speed = opts.speed || 1, alive = true, visible = true;
    function frame(now) {
      if (!alive) return;
      if (last !== null && visible) clock += Math.min(0.1, (now - last) / 1000) * speed;
      last = now;
      if (visible) draw(clock);
      raf = requestAnimationFrame(frame);
    }
    function onResize() { measure(); }
    root.addEventListener('resize', onResize);
    var io = null;
    if (root.IntersectionObserver) { io = new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }); io.observe(track); }
    var still = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (opts.at != null) draw(opts.at);
    else if (still) draw(TW + 1.9);              // reduced motion: one still pose, showing the cone
    else raf = requestAnimationFrame(frame);
    return {
      draw: draw, times: function () { return { walk: TW, serve1: S1, serve2: S2, turn: TURN, loop: LOOP, cycle: CYC, leg: LEG }; },
      setSpeed: function (s) { speed = s; },
      stop: function () { alive = false; cancelAnimationFrame(raf); root.removeEventListener('resize', onResize); if (io) io.disconnect(); }
    };
  }
  root.PastelatoHeladero = { mount: mount, VARIANTS: VARIANTS };
})(window);
