// YouJavu Studio home page: a short character animation before each game link opens.
// Calm motion setting, middle-click and Ctrl/Cmd-click go straight to the link.
(function () {
  'use strict';
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function box(el, stage) {
    var r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
    return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2, w: r.width, h: r.height, W: s.width, H: s.height };
  }
  function later(ms, fn) { return setTimeout(fn, ms); }
  function freeze(el) { el.style.animation = 'none'; }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }

  function open(href) {
    var external = /^https?:/.test(href);
    var desktop = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (external && desktop) {
      var w = window.open(href, '_blank');
      if (w) { try { w.opener = null; } catch (e) {} return true; }
    }
    window.location.href = href;
    return false;
  }

  // Put a stage back to its starting picture (after a new tab opened, or after Back).
  function reset(stage) {
    var hasCss = typeof CSSAnimation !== 'undefined';
    each(stage.querySelectorAll('*'), function (el) {
      if (el.getAnimations) el.getAnimations().forEach(function (a) { if (!hasCss || !(a instanceof CSSAnimation)) a.cancel(); });
      el.style.animation = '';
    });
    each(stage.querySelectorAll('.burst i, .shards img, .wt-sparks img, i.dot'), function (n) { n.remove(); });
    each(stage.querySelectorAll('.wt-dog img'), function (n) { n.style.opacity = ''; });
    var mood = stage.querySelector('.mood'); if (mood) mood.src = '/img/home/ms_dash_free.webp';
    var jar = stage.querySelector('.j-top'); if (jar) jar.src = '/img/home/ms_jar_red_1_intact.webp';
    if (stage._stop) stage._stop();
    stage.classList.remove('go', 'talk');
  }

  function sparkle(stage, x, y, count, spread) {
    var layer = stage.querySelector('.burst') || stage;
    var colours = ['#ffd34d', '#ff6fb5', '#7ce0ff', '#9dff8a', '#ffffff'];
    for (var i = 0; i < count; i++) {
      var dot = document.createElement('i');
      dot.className = 'dot';
      dot.style.cssText = 'position:absolute;left:' + x + 'px;top:' + y + 'px;width:9px;height:9px;margin:-4px;border-radius:50%;z-index:14;background:' + colours[i % colours.length];
      layer.appendChild(dot);
      var a = (i / count) * Math.PI * 2, d = spread * (0.7 + (i % 3) * 0.15);
      dot.animate([
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transform: 'translate(' + Math.cos(a) * d + 'px,' + Math.sin(a) * d + 'px) scale(.3)', opacity: 0 }
      ], { duration: 650, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
    }
  }

  // ---- Ball Sort Moods: a Mood jumps out of its tube and says hello ----
  function playBallSort(stage) {
    var j = stage.querySelector('.jumper'); freeze(j);
    var b = box(j, stage);
    var tx = b.W * 0.5 - b.x, ty = b.H * 0.6 - b.y;
    j.animate([
      { transform: 'translate(0,0) scale(1,1)' },
      { transform: 'translate(0,' + b.h * 0.08 + 'px) scale(1.18,.78)', offset: 0.14 },
      { transform: 'translate(' + tx * 0.35 + 'px,' + (-b.H * 0.12 - b.y * 0.4) + 'px) rotate(-200deg) scale(1.15)', offset: 0.5 },
      { transform: 'translate(' + tx + 'px,' + ty + 'px) rotate(-360deg) scale(2.3,1.7)', offset: 0.84 },
      { transform: 'translate(' + tx + 'px,' + (ty - b.h * 0.15) + 'px) rotate(-360deg) scale(2)' }
    ], { duration: 950, easing: 'cubic-bezier(.35,.6,.4,1)', fill: 'forwards' });
    var others = stage.querySelectorAll('.tube img:not(.jumper)');
    each(others, function (o, i) {
      freeze(o);
      o.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(' + (-b.h * 0.35) + 'px)' }, { transform: 'translateY(0)' }],
        { duration: 380, delay: 780 + (i % 4) * 70, easing: 'ease-out' });
    });
    later(800, function () { stage.classList.add('talk'); sparkle(stage, b.W * 0.5, b.H * 0.6, 16, b.W * 0.32); });
    return 1550;
  }

  // ---- Tile Café Trip: three tiles match, a dish pops, the chef says welcome ----
  function playTile(stage) {
    var tiles = [stage.querySelector('.t1'), stage.querySelector('.t2'), stage.querySelector('.t3')];
    var slots = [stage.querySelector('.s1'), stage.querySelector('.s2'), stage.querySelector('.s3')];
    var mid = box(slots[1], stage);
    tiles.forEach(function (t, i) {
      freeze(t);
      var a = box(t, stage), s = box(slots[i], stage);
      var dx = s.x - a.x, dy = s.y - a.y, mx = mid.x - a.x, my = mid.y - a.y;
      t.animate([
        { transform: 'translate(0,0) scale(1)' },
        { transform: 'translate(' + dx + 'px,' + (dy - a.h * 0.6) + 'px) scale(.95)', offset: 0.6 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.7)' }
      ], { duration: 420, delay: i * 170, easing: 'ease-out', fill: 'forwards' })
        .finished.then(function () {
          return t.animate([
            { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.7)', opacity: 1 },
            { transform: 'translate(' + mx + 'px,' + my + 'px) scale(.3)', opacity: 0 }
          ], { duration: 230, delay: (2 - i) * 170 + 120, easing: 'ease-in', fill: 'forwards' }).finished;
        }).catch(function () {});
    });
    var dish = stage.querySelector('.dish');
    later(1050, function () {
      sparkle(stage, mid.x, mid.y, 14, mid.W * 0.22);
      dish.animate([
        { opacity: 0, transform: 'translateY(' + (mid.y - mid.H * 0.4) + 'px) scale(.2)' },
        { opacity: 1, transform: 'translateY(0) scale(1.25)', offset: 0.6 },
        { opacity: 1, transform: 'translateY(0) scale(1)' }
      ], { duration: 520, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'forwards' });
    });
    later(1150, function () {
      stage.querySelector('.chef-peek').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
      stage.querySelector('.chef-cheer').animate([
        { transform: 'translateY(110%)' }, { transform: 'translateY(-6%)', offset: 0.7 }, { transform: 'translateY(0)' }
      ], { duration: 420, easing: 'ease-out', fill: 'forwards' });
    });
    later(1450, function () { stage.classList.add('talk'); });
    return 2250;
  }

  // ---- Moods Smash: the launcher fires a Mood and the jar shatters ----
  function playSmash(stage) {
    var mood = stage.querySelector('.mood'), jar = stage.querySelector('.j-top');
    var plunger = stage.querySelector('.plunger');
    freeze(mood);
    var m = box(mood, stage), j = box(jar, stage);
    var dx = j.x - m.x, dy = j.y - m.y;
    plunger.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(7%)', offset: 0.7 }, { transform: 'translateY(0)' }],
      { duration: 300, easing: 'ease-in-out' });
    later(230, function () {
      mood.src = '/img/home/ms_dash_flying.webp';
      mood.animate([{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(30deg)' }],
        { duration: 260, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' });
    });
    later(500, function () {
      jar.src = '/img/home/ms_jar_red_1_cracked.webp';
      jar.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-4%)' }, { transform: 'translateX(4%)' }, { transform: 'translateX(0)' }], { duration: 120 });
      mood.src = '/img/home/ms_dash_free.webp';
      mood.animate([
        { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(30deg) scale(1)' },
        { transform: 'translate(' + dx + 'px,' + (dy + m.H * 0.06) + 'px) rotate(380deg) scale(1.5)', offset: 0.5 },
        { transform: 'translate(' + dx + 'px,' + (dy + m.H * 0.03) + 'px) rotate(360deg) scale(1.4)' }
      ], { duration: 700, easing: 'ease-out', fill: 'forwards' });
    });
    later(640, function () {
      jar.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.2)' }], { duration: 120, fill: 'forwards' });
      var layer = stage.querySelector('.shards');
      var pics = ['ms_fx_glass_shard_1', 'ms_fx_glass_shard_2', 'ms_fx_glass_shard_3', 'ms_confetti_1', 'ms_confetti_2'];
      for (var i = 0; i < 14; i++) {
        var p = document.createElement('img');
        p.src = '/img/home/' + pics[i % pics.length] + '.webp'; p.alt = '';
        p.style.left = (j.x - j.W * 0.03) + 'px'; p.style.top = (j.y - j.W * 0.03) + 'px';
        layer.appendChild(p);
        var a = (i / 14) * Math.PI * 2, d = j.W * (0.18 + (i % 4) * 0.05);
        var ex = Math.cos(a) * d, ey = Math.sin(a) * d * 0.7;
        p.animate([
          { transform: 'translate(0,0) rotate(0)', opacity: 1 },
          { transform: 'translate(' + ex + 'px,' + (ey - j.H * 0.08) + 'px) rotate(' + (200 + i * 40) + 'deg)', opacity: 1, offset: 0.45 },
          { transform: 'translate(' + ex * 1.3 + 'px,' + (ey + j.H * 0.45) + 'px) rotate(' + (420 + i * 50) + 'deg)', opacity: 0 }
        ], { duration: 900, easing: 'cubic-bezier(.2,.6,.5,1)', fill: 'forwards' });
      }
      stage.querySelector('.smash-word').animate([
        { opacity: 0, transform: 'scale(.3) rotate(-8deg)' }, { opacity: 1, transform: 'scale(1.2) rotate(-4deg)', offset: 0.5 }, { opacity: 1, transform: 'scale(1) rotate(-4deg)' }
      ], { duration: 380, easing: 'cubic-bezier(.3,1.5,.5,1)', fill: 'forwards' });
      each(stage.querySelectorAll('.j-left,.j-right'), function (s, i) {
        s.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(' + (i ? 7 : -7) + 'deg)' }, { transform: 'rotate(' + (i ? -4 : 4) + 'deg)' }, { transform: 'rotate(0)' }],
          { duration: 500, easing: 'ease-out' });
      });
    });
    return 1750;
  }

  // ---- Sand Gates: sand pours into one tube, the golden gate flips, the second tube fills, the sand boat wakes up and sails ----
  var SAND = { orange: ['#FFC56B', '#D44815'], cream: ['#FFF3D3', '#E8CA88'], blue: ['#A9E5F3', '#287DB9'], pink: ['#F6AEC2', '#C84786'] };
  function playSand(stage) {
    var cv = stage.querySelector('.sg-grains'), gate = stage.querySelector('.sg-gate');
    var fills = stage.querySelectorAll('.sg-fill i'), boats = stage.querySelectorAll('.boat');
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = stage.clientWidth, k = W / 1600;
    cv.width = Math.round(W * dpr); cv.height = Math.round(W * 0.75 * dpr);
    var ctx = cv.getContext('2d');
    var grains = [], t0 = performance.now(), last = t0, raf = 0, stopped = false;
    // tube 1 (x 433-584) and tube 2 (x 743-894); fill bottom y 1028, line y 850 (Astra's stage pixels)
    var tubes = [{ x0: 433, x1: 584, from: 0.18, to: 0.322, el: fills[0], c: [SAND.orange, SAND.cream] },
                 { x0: 743, x1: 894, from: 0, to: 0.322, el: fills[1], c: [SAND.blue, SAND.pink] }];
    var pipes = [{ x: 569, y: 346, aim: 508 }, { x: 697, y: 346, aim: 818 }];
    function surface(t) { return 1028 - 553 * t.cur; }
    tubes.forEach(function (t) { t.cur = t.from; });
    function frame(now) {
      if (stopped) return;
      var dt = Math.min(0.25, (now - last) / 1000), el = now - t0; last = now;
      var steps = Math.ceil(dt / 0.02); dt /= steps;
      var which = el < 1050 ? 0 : 1, pouring = el > 80 && el < 2050;
      if (pouring) {
        var n = Math.round(dt * steps * 160);
        for (var i = 0; i < n; i++) {
          var p = pipes[which], tb = tubes[which], c = tb.c[Math.random() < 0.7 ? 0 : 1];
          grains.push({ x: p.x + (Math.random() - 0.5) * 18, y: p.y, vx: (p.aim - p.x) / 0.62 + (Math.random() - 0.5) * 50, vy: 40 + Math.random() * 60,
            c: c[Math.random() < 0.65 ? 0 : 1], t: which, r: 4 + Math.random() * 2.5 });
        }
      }
      ctx.setTransform(k * dpr, 0, 0, k * dpr, 0, 0);
      ctx.clearRect(0, 0, 1600, 1200);
      for (var g = grains.length - 1; g >= 0; g--) {
        var q = grains[g], tb2 = tubes[q.t], gone = false;
        for (var k2 = 0; k2 < steps; k2++) {
          q.vy += 2300 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
          if (q.y > 440) { q.vx *= 0.9; q.x = Math.max(tb2.x0 + 6, Math.min(tb2.x1 - 6, q.x)); }
          if (q.y >= surface(tb2)) { gone = true; break; }
        }
        if (gone) { grains.splice(g, 1); continue; }
        ctx.fillStyle = q.c; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 6.283); ctx.fill();
      }
      tubes.forEach(function (t, i) {
        var a = i === 0 ? 300 : 1300, b = i === 0 ? 1050 : 2100;
        var u = Math.max(0, Math.min(1, (el - a) / (b - a)));
        t.cur = t.from + (t.to - t.from) * u;
        t.el.style.height = (t.cur * 100).toFixed(2) + '%';
      });
      if (el < 2600 || grains.length) raf = requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, 1600, 1200);
    }
    freeze(gate);
    raf = requestAnimationFrame(frame);
    later(1000, function () {
      gate.animate([{ transform: 'rotate(55deg)' }, { transform: 'rotate(-62deg)', offset: 0.75 }, { transform: 'rotate(-55deg)' }],
        { duration: 260, easing: 'ease-out', fill: 'forwards' });
    });
    var b0 = boats[0], b1 = boats[1], b2 = boats[2];
    later(2150, function () {
      b0.animate([{ opacity: 1, clipPath: 'inset(100% 0 0 0)' }, { opacity: 1, clipPath: 'inset(0 0 0 0)' }], { duration: 480, easing: 'ease-out', fill: 'forwards' });
      var f = box(stage.querySelector('.sg-frame'), stage);
      later(380, function () { sparkle(stage, f.x, f.y, 14, f.w * 0.55); });
    });
    later(2750, function () {
      b0.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
      b1.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'scale(1.04)', offset: 0.6 }, { opacity: 1, transform: 'scale(1)' }], { duration: 260, fill: 'forwards' });
      stage.classList.add('talk');
    });
    later(3050, function () {
      b1.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' });
      b2.animate([
        { opacity: 1, transform: 'translateX(0) rotate(0)' },
        { opacity: 1, transform: 'translateX(2%) rotate(-4deg)', offset: 0.3 },
        { opacity: 1, transform: 'translateX(4%) rotate(3deg)', offset: 0.65 },
        { opacity: 1, transform: 'translateX(6%) rotate(-2deg)' }
      ], { duration: 900, easing: 'ease-in-out', fill: 'forwards' });
    });
    stage._stop = function () {
      stopped = true; cancelAnimationFrame(raf); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      tubes.forEach(function (t) { t.el.style.height = ''; });
      stage._stop = null;
    };
    return 3900;
  }

  // ---- The Workshop Train: Sparky's laser cuts a dog out of the metal plate, the dog wakes up and chases the ball ----
  var DOG = [250,183,279,189,302,211,335,294,535,291,572,309,592,340,635,327,655,305,662,273,652,224,672,217,696,232,710,289,693,331,644,369,634,391,599,394,567,451,527,467,609,468,629,481,635,556,653,597,645,618,579,615,582,524,565,505,522,514,525,567,540,596,527,620,465,613,471,519,458,505,412,515,420,608,411,619,355,620,344,611,361,540,360,515,345,505,298,514,296,617,228,614,249,480,268,468,352,467,320,457,292,428,251,423,227,381,99,373,78,347,66,301,77,283,123,271,135,227,158,202];
  // Astra's arm: [position x, y, rotation, scale] while cutting and when parked (stage pixels)
  var ARM = {
    'a-shoulder': [[215, 850, 0, 0.6], [215, 850, 0, 0.5]],
    'a-upper': [[215, 850, -96.43, 0.6], [215, 850, -110.638, 0.5]],
    'a-forearm': [[175.464, 502.127, -14.6616, 0.6], [111.906, 577.061, -17.7533, 0.5]],
    'a-head': [[697.3, 365.6, 0, 0.6], [540, 440, 0, 0.5]],
    'a-elbow': [[175.464, 502.127, 0, 0.6], [111.906, 577.061, 0, 0.5]],
    'a-wrist': [[697.3, 365.6, 0, 0.6], [540, 440, 0, 0.5]]
  };
  function armT(name, state, extraRot) {
    var c = ARM[name][0], p = ARM[name][state];
    var u = 100 / 1600; // one stage pixel in cqw
    return 'translate(' + ((p[0] - c[0]) * u).toFixed(3) + 'cqw,' + ((p[1] - c[1]) * u).toFixed(3) + 'cqw) rotate(' + (p[2] + (extraRot || 0)).toFixed(2) + 'deg) scale(' + p[3] + ')';
  }
  function workshopPoints() {
    var pts = [];
    for (var i = 0; i <= 60; i++) { var j = ((56 + i) % 60) * 2; pts.push([620 + DOG[j], 280 + DOG[j + 1]]); }
    return pts;
  }
  function playWorkshop(stage) {
    var pts = workshopPoints(), L = [0];
    for (var i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    var total = L[L.length - 1];
    var line = stage.querySelector('.wt-line'), beam = stage.querySelector('.wt-beam'), head = stage.querySelector('.a-head');
    var sparks = stage.querySelector('.wt-sparks'), plate = stage.querySelector('.wt-plate');
    var dogs = stage.querySelectorAll('.wt-dog img'), ball = stage.querySelector('.wt-ball');
    line.setAttribute('points', pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' '));
    line.style.strokeDasharray = total; line.style.strokeDashoffset = total; line.style.opacity = 1;
    var t0 = performance.now(), dur = 1350, raf = 0, stopped = false, lastSpark = 0, W = stage.clientWidth;
    function pointAt(s) {
      var i = 1; while (i < L.length - 1 && L[i] < s) i++;
      var a = pts[i - 1], b = pts[i], t = (s - L[i - 1]) / ((L[i] - L[i - 1]) || 1);
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    }
    function frame(now) {
      if (stopped) return;
      var u = Math.min(1, (now - t0) / dur), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      var s = total * e, p = pointAt(s);
      line.style.strokeDashoffset = (total - s).toFixed(1);
      // the laser head turns a little towards the cut, and the beam reaches the rest of the way
      var dx = p[0] - 697.3, dy = p[1] - 365.6, th = Math.max(-0.75, Math.min(0.75, Math.atan2(-dx, dy)));
      head.style.transform = armT('a-head', 0, th * 57.2958);
      var tx = 697.3 + (-0.3 * Math.cos(th) - 197.4 * Math.sin(th)), ty = 365.6 + (-0.3 * Math.sin(th) + 197.4 * Math.cos(th));
      beam.setAttribute('x1', tx.toFixed(1)); beam.setAttribute('y1', ty.toFixed(1));
      beam.setAttribute('x2', p[0].toFixed(1)); beam.setAttribute('y2', p[1].toFixed(1));
      beam.style.opacity = u < 1 ? 1 : 0;
      if (now - lastSpark > 55 && u < 1) {
        lastSpark = now;
        var sp = document.createElement('img');
        sp.src = '/img/town2/sp_spark_' + (1 + Math.floor(Math.random() * 4)) + '.webp'; sp.alt = '';
        sp.style.left = (p[0] / 16) + '%'; sp.style.top = (p[1] / 12) + '%';
        sparks.appendChild(sp);
        var a = Math.random() * 6.283, d = W * (0.025 + Math.random() * 0.04);
        sp.animate([{ transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
          { transform: 'translate(' + Math.cos(a) * d + 'px,' + (Math.sin(a) * d + W * 0.03) + 'px) scale(.3) rotate(160deg)', opacity: 0 }],
          { duration: 420, easing: 'ease-out', fill: 'forwards' }).finished.then(function () { sp.remove(); }).catch(function () {});
      }
      if (u < 1) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    stage._stop = function () { stopped = true; cancelAnimationFrame(raf); line.style.opacity = 0; beam.style.opacity = 0; head.style.transform = ''; stage._stop = null; };
    later(dur + 20, function () {
      line.animate([{ strokeWidth: 7, opacity: 1 }, { strokeWidth: 14, opacity: 1, offset: 0.3 }, { strokeWidth: 7, opacity: 0 }], { duration: 650, fill: 'forwards' });
      plate.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, delay: 120, fill: 'forwards' });
      dogs[0].animate([{ opacity: 0, transform: 'scale(1)' }, { opacity: 1, transform: 'scale(1.04)', offset: 0.5 }, { opacity: 1, transform: 'scale(1)' }],
        { duration: 380, delay: 100, fill: 'forwards' });
      var d = box(stage.querySelector('.wt-dog'), stage);
      later(200, function () { sparkle(stage, d.x, d.y, 16, d.w * 0.45); });
      head.style.transform = '';
      each(Object.keys(ARM), function (n) {
        stage.querySelector('.' + n).animate([{ transform: armT(n, 0) }, { transform: armT(n, 1) }],
          { duration: 480, delay: 260, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'forwards' });
      });
    });
    function pose(i) { each(dogs, function (g, n) { g.getAnimations().forEach(function (a) { a.cancel(); }); g.style.opacity = n === i ? 1 : 0; }); }
    var wag = [1, 0, 1, 0, 1];
    wag.forEach(function (n, i) { later(dur + 560 + i * 130, function () { pose(n); }); });
    later(dur + 1250, function () {
      stage.classList.add('talk');
      ball.animate([{ transform: 'translateX(0) rotate(0)' }, { transform: 'translateX(-150%) rotate(-540deg)' }],
        { duration: 750, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' });
      var dogBox = stage.querySelector('.wt-dog');
      dogBox.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-16%)' }], { duration: 850, easing: 'ease-in-out', fill: 'forwards' });
      for (var r = 0; r < 8; r++) later(r * 110, (function (n) { return function () { pose(n); }; })(r % 2 ? 3 : 2));
      later(900, function () { pose(1); });
    });
    return dur + 2450;
  }

  var players = { ballsort: playBallSort, tile: playTile, smash: playSmash, sandgates: playSand, workshop: playWorkshop };

  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('a[data-play]');
    if (!link || calm) return;
    if (!link.classList.contains('stage')) return; // buttons open the store or page at once; only the picture plays first
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var game = link.closest('.game');
    var stage = game && game.querySelector('.stage');
    if (!stage || !players[game.dataset.game]) return;
    e.preventDefault();
    var href = link.getAttribute('href');
    var done = function () { if (open(href)) later(500, function () { reset(stage); }); };
    if (stage.classList.contains('go')) { clearTimeout(stage._t); done(); return; } // second tap: don't wait
    stage.classList.add('go');
    var r = stage.getBoundingClientRect(), wait = 0;
    if (r.top < 0 || r.bottom > window.innerHeight) { stage.scrollIntoView({ behavior: 'smooth', block: 'center' }); wait = 420; }
    stage._t = later(wait, function () {
      var ms = players[game.dataset.game](stage);
      stage._t = later(ms, done);
    });
  });

  // Coming back with the Back button: show the stages fresh again.
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) each(document.querySelectorAll('.stage'), reset);
  });
})();

