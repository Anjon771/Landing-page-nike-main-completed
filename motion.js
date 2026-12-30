// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Soles land one by one, the ball follows and drops in
  const ft = [...document.querySelectorAll(".ft")], ball = $("ball"), arc = $("arc"), len = arc.getTotalLength(), stops = [[230, 520], [440, 440], [150, 300], [330, 270]], when = [0.02, 0.26, 0.5, 0.66];
  const base = arc.getAttribute("stroke-dasharray"); arc.style.opacity = 0;
  function scene(p) {
    ft.forEach((f, i) => { const t = part(p, when[i], when[i] + 0.06), s = 1.6 - t * 0.6; f.setAttribute("transform", `translate(${f.dataset.x} ${f.dataset.y}) rotate(${f.dataset.r}) scale(${s}) translate(-75 -31)`); f.style.opacity = t * (i < 3 ? 1 - part(p, when[i] + 0.3, when[i] + 0.4) * 0.65 : 1); });
    const k = part(p, 0.2, 0.32) + part(p, 0.45, 0.56) + part(p, 0.63, 0.72), n = Math.min(2, Math.floor(k)), e = k - n, up = part(p, 0.76, 0.92); let x = stops[n][0] + (stops[n + 1][0] - stops[n][0]) * e, y = stops[n][1] + (stops[n + 1][1] - stops[n][1]) * e, s = 1 + Math.abs(Math.sin(p * 46)) * 0.22;
    if (up > 0) { const a = arc.getPointAtLength(up * len); x = a.x; y = a.y; s = 1 + Math.sin(up * Math.PI) * 0.7 - (up === 1 ? 0.25 : 0); }
    ball.setAttribute("transform", `translate(${x} ${y}) rotate(${p * 900}) scale(${s})`); arc.style.opacity = up > 0 ? 0.9 : 0; $("pts").textContent = up >= 1 ? "2" : "0";
  }
  const AT = [0, 0.26, 0.52, 0.78]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
