(function () {
  var calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- Library data ---------- */
  var T = { text: ["📄", "متن"], book: ["📖", "کتاب"], video: ["🎬", "فیلم"] };
  var D = [
    ["video", "مبانی پایتون از صفر", "برنامه‌نویسی", "۸ ساعت · مبتدی", 1],
    ["book", "اصول طراحی سایت", "برنامه‌نویسی", "۲۴۰ صفحه · متوسط", 0],
    ["text", "راهنمای شروع سئو", "برنامه‌نویسی", "۱۲ دقیقه مطالعه", 1],
    ["video", "مکالمهٔ انگلیسی روزمره", "زبان", "۶ ساعت · مبتدی", 0],
    ["book", "۵۰۰ لغت پرکاربرد انگلیسی", "زبان", "۱۸۰ صفحه · مبتدی", 1],
    ["text", "اعتبارسنجی ایدهٔ استارتاپ", "کسب‌وکار", "۱۵ دقیقه مطالعه", 1],
    ["video", "مالی شخصی برای همه", "کسب‌وکار", "۴ ساعت · مبتدی", 0],
    ["book", "مقدمه‌ای بر فیزیک مدرن", "علوم", "۳۲۰ صفحه · متوسط", 0],
    ["text", "دنیای کوانتوم در ده دقیقه", "علوم", "۱۰ دقیقه مطالعه", 1],
    ["video", "مبانی نقاشی دیجیتال", "هنر", "۱۰ ساعت · مبتدی", 0],
    ["book", "رنگ و ترکیب‌بندی", "هنر", "۲۰۰ صفحه · مبتدی", 1],
    ["text", "عادت‌های یادگیری مؤثر", "توسعه فردی", "۸ دقیقه مطالعه", 1]
  ];
  var CATS = ["برنامه‌نویسی", "زبان", "کسب‌وکار", "علوم", "هنر", "توسعه فردی"];
  var type = "all", grid = $("grid"), q = $("q"), cnt = $("count");

  function norm(s) { return s.replace(/ي/g, "ی").replace(/ك/g, "ک"); }
  function render() {
    var s = norm(q.value.trim()), h = "", n = 0;
    D.forEach(function (d) {
      if (type !== "all" && d[0] !== type) return;
      if (s && norm(d[1] + d[2]).indexOf(s) < 0) return;
      n++;
      h += '<article class="card ' + d[0] + '"><div class="cover"><span aria-hidden="true">' + T[d[0]][0] +
        '</span><small>' + T[d[0]][1] + '</small></div><div class="body"><h3>' + d[1] +
        '</h3><div class="meta">' + d[2] + ' · ' + d[3] + '</div><div class="price ' + (d[4] ? "free" : "") + '">' +
        (d[4] ? "رایگان" : "ویژهٔ اعضا") + "</div></div></article>";
    });
    grid.innerHTML = h || '<div class="empty">موردی پیدا نشد. عبارت دیگری را جست‌وجو کن یا نوع محتوا را به «همه» برگردان.</div>';
    cnt.textContent = n.toLocaleString("fa-IR") + " مورد";
  }
  function setType(t) {
    type = t;
    document.querySelectorAll(".tab").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.t === t); });
    render();
  }
  $("tabs").addEventListener("click", function (e) {
    var b = e.target.closest(".tab"); if (b) setType(b.dataset.t);
  });
  $("chips").innerHTML = CATS.map(function (c) { return '<button class="chip" data-c="' + c + '">' + c + "</button>"; }).join("");
  $("chips").addEventListener("click", function (e) {
    var b = e.target.closest(".chip"); if (!b) return;
    q.value = b.dataset.c; render();
  });
  q.addEventListener("input", render);
  $("searchForm").addEventListener("submit", function (e) {
    e.preventDefault(); render(); $("library").scrollIntoView();
  });
  render();

  /* card tilt */
  if (!calm && matchMedia("(pointer:fine)").matches) {
    grid.addEventListener("pointermove", function (e) {
      var c = e.target.closest(".card"); if (!c) return;
      var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty("--ry", ((x - .5) * 12).toFixed(1) + "deg");
      c.style.setProperty("--rx", ((.5 - y) * 12).toFixed(1) + "deg");
      c.style.setProperty("--mx", (x * 100).toFixed(0) + "%");
      c.style.setProperty("--my", (y * 100).toFixed(0) + "%");
    });
    grid.addEventListener("pointerout", function (e) {
      var c = e.target.closest(".card");
      if (c) { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); }
    });
  }

  /* header + count-up */
  var nav = document.querySelector(".nav");
  function onScroll() { nav.classList.toggle("solid", scrollY > 40); }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  function fa(n) { return "+" + Math.round(n).toLocaleString("fa-IR"); }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      var el = e.target, n = +el.dataset.n, t0 = performance.now();
      if (calm) { el.textContent = fa(n); return; }
      (function f(t) {
        var k = Math.min((t - t0) / 1300, 1);
        el.textContent = fa(n * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(f);
      })(t0);
    });
  }, { threshold: .6 });
  document.querySelectorAll("[data-n]").forEach(function (el) { io.observe(el); });

  /* GSAP reveals (optional) */
  if (window.gsap && window.ScrollTrigger && !calm) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from(".rv", { y: 40, opacity: 0, duration: .9, stagger: .12, ease: "power3.out" });
    gsap.utils.toArray(".reveal").forEach(function (el) {
      gsap.from(el, { y: 50, opacity: 0, duration: .8, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 88%" } });
    });
  }

  /* ---------- 3D scene ---------- */
  var cv = $("gl");
  if (!window.THREE) { cv.style.display = "none"; return; }
  var r;
  try { r = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); }
  catch (e) { cv.style.display = "none"; return; }

  var sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, .1, 100);
  cam.position.z = 12;
  sc.add(new THREE.AmbientLight(0xffffff, .65));
  var dl = new THREE.DirectionalLight(0xffffff, 1); dl.position.set(4, 6, 8); sc.add(dl);
  var pl = new THREE.PointLight(0x2DD4BF, 1.3, 30); pl.position.set(-6, 2, 4); sc.add(pl);
  function M(c) { return new THREE.MeshStandardMaterial({ color: c, roughness: .4, metalness: .15 }); }

  var book = new THREE.Group();
  book.add(new THREE.Mesh(new THREE.BoxGeometry(2.2, 3, .6), M(0x0F766E)));
  var pg = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.8, .42), M(0xF5F1E6)); pg.position.x = .12; book.add(pg);
  var sp = new THREE.Mesh(new THREE.BoxGeometry(.16, 3.02, .62), M(0xF5B82E)); sp.position.x = -1.1; book.add(sp);

  var play = new THREE.Group();
  var disc = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, .3, 48), M(0x3B5BA5)); disc.rotation.x = Math.PI / 2; play.add(disc);
  var tri = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, .3, 3), M(0xF5B82E)); tri.rotation.x = Math.PI / 2; tri.rotation.y = Math.PI / 2; tri.position.z = .25; play.add(tri);

  var doc = new THREE.Group();
  doc.add(new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.4, .1), M(0xFFFFFF)));
  for (var i = 0; i < 4; i++) {
    var ln = new THREE.Mesh(new THREE.BoxGeometry(1.3 - (i % 2) * .4, .12, .04), M(0xB45309));
    ln.position.set(0, .7 - i * .45, .08); doc.add(ln);
  }

  var objs = [book, play, doc];
  objs.forEach(function (o) { sc.add(o); });

  var core = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6, 1),
    new THREE.MeshBasicMaterial({ color: 0x2DD4BF, wireframe: true, transparent: true, opacity: .16 }));
  core.position.set(-4, 0, -5); sc.add(core);

  var N = innerWidth < 800 ? 350 : 900, pos = new Float32Array(N * 3);
  for (var j = 0; j < N; j++) {
    pos[j * 3] = (Math.random() - .5) * 26; pos[j * 3 + 1] = (Math.random() - .5) * 16; pos[j * 3 + 2] = (Math.random() - .5) * 14 - 2;
  }
  var pg2 = new THREE.BufferGeometry(); pg2.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  var pts = new THREE.Points(pg2, new THREE.PointsMaterial({ size: .05, color: 0xF5B82E, transparent: true, opacity: .7, depthWrite: false }));
  sc.add(pts);

  /* keyframes per scroll stage: [x, y, z, rotY, scale] for book, play, doc */
  var K = [
    [[-4.2, .8, 0, -.5, 1], [-2.4, -1.3, 1, .3, 1], [-5.6, -1.4, -1, .6, 1]],
    [[-5.6, 1.8, 0, .8, .7], [-5.8, -.2, 0, -.4, .7], [-5.4, -2.2, 0, .5, .7]],
    [[-5.2, .2, -1, 2.2, .8], [-3.6, 1.8, 0, 1.2, .8], [-5.8, -1.8, 0, -1, .8]],
    [[-4, 1.2, 0, 3.4, 1], [-2.2, -.4, 1.5, 2, 1.1], [-5.2, -1.6, -1, 2.4, 1]]
  ];
  function sm(x) { return x * x * (3 - 2 * x); }

  function size() {
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
    r.setSize(innerWidth, innerHeight, false);
    cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
    cv.style.opacity = innerWidth < 800 ? .4 : 1;
  }
  size(); addEventListener("resize", function () { size(); frame(performance.now()); });

  var mx = 0, my = 0, tx = 0, ty = 0;
  addEventListener("pointermove", function (e) { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive: true });

  function frame(t) {
    mx += (tx - mx) * .05; my += (ty - my) * .05;
    var max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? scrollY / max : 0;
    var k = p * (K.length - 1), a = Math.min(Math.floor(k), K.length - 2), f = sm(k - a), nar = innerWidth < 800;
    objs.forEach(function (o, i) {
      var A = K[a][i], B = K[a + 1][i];
      function L(n) { return A[n] + (B[n] - A[n]) * f; }
      o.position.set(L(0) * (nar ? .45 : 1), L(1) + (nar ? 1.6 : 0) + Math.sin(t * .001 + i * 2) * .2, L(2));
      o.rotation.y = L(3) + Math.sin(t * .0007 + i) * .25 + mx * .6;
      o.rotation.x = my * .4 + Math.sin(t * .0009 + i) * .08;
      o.scale.setScalar(L(4) * (nar ? .6 : 1));
    });
    core.rotation.y = t * .0002; core.rotation.x = t * .00013;
    pts.rotation.y = t * .00004; pts.position.y = p * 3;
    cam.position.x = mx * .5; cam.position.y = -my * .4; cam.lookAt(0, 0, 0);
    r.render(sc, cam);
  }

  if (calm) {
    frame(0); addEventListener("scroll", function () { frame(0); }, { passive: true });
  } else {
    (function loop(t) { frame(t); requestAnimationFrame(loop); })(0);
  }
})();