// ---- YouJavu Town (hero, Astra's Batch W2): parallax, coaster cart, the Workshop Train arriving,
//      sand pouring in the Sand Gates tower, clickable buildings, sound only when you tap ----
(function () {
  'use strict';
  var town = document.getElementById('town');
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var phoneQ = window.matchMedia('(max-width: 700px)');
  var fineQ = window.matchMedia('(hover: hover) and (pointer: fine)');
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }

  // Turkish visitors meet Chef Turkey in the café.
  if (/^tr\b/i.test(navigator.language || '')) {
    var tc = document.querySelector('.stage-tc');
    if (tc) {
      tc.querySelector('.chef-peek').src = '/img/town/chef_turkey_wave.webp';
      tc.querySelector('.chef-cheer').src = '/img/town/chef_turkey_cheer.webp';
      tc.querySelector('.bubble').textContent = 'Kafeme hoş geldin!';
    }
  }

  // Characters peek over the cards when they scroll into view.
  var peeks = document.querySelectorAll('.has-peek');
  if ('IntersectionObserver' in window && !calm) {
    var po = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('seen'); po.unobserve(e.target); } });
    }, { threshold: 0.35 });
    each(peeks, function (p) { po.observe(p); });
  } else {
    each(peeks, function (p) { p.classList.add('seen'); });
  }

  if (!town) return;

  // Piece boxes inside Astra's PNGs: [x, y, w, h, canvasW, canvasH] (written by convert_w2.py)
  var MV = /*MV-BEGIN*/{"mv_loco":[96,62,768,644,960,896],"mv_carriage_metal":[71,62,626,644,768,896],"mv_carriage_wood":[107,62,554,644,768,896],"mv_carriage_water":[94,62,579,644,768,896],"mv_coupling_length_299":[3,13,293,37,299,64],"mv_coupling_length_310":[3,13,304,37,310,64],"mv_coupling_length_333":[3,13,327,37,333,64],"mv_wheel_large":[0,0,256,256,256,256],"mv_wheel_small":[0,0,192,192,192,192],"mv_steam_1":[95,163,65,70,256,256],"mv_steam_2":[65,112,121,121,256,256],"mv_steam_3":[32,59,188,174,256,256],"mv_window_glow_loco":[602,228,206,205,960,896],"mv_window_glow_metal":[155,252,456,254,768,896],"mv_window_glow_wood":[178,242,407,267,768,896],"mv_window_glow_water":[154,257,455,253,768,896],"mv_sparky_wave":[209,252,371,254,768,896],"mv_chip_wave":[222,243,362,266,768,896],"mv_splash_wave":[171,257,438,253,768,896],"mv_gate_1":[96,22,64,139,256,256],"mv_chute_front":[0,5,128,539,128,550],"mv_sandcat_sand":[70,34,500,388,640,440],"mv_sandcat_alive_1":[71,38,498,384,640,440],"mv_sandcat_alive_2":[49,49,543,373,640,440],"mv_sandcat_alive_3":[101,37,439,385,640,440],"mv_scoop_peek":[0,5,194,243,320,320],"mv_scoop_wave":[0,8,189,237,320,320],"mv_scoop_peek_left":[126,5,194,243,320,320],"mv_scoop_wave_left":[131,8,189,237,320,320],"win_loco":[604,230,202,201],"win_carriage_metal":[157,254,452,250],"win_carriage_wood":[180,244,403,263],"win_carriage_water":[156,259,451,249],"scoopbox_right":[440,990,200,180],"scoopbox_left":[0,410,200,180]}/*MV-END*/;

  // Astra's layouts (PLACEMENT_W2.json): picture size, train group, sand tower group, how far the train starts
  var LAY = {
    // scoop: which side of the tower Scoop leans out of, Astra's spot on the tower [x, y] and his pivot
    desk: { W: 2400, H: 1350, train: [600, 959, 0.42], tower: [1586, 279, 0.54421768707483], start: 2400 + 192, ride: 5.2,
            scoop: { side: 'right', at: [499, 1100], pivot: [0, 160], files: ['mv_scoop_peek', 'mv_scoop_wave'] } },
    phone: { W: 1080, H: 1600, train: [0, 1276, 0.28], tower: [709, 490, 0.43], start: 1080 + 86, ride: 4.4,
            scoop: { side: 'left', at: [148, 520], pivot: [320, 160], files: ['mv_scoop_peek_left', 'mv_scoop_wave_left'] } }
  };
  var TW = 3264, TH = 896; // train canvas
  var lay = phoneQ.matches ? LAY.phone : LAY.desk, tag = phoneQ.matches ? 'p' : 'd';
  function pic(name) { return '/img/town2/' + name + '_' + tag + '.webp'; }
  function pct(v, of) { return (v / of * 100).toFixed(4) + '%'; }
  function place(el, x, y, w, h, W, H) { el.style.left = pct(x, W); el.style.top = pct(y, H); el.style.width = pct(w, W); el.style.height = pct(h, H); }
  function img(name, cls) { var i = document.createElement('img'); i.alt = ''; i.decoding = 'async'; i.src = pic(name); if (cls) i.className = cls; return i; }
  // Put a cropped piece so that its full Astra canvas would start at (cx, cy) in the parent's pixels.
  function piece(parent, name, cx, cy, PW, PH, cls) {
    var b = MV[name], el = img(name, cls);
    place(el, cx + b[0], cy + b[1], b[2], b[3], PW, PH);
    parent.appendChild(el);
    return el;
  }

  // ---------------- the Workshop Train ----------------
  var trainEl = document.getElementById('train'), puffs = document.getElementById('puffs');
  var T = { x: 0, wheels: [], waves: [], loaded: [] };
  function buildTrain() {
    trainEl.innerHTML = ''; T.wheels = []; T.waves = [];
    // couplings (behind), then the window light and the waving craftsmen (clipped by the window), then bodies, then wheels
    [['mv_coupling_length_299', 947.5], ['mv_coupling_length_310', 1746], ['mv_coupling_length_333', 2489.5]].forEach(function (c) {
      var b = MV[c[0]]; piece(trainEl, c[0], c[1] - b[4] / 2, 680 - b[5] / 2, TW, TH);
    });
    [['loco', 0, null], ['carriage_metal', 960, 'mv_sparky_wave'], ['carriage_wood', 1728, 'mv_chip_wave'], ['carriage_water', 2496, 'mv_splash_wave']].forEach(function (c) {
      var wb = MV['win_' + c[0]], win = document.createElement('div');
      win.className = 'win';
      place(win, c[1] + wb[0], wb[1], wb[2], wb[3], TW, TH);
      trainEl.appendChild(win);
      var glow = 'mv_window_glow_' + c[0].replace('carriage_', '');
      piece(win, glow, -wb[0], -wb[1], wb[2], wb[3]);
      if (c[2]) {
        var w = piece(win, c[2], -wb[0], -wb[1], wb[2], wb[3], 'wave');
        w.style.transformOrigin = '50% 100%';
        T.waves.push(w);
      }
    });
    [['mv_loco', 0], ['mv_carriage_metal', 960], ['mv_carriage_wood', 1728], ['mv_carriage_water', 2496]].forEach(function (c) {
      piece(trainEl, c[0], c[1], 0, TW, TH);
    });
    [[220, 720, 's'], [450, 690, 'l'], [710, 690, 'l'], [1184, 720, 's'], [1504, 720, 's'], [1952, 720, 's'], [2272, 720, 's'], [2720, 720, 's'], [3040, 720, 's']].forEach(function (w) {
      var n = w[2] === 'l' ? 'mv_wheel_large' : 'mv_wheel_small', r = w[2] === 'l' ? 128 : 96;
      var el = piece(trainEl, n, w[0] - r, w[1] - r, TW, TH);
      el.style.transformOrigin = '50% 50%';
      T.wheels.push({ el: el, r: w[2] === 'l' ? 110 : 80 });
    });
    trainEl.classList.add('clickable');
  }
  function setTrainX(worldX) { // worldX = how far right of the station the train is (Astra's picture pixels)
    T.x = worldX;
    var s = lay.train[2], wpx = TW * s;
    trainEl.style.transform = 'translateX(' + (worldX / wpx * 100).toFixed(3) + '%)';
    // past the right edge of the town the train fades into the dark, so it rolls in out of the night
    var left = lay.train[0] + worldX, a = (lay.W - left) / wpx * 100, b = (lay.W * 1.05 - left) / wpx * 100;
    var m = b >= 100 ? '' : 'linear-gradient(90deg, #000 ' + a.toFixed(2) + '%, transparent ' + b.toFixed(2) + '%)';
    if (m !== T.mask) { T.mask = m; trainEl.style.webkitMaskImage = m; trainEl.style.maskImage = m; }
    var local = worldX / s;
    for (var i = 0; i < T.wheels.length; i++) T.wheels[i].el.style.transform = 'rotate(' + (local / T.wheels[i].r * 57.2958).toFixed(1) + 'deg)';
  }
  function chimney() { var s = lay.train[2]; return [lay.train[0] + T.x + 326 * s, lay.train[1] + 105 * s]; }
  function puff(big) {
    if (!puffs) return;
    var c = chimney(), s = lay.train[2] * (big ? 1 : 0.62);
    var names = big ? ['mv_steam_1', 'mv_steam_2', 'mv_steam_3'] : [Math.random() < 0.5 ? 'mv_steam_1' : 'mv_steam_2'];
    names.forEach(function (n, i) {
      var b = MV[n], el = img(n);
      // steam pivot [128, 224] sits on the chimney top
      place(el, c[0] + (b[0] - 128) * s, c[1] + (b[1] - 224) * s, b[2] * s, b[3] * s, lay.W, lay.H);
      el.style.transformOrigin = '50% 100%';
      puffs.appendChild(el);
      var rise = big ? -60 : -110, d = big ? 1700 : 1300;
      el.animate([
        { opacity: 0, transform: 'translate(0,0) scale(.6)' },
        { opacity: .95, transform: 'translate(0,' + rise * 0.25 + '%) scale(1)', offset: big ? 0.15 + i * 0.12 : 0.2 },
        { opacity: 0, transform: 'translate(' + (big ? 10 : 30) + '%,' + rise + '%) scale(' + (big ? 1.5 : 1.9) + ')' }
      ], { duration: d, delay: big ? i * 260 : 0, easing: 'ease-out', fill: 'forwards' }).finished.then(function () { el.remove(); }).catch(function () {});
    });
  }
  function craftsmen(hide) {
    T.waves.forEach(function (w, i) {
      w.getAnimations().forEach(function (a) { a.cancel(); });
      if (hide) { w.style.transform = 'translateY(105%)'; return; }
      w.style.transform = '';
      w.animate([
        { transform: 'translateY(105%)' }, { transform: 'translateY(-4%) rotate(0deg)', offset: 0.55 },
        { transform: 'translateY(0) rotate(-3deg)', offset: 0.7 }, { transform: 'translateY(-2%) rotate(3deg)', offset: 0.85 }, { transform: 'translateY(0) rotate(0deg)' }
      ], { duration: 1100, delay: i * 180, easing: 'ease-out', fill: 'backwards' });
    });
  }
  function wave(i) {
    var w = T.waves[i]; if (!w) return;
    w.animate([
      { transform: 'translateY(0) rotate(0deg)' }, { transform: 'translateY(-3%) rotate(-3deg)', offset: 0.25 },
      { transform: 'translateY(0) rotate(3deg)', offset: 0.5 }, { transform: 'translateY(-3%) rotate(-3deg)', offset: 0.75 }, { transform: 'translateY(0) rotate(0deg)' }
    ], { duration: 1100, easing: 'ease-in-out' });
  }

  // ---------------- the Sand Gates tower ----------------
  var over = document.getElementById('sandOver');
  var S = { cv: null, ctx: null, grains: [], piles: null, fill: 0, phase: 'wait', t: 0, gates: [], cats: [], scoop: null };
  var CHUTE = [271, 363], GATES = [[267, 520, 90, 180], [367, 700, -90, -180], [267, 875, 90, 180]]; // hub x, y, closed angle, open angle
  var PICT = [213, 1031, 216, 156], CV = [205, 410, 230, 790]; // picture opening and the grain canvas (tower pixels)
  function buildTower() {
    over.innerHTML = '';
    var PW = 640, PH = 1600;
    // Astra painted the cream picture backing and the dark chute glass into the tower itself,
    // so the picture (sand + cat) and the grains are drawn on top of it, inside the openings only.
    var p = document.createElement('div'); p.className = 'pic';
    place(p, PICT[0], PICT[1], PICT[2], PICT[3], PW, PH);
    var bg = document.createElement('span'); bg.className = 'sandbg'; p.appendChild(bg);
    S.cats = ['mv_sandcat_sand', 'mv_sandcat_alive_1', 'mv_sandcat_alive_2', 'mv_sandcat_alive_3'].map(function (n) {
      // cat canvas 640x440, pivot [320,420] at [321,1183], scale 0.32
      var b = MV[n], el = img(n), s = 0.32, x0 = 321 - 320 * s, y0 = 1183 - 420 * s;
      place(el, x0 + b[0] * s - PICT[0], y0 + b[1] * s - PICT[1], b[2] * s, b[3] * s, PICT[2], PICT[3]);
      p.appendChild(el); return el;
    });
    var tw = document.createElement('span'); tw.className = 'twinkle'; p.appendChild(tw);
    over.appendChild(p); S.pic = p;
    var cv = document.createElement('canvas'); cv.className = 'sand-sky';
    place(cv, CV[0], CV[1], CV[2], CV[3], PW, PH);
    over.appendChild(cv); S.cv = cv; S.ctx = cv.getContext('2d');
    // gates and the front glass of the chute, in front of the tower
    S.gates = GATES.map(function (g) {
      var b = MV.mv_gate_1, el = img('mv_gate_1');
      place(el, g[0] - 128 + b[0], g[1] - 128 + b[1], b[2], b[3], PW, PH);
      el.style.transformOrigin = pct(128 - b[0], b[2]) + ' ' + pct(128 - b[1], b[3]);
      el.style.transform = 'rotate(' + g[2] + 'deg)';
      over.appendChild(el);
      return { el: el, x: g[0], y: g[1], closed: g[2], open: g[3], isOpen: false, a: g[2] };
    });
    piece(over, 'mv_chute_front', 253, 410, PW, PH);
    // Scoop leans out from behind the tower (Astra's spot): computer on the right side, phone on the left side.
    // He sits in a small box over the town, masked by the tower's own shape, so the tower always hides the rest of him.
    S.scoop = null;
    var sc = lay.scoop, box = sc && MV['scoopbox_' + sc.side];
    if (box && MV[sc.files[0]] && MV[sc.files[1]]) {
      var wrap = document.createElement('div'); wrap.className = 'scoop';
      place(wrap, box[0], box[1], box[2], box[3], PW, PH);
      var mask = 'url(/img/town2/mask_scoop_' + sc.side + '.png)';
      wrap.style.webkitMaskImage = mask; wrap.style.maskImage = mask;
      var s = 0.65, x0 = sc.at[0] - sc.pivot[0] * s, y0 = sc.at[1] - sc.pivot[1] * s;
      var poses = sc.files.map(function (n) {
        var b = MV[n], el = img(n);
        place(el, x0 + b[0] * s - box[0], y0 + b[1] * s - box[1], b[2] * s, b[3] * s, box[2], box[3]);
        wrap.appendChild(el); return el;
      });
      over.appendChild(wrap);
      S.scoop = { wrap: wrap, peek: poses[0], wave: poses[1], dir: sc.side === 'right' ? -1 : 1 };
      scoopShow(false);
    }
    sizeSand();
  }
  function sizeSand() {
    if (!S.cv) return;
    var r = S.cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    S.cv.width = Math.max(1, Math.round(r.width * dpr)); S.cv.height = Math.max(1, Math.round(r.height * dpr));
    S.k = S.cv.width / CV[2]; // canvas pixels per tower pixel
    S.gr = Math.max(4.5, 1.15 * dpr / S.k); // grain radius in tower pixels, never smaller than ~1 screen pixel
  }
  var COLS = [['#FFC56B', '#D44815'], ['#FFC56B', '#D44815'], ['#FFF3D3', '#E8CA88'], ['#FFC56B', '#D44815'], ['#F6AEC2', '#C84786']];
  function catPose(i) { S.cats.forEach(function (c, n) { c.classList.toggle('on', n === i); }); S.pose = i; }
  function setFill(f) {
    S.fill = f;
    var cut = ((1 - f) * 100).toFixed(2) + '%';
    var clip = 'inset(' + cut + ' 0 0 0)';
    S.pic.querySelector('.sandbg').style.clipPath = clip;
    S.cats[0].style.clipPath = clip;
  }
  function gateTo(g, open, ms) {
    g.isOpen = open;
    var to = open ? g.open : g.closed, from = g.a;
    g.a = to;
    if (calm || !ms) { g.el.style.transform = 'rotate(' + to + 'deg)'; return; }
    g.el.animate([{ transform: 'rotate(' + from + 'deg)' }, { transform: 'rotate(' + (to + (to - from) * 0.12) + 'deg)', offset: 0.7 }, { transform: 'rotate(' + to + 'deg)' }],
      { duration: ms, easing: 'ease-out', fill: 'forwards' });
    g.el.style.transform = 'rotate(' + to + 'deg)';
  }
  function sandReset() {
    S.grains = []; S.piles = GATES.map(function () { return []; }); S.t = 0; S.phase = 'armed'; S.emitted = 0; S.landed = 0;
    S.gates.forEach(function (g) { gateTo(g, false, 0); });
    setFill(0); catPose(0); S.pic.classList.remove('awake');
    if (S.scoop) scoopShow(false);
  }
  function sandFinal() {
    S.grains = []; S.phase = 'done'; S.piles = GATES.map(function () { return []; });
    S.gates.forEach(function (g) { gateTo(g, false, 0); });
    setFill(1); catPose(1);
    if (S.ctx) { S.ctx.setTransform(1, 0, 0, 1, 0, 0); S.ctx.clearRect(0, 0, S.cv.width, S.cv.height); }
    if (S.scoop) scoopShow(true, true);
  }
  function scoopShow(on, instant) { // he slides out from behind the tower (peek), then waves
    var sc = S.scoop; if (!sc) return;
    sc.peek.getAnimations().forEach(function (a) { a.cancel(); });
    sc.wave.getAnimations().forEach(function (a) { a.cancel(); });
    clearTimeout(sc.t);
    var hidden = 'translateX(' + (sc.dir * 100) + '%)', out = 'translateX(' + (-sc.dir * 4) + '%)', shown = 'translateX(0)';
    if (!on) { sc.peek.style.opacity = 0; sc.wave.style.opacity = 0; sc.peek.style.transform = hidden; sc.wave.style.transform = hidden; return; }
    if (instant || calm) { sc.peek.style.opacity = 0; sc.wave.style.opacity = 1; sc.wave.style.transform = shown; return; }
    sc.peek.style.opacity = 1; sc.wave.style.opacity = 0; sc.peek.style.transform = shown;
    sc.peek.animate([{ transform: hidden }, { transform: out, offset: 0.7 }, { transform: shown }], { duration: 750, easing: 'ease-out' });
    sc.t = setTimeout(function () { sc.peek.style.opacity = 0; sc.wave.style.opacity = 1; sc.wave.style.transform = shown; scoopWave(); }, 1100);
  }
  function scoopWave() { // a little hop; no tilting, so his straight side stays hidden behind the tower edge
    var sc = S.scoop; if (!sc || calm || sc.wave.style.opacity !== '1') return;
    sc.wave.animate([
      { transform: 'translateY(0)' }, { transform: 'translateY(-5%)', offset: 0.2 }, { transform: 'translateY(0)', offset: 0.4 },
      { transform: 'translateY(-5%)', offset: 0.6 }, { transform: 'translateY(0)', offset: 0.8 }, { transform: 'translateY(0)' }
    ], { duration: 1100, easing: 'ease-in-out' });
  }
  function wakeCat() {
    S.pic.classList.add('awake');
    var seq = [[0, 1], [700, 2], [1500, 1], [2100, 3], [2900, 1]];
    seq.forEach(function (s) { setTimeout(function () { catPose(s[1]); }, s[0]); });
    if (S.scoop) setTimeout(function () { scoopShow(true); }, 300);
  }
  // Grains in tower pixels: fall down the chute, pile on a closed gate, rush on when it opens, fill the picture from the bottom.
  function sandStep(dt) {
    if (S.phase !== 'pour') return;
    S.t += dt;
    var t = S.t, g = 2400, r = S.gr;
    if (t < 4.0) {
      var n = Math.round(dt * 95 * (phoneQ.matches ? 0.7 : 1)) || (Math.random() < 0.5 ? 1 : 0);
      for (var i = 0; i < n; i++) {
        var col = COLS[(Math.random() * COLS.length) | 0];
        S.grains.push({ x: 317 + (Math.random() - 0.5) * 22, y: 418, vx: (Math.random() - 0.5) * 40, vy: 60 + Math.random() * 80, c: col[Math.random() < 0.7 ? 0 : 1], rest: -1 });
        S.emitted++;
      }
    }
    // the gates open one after another, then close again when the picture is done
    [1.25, 2.25, 3.2].forEach(function (when, k) {
      var gt = S.gates[k];
      if (t >= when && !gt.isOpen && !gt.done) { gt.done = true; gateTo(gt, true, 240); release(k); }
    });
    var bottom = PICT[1] + PICT[3], top = PICT[1], fillY = bottom - (bottom - top) * S.fill;
    for (var q = S.grains.length - 1; q >= 0; q--) {
      var p = S.grains[q];
      if (p.rest >= 0) continue;
      if (p.wait > 0) { p.wait -= dt; continue; }
      p.vy = Math.min(900, p.vy + g * dt); p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.y < 952) {
        if (p.x < CHUTE[0] + r) { p.x = CHUTE[0] + r; p.vx = Math.abs(p.vx) * 0.3; }
        if (p.x > CHUTE[1] - r) { p.x = CHUTE[1] - r; p.vx = -Math.abs(p.vx) * 0.3; }
        for (var k2 = 0; k2 < 3; k2++) {
          var gate = S.gates[k2];
          if (gate.isOpen) continue;
          var h = pileHeight(k2, p.x), stop = gate.y - 7 - h;
          if (p.y >= stop && p.y - p.vy * dt < stop + 2 + r * 2) { p.y = stop; p.rest = k2; p.vy = 0; S.piles[k2].push(p); settle(k2, p); break; }
        }
      } else {
        if (!p.out) { p.out = true; p.vx = (Math.random() - 0.5) * 120; }
        if (p.y >= fillY) { S.grains.splice(q, 1); S.landed = (S.landed || 0) + 1; continue; }
      }
    }
    var want = Math.min(1, (S.landed || 0) / Math.max(60, S.emitted * 0.92));
    if (t > 3.2) setFill(Math.max(S.fill, Math.min(1, S.fill + (want - S.fill) * 0.2)));
    else setFill(Math.max(S.fill, want * 0.97));
    if (t > 4.0 && (S.fill > 0.985 || t > 6.5) && !S.grains.some(function (p) { return p.rest < 0; })) {
      setFill(1); S.phase = 'done'; S.grains = []; S.ctx.setTransform(1, 0, 0, 1, 0, 0); S.ctx.clearRect(0, 0, S.cv.width, S.cv.height);
      S.gates.forEach(function (gt, k) { gt.done = false; setTimeout(function () { gateTo(gt, false, 260); }, 250 + k * 180); });
      wakeCat();
    }
  }
  function pileHeight(k, x) {
    var h = 0, r = S.gr;
    S.piles[k].forEach(function (p) { var d = Math.abs(p.x - x); if (d < r * 2) h = Math.max(h, (S.gates[k].y - 7 - p.y) + r * 1.6 * (1 - d / (r * 2))); });
    return h;
  }
  function settle(k, p) { // roll down to the lower side if the pile under it is steep
    var r = S.gr, l = pileHeight(k, p.x - r * 1.5), rr = pileHeight(k, p.x + r * 1.5), here = S.gates[k].y - 7 - p.y;
    if (here - Math.min(l, rr) > r * 1.6) {
      p.x += (l < rr ? -1 : 1) * r * 1.4; p.x = Math.max(CHUTE[0] + r, Math.min(CHUTE[1] - r, p.x));
      S.piles[k].splice(S.piles[k].indexOf(p), 1); p.rest = -1; p.vy = 0;
    }
  }
  function release(k) {
    S.piles[k].forEach(function (p) { p.rest = -1; p.vy = 0; p.wait = Math.random() * 0.12 + (S.gates[k].y - p.y) * 0.002; });
    S.piles[k] = [];
  }
  function sandDraw() {
    var ctx = S.ctx; if (!ctx || S.phase !== 'pour') return;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, S.cv.width, S.cv.height);
    ctx.setTransform(S.k, 0, 0, S.k, -CV[0] * S.k, -CV[1] * S.k);
    // grains show only inside the chute glass and the picture; between them they are inside the tower
    ctx.save(); ctx.beginPath(); ctx.rect(267, 430, 100, 522); ctx.rect(PICT[0], PICT[1], PICT[2], PICT[3]); ctx.clip();
    var r = S.gr;
    for (var i = 0; i < S.grains.length; i++) {
      var p = S.grains[i]; if (p.wait > 0 && p.rest < 0 && p.y < 420) continue;
      ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.283); ctx.fill();
    }
    // a little sand crust where the grains land in the picture
    if (S.fill > 0 && S.fill < 1) {
      var y = PICT[1] + PICT[3] * (1 - S.fill);
      for (var c = 0; c < 26; c++) {
        var x = PICT[0] + 4 + (c * 8.3) % (PICT[2] - 8), j = Math.sin(c * 12.9 + S.t * 9) * r * 0.6;
        ctx.fillStyle = c % 3 ? '#FFC56B' : '#E8CA88'; ctx.beginPath(); ctx.arc(x, y + j, r * 0.9, 0, 6.283); ctx.fill();
      }
    }
    ctx.restore();
  }

  // ---------------- sounds: loaded only after the first tap, played only on tap ----------------
  var SFX = {};
  function sfx(name) {
    try {
      var a = SFX[name] || (SFX[name] = new Audio('/media/sfx/' + name + '.mp3'));
      a.volume = 0.55; a.currentTime = 0;
      var pr = a.play(); if (pr && pr.catch) pr.catch(function () {});
    } catch (e) {}
  }

  // ---------------- clickable buildings ----------------
  function react(game) {
    if (game === 'workshop') {
      sfx('train_whistle');
      if (!calm && T.ready) { puff(true); T.waves.forEach(function (w, i) { setTimeout(function () { wave(i); }, i * 120); }); }
    } else if (game === 'sandgates') {
      sfx('gate_flip');
      if (!calm && S.gates.length && S.phase === 'done') {
        S.gates.forEach(function (g, k) { setTimeout(function () { gateTo(g, true, 200); setTimeout(function () { gateTo(g, false, 220); }, 260); }, k * 110); });
        catPose(2); setTimeout(function () { catPose(1); }, 800);
        if (S.scoop) scoopWave();
      }
    }
  }
  each(town.querySelectorAll('.spot'), function (spot) {
    spot.addEventListener('click', function (e) {
      var card = document.getElementById(spot.dataset.game);
      if (!card) return;
      e.preventDefault();
      spot.classList.add('tapped');
      react(spot.dataset.game);
      var wait = calm ? 0 : (/workshop|sandgates/.test(spot.dataset.game) ? 950 : 450);
      setTimeout(function () {
        card.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
        spot.classList.remove('tapped');
        card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash');
      }, wait);
    });
  });
  trainEl.addEventListener('click', function () { var s = town.querySelector('.spot-wt'); if (s) s.click(); });

  // ---------------- coaster cart (W1 track, unchanged in W2) ----------------
  var DESK = [1,962,103,974,206,976,308,964,407,935,500,891,584,832,658,761,712,674,689,581,595,542,493,537,391,551,293,582,203,632,163,719,246,772,349,777,450,760,547,727,639,681,726,625,807,562,883,494,956,421,1025,344,1097,271,1181,212,1276,174,1378,163,1480,178,1575,217,1661,273,1742,335,1832,387,1929,418,2032,420,2130,392,2223,347,2310,294,2396,236];
  var PHONE = [0,760,48,765,96,765,145,761,192,753,239,740,283,721,322,693,349,653,348,606,314,573,267,560,219,558,171,564,125,579,87,608,78,653,118,678,166,675,212,662,256,643,298,619,338,591,374,560,408,525,440,489,473,453,506,418,542,386,584,361,631,352,677,363,719,388,762,409,810,417,858,412,903,397,947,376,989,352,1032,329,1075,308];
  function makePath(a, W, H) {
    var p = [], L = [0];
    for (var i = 0; i < a.length; i += 2) p.push({ x: a[i], y: a[i + 1] });
    for (var j = 1; j < p.length; j++) L.push(L[j - 1] + Math.hypot(p[j].x - p[j - 1].x, p[j].y - p[j - 1].y));
    return { p: p, L: L, total: L[L.length - 1], W: W, H: H };
  }
  var paths = { desk: makePath(DESK, 2400, 1350), phone: makePath(PHONE, 1080, 1600) };
  function at(path, s) {
    s = Math.max(0, Math.min(path.total, s));
    var i = 1; while (i < path.L.length - 1 && path.L[i] < s) i++;
    var a = path.p[i - 1], b = path.p[i], t = (s - path.L[i - 1]) / ((path.L[i] - path.L[i - 1]) || 1);
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  }
  var cart = town.querySelector('.cart');
  var layers = Array.prototype.map.call(town.querySelectorAll('.layer'), function (el) { return { el: el, d: parseFloat(el.dataset.depth) || 0 }; });
  var path = phoneQ.matches ? paths.phone : paths.desk;
  var cs = path.total * 0.45, pauseUntil = 0, running = true, looping = false, last = 0;
  var mouse = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  function placeCart() {
    var d = path.total * 0.012;
    var p = at(path, cs), a = at(path, cs - d), b = at(path, cs + d);
    var dx = b.x - a.x, dy = b.y - a.y, flip = dx < 0;
    var ang = flip ? Math.atan2(-dy, -dx) : Math.atan2(dy, dx);
    cart.style.left = (p.x / path.W * 100) + '%';
    cart.style.top = (p.y / path.H * 100) + '%';
    cart.style.transform = 'translate(-50%, -95.5%) rotate(' + ang.toFixed(3) + 'rad) scaleX(' + (flip ? -1 : 1) + ')';
    return dy / (Math.hypot(dx, dy) || 1);
  }

  // ---------------- the show: load the moving pieces after the town picture, then the train rolls in ----------------
  var train = { phase: 'wait', t: 0, D: 0, v0: 0, puffAt: 0 };
  function ready(imgs, cb) {
    var n = imgs.length, done = false;
    function one() { if (--n <= 0 && !done) { done = true; cb(); } }
    imgs.forEach(function (i) { if (i.complete && i.naturalWidth) one(); else { i.addEventListener('load', one); i.addEventListener('error', one); } });
    setTimeout(function () { if (!done) { done = true; cb(); } }, 4000);
    if (!imgs.length) one();
  }
  function build(final) {
    lay = phoneQ.matches ? LAY.phone : LAY.desk; tag = phoneQ.matches ? 'p' : 'd';
    path = phoneQ.matches ? paths.phone : paths.desk;
    T.ready = false; trainEl.classList.remove('on');
    if (puffs) puffs.innerHTML = '';
    buildTrain(); buildTower();
    ready(Array.prototype.slice.call(trainEl.querySelectorAll('img')).concat(Array.prototype.slice.call(over.querySelectorAll('img'))), function () {
      T.ready = true; trainEl.classList.add('on');
      if (final || calm) {
        setTrainX(0); craftsmen(false); train.phase = 'idle'; train.t = 0; sandFinal();
        if (calm) T.waves.forEach(function (w) { w.getAnimations().forEach(function (a) { a.cancel(); }); w.style.transform = ''; });
      } else {
        craftsmen(true);
        train.D = lay.start - lay.train[0]; train.d2 = train.D * 0.32;
        train.v0 = (train.D + train.d2) / lay.ride; // constant speed, then a gentle stop
        train.phase = 'armed'; train.t = 0; setTrainX(train.D);
        sandReset();
      }
      trigger(); start();
    });
  }
  // The train only rolls in, and the sand only pours, once that part of the town is on screen.
  var spotWt = town.querySelector('.spot-wt'), spotSg = town.querySelector('.spot-sg'), seen = { wt: false, sg: false };
  function trigger() {
    if (!T.ready) return;
    if (seen.wt && train.phase === 'armed') { train.phase = 'enter'; train.t = 0; }
    if (seen.sg && S.phase === 'armed') { S.phase = 'pour'; S.t = 0; }
  }
  if ('IntersectionObserver' in window && spotWt && spotSg) {
    var vo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) seen[e.target === spotWt ? 'wt' : 'sg'] = true; });
      trigger();
    }, { threshold: 0.6 });
    vo.observe(spotWt); vo.observe(spotSg);
  } else { seen.wt = seen.sg = true; }
  function trainStep(dt) {
    if (!T.ready) return;
    if (train.phase === 'enter') {
      train.t += dt;
      var D = train.D, d2 = train.d2, v0 = train.v0, t1 = (D - d2) / v0, t2 = 2 * d2 / v0, x;
      if (train.t < t1) x = D - v0 * train.t;
      else if (train.t < t1 + t2) { var u = train.t - t1; x = d2 - (v0 * u - v0 / (2 * t2) * u * u); }
      else x = 0;
      setTrainX(Math.max(0, x));
      train.puffAt -= dt;
      var speed = train.t < t1 ? 1 : Math.max(0, 1 - (train.t - t1) / t2);
      if (train.puffAt <= 0 && speed > 0.15 && chimney()[0] < lay.W * 0.97) { puff(false); train.puffAt = 0.26 + (1 - speed) * 0.5; }
      if (x <= 0) {
        train.phase = 'idle'; train.t = 0; puff(true);
        setTimeout(function () { craftsmen(false); }, 450);
      }
    } else if (train.phase === 'idle') {
      train.t += dt;
      if (train.t > 7) { train.t = 0; var i = (Math.random() * T.waves.length) | 0; wave(i); if (Math.random() < 0.5) puff(false); }
    }
    // the sand cat and Scoop have a little life of their own after the show
    if (S.phase === 'done' && !calm) {
      S.idle = (S.idle || 0) + dt;
      if (S.idle > 8) { S.idle = 0; var pose = Math.random() < 0.5 ? 2 : 3; catPose(pose); setTimeout(function () { catPose(1); }, 900); if (S.scoop && Math.random() < 0.5) scoopWave(); }
    }
  }

  function start() { if (running && !looping) { looping = true; last = 0; requestAnimationFrame(tick); } }
  function tick(now) {
    if (!running || calm) { looping = false; return; }
    var dt = last ? Math.min(0.25, (now - last) / 1000) : 0; last = now; // big steps (slow phone) still finish the show on time
    // cart
    if (now >= pauseUntil) {
      if (!cart.classList.contains('on')) cart.classList.add('on');
      var slope = placeCart();
      var speed = path.total / 9 * Math.max(0.55, Math.min(1.9, 1 + 0.9 * slope));
      cs += speed * dt;
      if (cs >= path.total) { cart.classList.remove('on'); pauseUntil = now + 1500; cs = 0; }
    }
    trainStep(dt);
    for (var st = Math.ceil(dt / 0.02), k = 0; k < st; k++) sandStep(dt / st); // small physics steps
    sandDraw();
    // parallax: the town moves with the mouse (computer) as one piece; the sky lags when scrolling
    cur.x += (mouse.x - cur.x) * 0.06; cur.y += (mouse.y - cur.y) * 0.06;
    var sy = window.scrollY || 0;
    for (var i = 0; i < layers.length; i++) {
      var L = layers[i];
      var tx = -cur.x * L.d * 2.2, ty = L.d < 0.5 ? sy * (0.5 - L.d) * 0.5 : 0;
      L.el.style.transform = 'translate(' + tx.toFixed(3) + '%,' + ty.toFixed(1) + 'px)';
    }
    requestAnimationFrame(tick);
  }

  if (fineQ.matches && !calm) {
    window.addEventListener('mousemove', function (e) {
      mouse.x = e.clientX / window.innerWidth - 0.5; mouse.y = e.clientY / window.innerHeight - 0.5;
    }, { passive: true });
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { running = es[0].isIntersecting; start(); }).observe(town);
  }
  window.addEventListener('resize', sizeSand);
  if (phoneQ.addEventListener) phoneQ.addEventListener('change', function () { build(true); cs = path.total * 0.45; placeCart(); });

  if (calm) { cs = path.total * 0.72; placeCart(); cart.classList.add('on'); }
  else placeCart();
  function go() { build(false); }
  if (document.readyState === 'complete') setTimeout(go, 150);
  else window.addEventListener('load', function () { setTimeout(go, 150); });
})();
