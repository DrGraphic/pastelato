/* Pastelato preloader icon: tub, gelato scoop and cone. Standalone, no dependencies.
   Usage: var pl = PastelatoLoader.mount(el); ... pl.stop();
   Colors: CSS variables --pl-ink (lines) and --pl-paper (fills) on the element. */
(function (root) {
  var T = 1.7, SWAP = 1.15, LOOP = T * 3 + SWAP;
  var SLOT = [[480, 196, 1], [480, 128, 0.86], [480, 78, 0.72]];
  var HOME = [236, 108, 8];
  var BALL = 'M-52 6 A52 52 0 1 1 52 6 q4 14 -8 14 q-10 0 -12 -8 q-4 10 -16 10 q-12 0 -16 -10 q-4 10 -16 10 q-12 0 -16 -10 q-2 8 -12 8 q-12 0 -8 -14 Z';

  var E = {
    lin: function (x) { return x; },
    in2: function (x) { return x * x; },
    in3: function (x) { return x * x * x; },
    out2: function (x) { return 1 - (1 - x) * (1 - x); },
    out3: function (x) { return 1 - Math.pow(1 - x, 3); },
    io: function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; },
    sine: function (x) { return -(Math.cos(Math.PI * x) - 1) / 2; },
    back: function (x) { var c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
  };
  // keys: [time, value, ease-of-the-segment-arriving-here]
  function tr(keys, t) {
    if (t <= keys[0][0]) return keys[0][1];
    for (var i = 1; i < keys.length; i++) {
      if (t <= keys[i][0]) {
        var a = keys[i - 1], b = keys[i], u = (t - a[0]) / (b[0] - a[0]);
        return a[1] + (b[1] - a[1]) * E[b[2] || 'io'](u);
      }
    }
    return keys[keys.length - 1][1];
  }
  // damped spring, zero before its start
  function spr(t, amp, freq, damp) { return t < 0 ? 0 : amp * Math.exp(-damp * t) * Math.cos(2 * Math.PI * freq * t); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // scoop pose at loop time t (also used with a delay for the handle overlap)
  function scoop(t) {
    t = ((t % LOOP) + LOOP) % LOOP;
    if (t >= T * 3) { // idle bob while the cone swaps
      var u = t - T * 3;
      return [HOME[0], HOME[1] + Math.sin(u / SWAP * Math.PI * 2) * -7, HOME[2] + Math.sin(u / SWAP * Math.PI * 2) * 4];
    }
    var i = Math.floor(t / T), c = t - i * T, s = SLOT[i];
    var rx = 418, ry = s[1] - 60;
    var peak = Math.min(104, ry) - 40;
    var x = tr([[0, HOME[0]], [0.16, 246, 'out2'], [0.36, 174, 'in3'], [0.52, 208, 'sine'], [0.66, 232, 'out2'],
      [1.06, rx, 'io'], [1.16, rx + 8, 'sine'], [1.3, rx - 10, 'out2'], [T, HOME[0], 'io']], c);
    var y = tr([[0, HOME[1]], [0.16, 86, 'out2'], [0.36, 206, 'in3'], [0.52, 200, 'sine'], [0.66, 104, 'out3'],
      [0.86, peak, 'out2'], [1.06, ry, 'sine'], [1.16, ry + 6, 'sine'], [1.3, ry - 14, 'out2'], [T, HOME[1], 'io']], c);
    var r = tr([[0, HOME[2]], [0.16, -10, 'out2'], [0.36, 66, 'in2'], [0.52, 36, 'sine'], [0.66, 2, 'out2'],
      [1.02, 26, 'io'], [1.16, 72, 'io'], [1.3, 56, 'out2'], [T, HOME[2], 'io']], c);
    return [x, y, r];
  }

  function state(t) {
    t = ((t % LOOP) + LOOP) % LOOP;
    var S = {}, sw = t >= T * 3, i = sw ? 3 : Math.floor(t / T), c = sw ? 0 : t - i * T, u = sw ? t - T * 3 : 0;
    var p = scoop(t), lag = scoop(t - 0.07);
    S.sx = p[0]; S.sy = p[1]; S.sr = p[2];
    S.handle = clamp((lag[2] - p[2]) * 0.55 + (lag[0] - p[0]) * 0.25, -22, 22);

    // tub: squash on the dive, stretch on the pull-out, both ring out
    var ts = 1;
    for (var k = 0; k <= Math.min(i, 2); k++) {
      var tc = t - k * T;
      ts += -spr(tc - 0.36, 0.11, 2.6, 4.2) + spr(tc - 0.56, 0.085, 2.9, 4.6);
    }
    S.tub = ts;
    // gelato level drops a step per scoop, regrows during the swap
    var lv = [1, 0.87, 0.74, 0.62], level;
    if (sw) level = lv[3] + (1 - lv[3]) * E.back(clamp((u - 0.3) / 0.6, 0, 1));
    else level = lv[i] + (lv[i + 1] - lv[i]) * E.out2(clamp((c - 0.4) / 0.2, 0, 1)) + spr(c - 0.6, 0.05, 3, 5);
    S.level = level;

    // ball carried in the scoop
    var rel = 1.13, fall = 0.17, land = rel + fall;
    S.carry = (!sw && c >= 0.4 && c < rel) ? E.back(clamp((c - 0.4) / 0.2, 0, 1)) : 0;

    // balls on the cone
    S.balls = [];
    for (k = 0; k < 3; k++) {
      var b = { on: false, x: SLOT[k][0], y: SLOT[k][1], sx: SLOT[k][2], sy: SLOT[k][2] };
      var tk = t - k * T; // time inside this ball's own cycle
      if (tk >= rel) {
        b.on = true;
        if (tk < land) { // falling: ease in, stretched along the path
          var f = (tk - rel) / fall, cs = Math.sin(72 * Math.PI / 180), cc = Math.cos(72 * Math.PI / 180);
          var x0 = 418 + 8 + 8 * cs, y0 = SLOT[k][1] - 60 + 6 - 8 * cc;
          b.x = x0 + (SLOT[k][0] - x0) * E.out2(f);
          b.y = y0 + (SLOT[k][1] - y0) * E.in2(f);
          var g = 0.78 + (SLOT[k][2] - 0.78) * f;
          b.sx = g * (1 - 0.1 * f); b.sy = g * (1 + 0.16 * f);
        } else { // landed: squash, overshoot, settle
          var q = spr(tk - land, 0.26, 2.7, 5.2);
          b.sx = SLOT[k][2] * (1 + q * 0.8); b.sy = SLOT[k][2] * (1 - q);
        }
        // secondary action: a ball gets pressed when the next ones land on it
        for (var m = k + 1; m < 3; m++) {
          var q2 = spr(t - m * T - land - 0.03, 0.09, 2.7, 5.5);
          b.sx *= 1 + q2 * 0.7; b.sy *= 1 - q2;
          b.y += spr(t - m * T - land, 5, 2.7, 5.5) * (1 - 0.2 * (m - k));
        }
      }
      S.balls.push(b);
    }

    // cone: gives under each landing, then swaps
    var cy = 0, csx = 1, csy = 1, crot = 0, cscale = 1;
    for (k = 0; k < 3; k++) {
      var tl = t - k * T - land;
      cy += spr(tl, 7, 2.7, 5.5);
      var qq = spr(tl, 0.05, 2.7, 5.5); csy *= 1 - qq; csx *= 1 + qq;
    }
    S.pop = -1;
    if (sw) {
      if (u < 0.52) {
        var sq = tr([[0, 0], [0.2, 1, 'out2'], [0.3, 0, 'in2']], u);        // crouch
        csy = 1 - 0.14 * sq; csx = 1 + 0.1 * sq;
        var up = tr([[0.2, 0], [0.5, 1, 'out3']], u);                         // hop
        cy = -64 * up; csy *= 1 + 0.14 * Math.sin(Math.PI * clamp((u - 0.22) / 0.2, 0, 1));
        cscale = 1 - E.in3(clamp((u - 0.34) / 0.18, 0, 1));
        crot = -22 * E.in2(clamp((u - 0.28) / 0.24, 0, 1));
      } else {
        for (k = 0; k < 3; k++) S.balls[k].on = false;
        var e = u - 0.56;
        cscale = e < 0 ? 0 : 1 - spr(e, 1, 2.1, 6.5);
        cy = e < 0 ? 0 : spr(e, -10, 2.1, 6.5);
        csy = 1 + spr(e - 0.05, 0.1, 2.1, 6); csx = 2 - csy;
      }
      S.pop = clamp((u - 0.46) / 0.28, -1, 2);
    }
    S.cone = { y: cy, sx: csx, sy: csy, rot: crot, scale: cscale };

    // impact ticks at each landing
    S.tick = -1;
    if (!sw && c >= land && c < land + 0.3) { S.tick = (c - land) / 0.3; S.tickAt = SLOT[i]; }
    if (!sw && c < 0.02 && i > 0) S.tick = -1;
    return S;
  }

  function markup() {
    var b = '';
    for (var k = 0; k < 3; k++) b += '<g data-pl="b' + k + '"><path class="pl-w" d="' + BALL + '"/><path class="pl-l" d="M-30 -18 Q-22 -34 -6 -38"/></g>';
    return '<svg class="pl-icon" xmlns="http://www.w3.org/2000/svg" viewBox="-10 -120 660 530" role="img" aria-label="Cargando" overflow="visible">' +
      '<g data-pl="lid"><ellipse class="pl-w" cx="62" cy="318" rx="21" ry="44"/><ellipse class="pl-l" cx="66" cy="318" rx="11" ry="30"/></g>' +
      '<g data-pl="tub">' +
        '<ellipse class="pl-w" cx="190" cy="250" rx="96" ry="22"/>' +
        '<g data-pl="mound"><path class="pl-w" d="M104 250 C104 204 146 192 172 200 C192 186 214 190 226 200 C252 198 276 220 276 250 Z"/></g>' +
        '<path class="pl-w" d="M94 250 A96 22 0 0 0 286 250 L270 338 Q268 356 250 356 L130 356 Q112 356 110 338 Z"/>' +
        '<path class="pl-k" d="M101 292 Q190 314 279 292 L274 322 Q190 344 106 322 Z"/>' +
      '</g>' +
      '<g data-pl="cone">' +
        '<clipPath id="pl-cc"><path d="M424 240 L472 366 Q480 382 488 366 L536 240 Z"/></clipPath>' +
        '<path class="pl-w" d="M424 240 L472 366 Q480 382 488 366 L536 240 Z"/>' +
        '<g clip-path="url(#pl-cc)"><path class="pl-t" d="M400 262 L520 382 M430 232 L550 352 M470 222 L570 322 M560 262 L440 382 M530 232 L410 352 M490 222 L390 322"/></g>' +
        '<rect class="pl-w" x="414" y="222" width="132" height="26" rx="13"/>' + b +
      '</g>' +
      '<g data-pl="scoop">' +
        '<g data-pl="carry"><circle class="pl-w" cx="0" cy="-8" r="40"/><path class="pl-l" d="M-22 -26 Q-14 -38 0 -40"/></g>' +
        '<path class="pl-k" d="M-48 0 A48 48 0 0 0 48 0 Z"/>' +
        '<g data-pl="handle"><path class="pl-k" d="M-44 6 L-76 -4 L-76 8 L-40 22 Z"/><rect class="pl-w" x="-196" y="-22" width="124" height="34" rx="17"/><path class="pl-l" d="M-98 -22 q6 -20 26 -18"/></g>' +
      '</g>' +
      '<g data-pl="tick"><path class="pl-t" d="M-74 -6 l-20 -8 M74 -6 l20 -8 M-66 -34 l-14 -16 M66 -34 l14 -16"/></g>' +
      '<g data-pl="pop"><path class="pl-t" d="M0 -40 v-22 M35 -20 l19 -11 M35 20 l19 11 M0 40 v22 M-35 20 l-19 11 M-35 -20 l-19 -11"/></g>' +
    '</svg>';
  }

  var CSS = '.pl-icon{display:block;width:100%;height:auto;color:var(--pl-ink,#000)}' +
    '.pl-icon .pl-w{fill:var(--pl-paper,#fff);stroke:currentColor;stroke-width:9;stroke-linejoin:round;stroke-linecap:round}' +
    '.pl-icon .pl-k{fill:currentColor;stroke:currentColor;stroke-width:9;stroke-linejoin:round;stroke-linecap:round}' +
    '.pl-icon .pl-l{fill:none;stroke:currentColor;stroke-width:7;stroke-linecap:round;stroke-linejoin:round}' +
    '.pl-icon .pl-t{fill:none;stroke:currentColor;stroke-width:5;stroke-linecap:round}';

  function mount(el, opts) {
    opts = opts || {};
    if (!document.getElementById('pl-css')) {
      var st = document.createElement('style'); st.id = 'pl-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    el.innerHTML = markup();
    var n = {}, list = el.querySelectorAll('[data-pl]');
    for (var i = 0; i < list.length; i++) n[list[i].getAttribute('data-pl')] = list[i];
    function f(v) { return Math.round(v * 100) / 100; }
    function draw(t) {
      var S = state(t), tb = S.tub, wide = 2 - tb;
      n.tub.setAttribute('transform', 'translate(190 356) scale(' + f(wide) + ' ' + f(tb) + ') translate(-190 -356)');
      n.lid.setAttribute('transform', 'rotate(' + f(-14 + (1 - tb) * 60) + ' 62 362)');
      n.mound.setAttribute('transform', 'translate(190 252) scale(1 ' + f(S.level) + ') translate(-190 -252)');
      n.scoop.setAttribute('transform', 'translate(' + f(S.sx) + ' ' + f(S.sy) + ') rotate(' + f(S.sr) + ')');
      n.handle.setAttribute('transform', 'rotate(' + f(S.handle) + ' -44 8)');
      n.carry.setAttribute('transform', 'translate(0 30) scale(' + f(S.carry) + ') translate(0 -30)');
      n.carry.style.display = S.carry > 0.01 ? '' : 'none';
      var c = S.cone;
      n.cone.setAttribute('transform', 'translate(480 ' + f(378 + c.y) + ') rotate(' + f(c.rot) + ') scale(' + f(c.sx * c.scale) + ' ' + f(c.sy * c.scale) + ') translate(-480 -378)');
      n.cone.style.display = c.scale > 0.01 ? '' : 'none';
      for (var k = 0; k < 3; k++) {
        var b = S.balls[k], g = n['b' + k];
        g.style.display = b.on ? '' : 'none';
        // scale about the ball's base so it squashes onto what is under it
        if (b.on) g.setAttribute('transform', 'translate(' + f(b.x) + ' ' + f(b.y + 20 * SLOT[k][2]) + ') scale(' + f(b.sx) + ' ' + f(b.sy) + ') translate(0 -20)');
      }
      if (S.tick >= 0) {
        var a = S.tickAt, e = E.out3(S.tick);
        n.tick.style.display = ''; n.tick.style.opacity = f(1 - E.in2(S.tick));
        n.tick.setAttribute('transform', 'translate(' + a[0] + ' ' + a[1] + ') scale(' + f(a[2] * (0.8 + 0.5 * e)) + ')');
      } else n.tick.style.display = 'none';
      if (S.pop >= 0 && S.pop <= 1) {
        n.pop.style.display = ''; n.pop.style.opacity = f(1 - E.in2(S.pop));
        n.pop.setAttribute('transform', 'translate(480 280) scale(' + f(0.7 + 1.1 * E.out3(S.pop)) + ')');
      } else n.pop.style.display = 'none';
    }
    var raf = 0, t0 = null, speed = opts.speed || 1, alive = true;
    function frame(now) {
      if (!alive) return;
      if (t0 === null) t0 = now;
      draw((now - t0) / 1000 * speed);
      raf = requestAnimationFrame(frame);
    }
    var still = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (opts.at != null) draw(opts.at);            // frozen frame, for stills
    else if (still) draw(0.95);                    // reduced motion: one clear pose
    else raf = requestAnimationFrame(frame);
    return {
      draw: draw, loop: LOOP,
      setSpeed: function (s) { speed = s; },
      stop: function () { alive = false; cancelAnimationFrame(raf); }
    };
  }
  root.PastelatoLoader = { mount: mount, LOOP: LOOP };
})(window);
