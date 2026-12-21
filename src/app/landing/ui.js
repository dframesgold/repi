import { site } from "@/lib/site";
export function mountLanding(root, state, signal) {
  const $ = (s) => root.querySelector(s),
    all = (s) => [...root.querySelectorAll(s)],
    stage = $(".stage"),
    motion = $("#motion"),
    steps = all(".step");
  const clamp = (t) => Math.max(0, Math.min(1, t)),
    ease = (x, a, b) => {
      let t = clamp((x - a) / (b - a));
      return t * t * (3 - 2 * t);
    };
  // Scroll progress is normalized across the two handoffs: QR to phone, then phone to pass.
  const pref = matchMedia("(prefers-reduced-motion: reduce)");
  let moving = !pref.matches,
    h = 0,
    scene = 0,
    scheduled = false,
    revision = 0;
  function update() {
    if (signal.aborted) return;
    scheduled = false;
    const y = scrollY,
      t = clamp(y / (2 * h)),
      n = t < 0.265 ? 0 : t < 0.73 ? 1 : 2;
    const q = moving ? t : [0, 0.575, 1][n],
      entry = ease(q, 0.18, 0.46),
      end = ease(q, 0.64, 0.9);
    root.style.setProperty("--notify", ease(q, 0.38, 0.49));
    root.style.setProperty("--shift", ease(q, 0.01, 0.35));
    root.style.setProperty("--scroll", t);
    root.style.setProperty("--enter", entry);
    root.style.setProperty("--end", end);
    steps.forEach((s, i) => {
      let on = n === i;
      s.classList.toggle("active", on);
      s.inert = !on;
    });
    $(".space").hidden = q > 0.46;
    $("#wallet").classList.toggle("show", entry > 0);
    $("#wallet").inert = n === 0;
    if (scene !== n) {
      scene = n;
      $(".position span").textContent = "0" + (n + 1);
      $(".scroll").href = ["#como", "#demo", "#precio"][n];
      $(".scroll").setAttribute(
        "aria-label",
        ["Cómo funciona", "Probar tarjeta", "Ir a la calculadora"][n],
      );
      $(".scroll span").textContent = [
        "Desliza para explorar",
        "Prueba la tarjeta",
        "Calcula el coste",
      ][n];
    }
    state.current = { q, moving, visible: y <= h * 3, revision };
    state.renderQR?.();
  }
  function resize() {
    h = stage.offsetHeight;
    revision++;
    update();
  }
  function queue() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(update);
    }
  }
  function change(v) {
    moving = v;
    root.toggleAttribute("data-still", !moving);
    motion.setAttribute("aria-pressed", String(moving));
    motion.querySelector("span").textContent = moving
      ? "Movimiento"
      : "Sin movimiento";
    update();
  }
  window.addEventListener("resize", resize, { signal });
  window.addEventListener("scroll", queue, { passive: true, signal });
  pref.addEventListener("change", () => change(!pref.matches), { signal });
  motion.onclick = () => change(!moving);

  $(".barcode").innerHTML = Array.from(
    { length: 48 },
    (_, i) =>
      '<i style="width:' + (1 + ((i * i + 3 * i) % 7)) * 0.23 + 'cqw"></i>',
  ).join("");
  const menu = $("#menu");
  function menuOpen(v) {
    menu.setAttribute("aria-expanded", v);
    $("nav").classList.toggle("open", v);
  }
  menu.onclick = () => menuOpen(!$("#links").classList.contains("open"));
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") menuOpen(false);
    },
    { signal },
  );
  all('a[href^="#"]').forEach(
    (a) =>
      (a.onclick = (e) => {
        e.preventDefault();
        menuOpen(false);
        const hash = a.getAttribute("href"),
          el = $(hash);
        let top = el.getBoundingClientRect().top + scrollY;
        if (hash === "#demo") top = h * 2;
        if (hash === "#como") top = h;

        const target =
          hash === "#demo"
            ? steps[2]
            : hash === "#como"
              ? steps[1]
              : hash === "#inicio"
                ? steps[0]
                : el;
        const focus = () => {
          if (
            Math.abs(
              scrollY -
                Math.min(
                  top,
                  document.documentElement.scrollHeight - innerHeight,
                ),
            ) < 6
          ) {
            target.tabIndex = -1;
            target.focus({ preventScroll: true });
            target.addEventListener(
              "blur",
              () => target.removeAttribute("tabindex"),
              { once: true, signal },
            );
          }
        };
        if (moving && "onscrollend" in window)
          window.addEventListener(
            "scrollend",
            () => requestAnimationFrame(focus),
            { once: true, signal },
          );
        else requestAnimationFrame(() => requestAnimationFrame(focus));
        window.scrollTo({ top, behavior: moving ? "smooth" : "instant" });
      }),
  );
  $(".tapestry").innerHTML =
    '<svg viewBox="0 0 400 100" preserveAspectRatio="none">' +
    Array.from(
      { length: 26 },
      (_, i) =>
        '<path d="M-25 ' +
        (i * 5 - 60) +
        " C80 " +
        (i * 1.6 + 125) +
        " 95 " +
        (i * 1.9 - 10) +
        " 190 " +
        (i * 3 + 13) +
        " S300 " +
        (i * 5 - 86) +
        " 435 " +
        (i * 3 + 57) +
        '"/>',
    ).join("") +
    "</svg>";
  let k = 7,
    sector = 0;
  const businesses = [
    [
      "Buena Taza",
      "Un café gratis",
      "En Buena Taza, el noveno café es gratis. Añade el último sello.",
      "Tu próximo café va por nuestra cuenta.",
      "Te queda un sello para tu café gratis.",
      "Has canjeado tu café. ¡Hasta la próxima!",
      "cup",
      "#1a4ef4",
      "el café",
      "café",
    ],
    [
      "Corte Norte",
      "Un arreglo de barba",
      "En Corte Norte, ocho cortes tienen premio. Añade el último sello.",
      "Ya puedes pedir tu arreglo de barba gratis.",
      "Te queda un sello para el arreglo de barba.",
      "¡Barba lista! Nos vemos en el próximo corte.",
      "cut",
      "#182343",
      "el arreglo",
      "corte",
    ],
    [
      "Agua Clara",
      "Un aspirado gratis",
      "En Agua Clara, ocho lavados dan un aspirado gratis. Suma el último.",
      "Tienes un aspirado gratis.",
      "Un lavado más y te regalamos el aspirado.",
      "Has canjeado tu aspirado. ¡Hasta pronto!",
      "drop",
      "#007274",
      "el aspirado",
      "lavado",
    ],
    [
      "Brillo",
      "Diseño de uñas gratis",
      "Añade la octava visita en Brillo para conseguir un diseño de uñas.",
      "¡Tu próximo diseño de uñas es gratis!",
      "Solo te falta un sello para tu diseño gratis.",
      "¡Diseño canjeado! Nos vemos pronto.",
      "nail",
      "#9e3567",
      "el diseño",
      "visita",
    ],
  ];
  const sectors = all(".sectors button");
  sectors.forEach(
    (b, j) =>
      (b.onclick = () => {
        sector = j;
        k = 7;
        $("#custom").value = "";
        sectors.forEach((el, m) =>
          el.setAttribute("aria-pressed", String(m === j)),
        );
        stamps();
        flip();
      }),
  );

  function stamps(pop = false) {
    const [shop, prize, intro, ready, last, used, icon, color, , unit] =
      businesses[sector];
    const custom = $("#custom"),
      label = custom.value.trim() || shop;
    custom.placeholder = shop;
    $(".shop").textContent = $(".notice b").textContent = label;
    $(".shop").style.fontSize =
      (label.length > 18 ? 4.25 : label.length > 14 ? 5.15 : 6.4) + "cqw";

    $("#wallet").style.setProperty("--card", color);
    const message =
      "¡Hola, Repi! Quiero probar la tarjeta en mi negocio." +
      (custom.value.trim() ? " Mi negocio se llama " + label + "." : "") +
      " Me gustaría ver una demo personalizada.\n\nEl premio que tengo en mente es ";
    $("#mail").href =
      "mailto:" +
      site.contactEmail +
      "?subject=" +
      encodeURIComponent("Demo de Repi") +
      "&body=" +
      encodeURIComponent(message);

    $(".cardTop use").setAttribute("href", "#" + icon);
    const svg = '<svg aria-hidden="true"><use href="#' + icon + '"/></svg>';
    $(".seals").innerHTML = Array.from({ length: 8 }, (_, j) =>
      j < k ? '<i class="full">' + svg + "</i>" : "<i></i>",
    ).join("");
    if (moving && pop && k)
      all(".seals i")[k - 1].animate(
        [
          { transform: "scale(1.7) rotate(-17deg)" },
          { transform: "scale(.86)" },
          { transform: "none" },
        ],
        { duration: 380, easing: "ease-out" },
      );
    $("#score").textContent = k + " / 8";
    $("#prize").textContent = k === 8 ? "Premio disponible" : prize;
    $("#stamp").innerHTML =
      k === 8
        ? 'Canjear premio <svg><use href="#check"/></svg>'
        : "Añadir sello " + svg;
    $("#explain").textContent =
      k === 8
        ? "¡Tarjeta completa! Canjea el premio para empezar otra ronda."
        : k === 7
          ? intro.replace(shop, () => (label.length > 15 ? "tu local" : label))
          : !k
            ? "¡Premio canjeado! La tarjeta vuelve a cero, lista para la siguiente visita."
            : "Cada " +
              unit +
              " suma un sello. Puedes seguir hasta completar los ocho.";
    $("#msg").textContent =
      k === 8
        ? ready
        : k === 7
          ? last
          : k
            ? "Llevas " + k + " de 8 sellos."
            : used;
  }

  function flip() {
    if (!moving) return;
    $(".walletCard").animate(
      [
        { transform: "perspective(900px) rotateY(-46deg) scale(.9)" },
        { transform: "perspective(900px) rotateY(0deg)" },
      ],
      { duration: 480, easing: "cubic-bezier(.16,1,.3,1)" },
    );
  }
  function celebrate() {
    const notice = $(".notice");
    notice.animate(
      [
        { translate: "0 14px", opacity: 0.3 },
        { translate: "0 0", opacity: 1 },
      ],
      { duration: 340 },
    );
    if (k !== 8) return;
    const rect = $(".seals i:last-child").getBoundingClientRect();
    for (let j = 0; j < 28; j++) {
      const particle = document.createElement("i");
      const a = j * 2.4,
        r = rect.width * (1.7 + (j % 5) * 0.55);
      particle.className = "burst";
      particle.style.cssText =
        "left:" +
        (rect.left + rect.width / 2) +
        "px;top:" +
        (rect.top + rect.height / 2 - stage.getBoundingClientRect().top) +
        "px;background:" +
        ["#ff7825", "#ffc651", "#245bff", "#88afff"][j % 4];
      stage.append(particle);
      const dx = Math.cos(a) * r,
        dy = Math.sin(a) * r - 42;
      const move = particle.animate(
        [
          { transform: "translate(0,0) scale(.25)" },
          {
            transform:
              "translate(" +
              dx +
              "px," +
              dy +
              "px) rotateZ(" +
              a +
              "rad) rotateY(210deg)",
            opacity: 1,
            offset: 0.55,
          },
          {
            transform:
              "translate(" +
              dx * 1.22 +
              "px," +
              (dy + 72) +
              "px) rotateZ(" +
              a * 1.1 +
              "rad) rotateY(480deg)",
            opacity: 0,
          },
        ],
        { duration: 630 + (j % 7) * 32, easing: "ease-out" },
      );
      move.onfinish = () => particle.remove();
    }
  }

  $("#custom").oninput = () => stamps();
  $(".simulate").addEventListener(
    "focusin",
    (event) => {
      if (event.target.id === "custom" && scrollY < 1.84 * h)
        window.scrollTo({ top: h * 2, behavior: "instant" });
    },
    { signal },
  );

  $("#stamp").onclick = () => {
    k = (k + 1) % 9;
    stamps(true);
    if (moving) celebrate();
  };
  $("#reset").onclick = () => {
    k = 7;
    stamps();
  };
  stamps();
  const r = $("#profit"),
    cost = $("#cost");
  cost.oninput = r.oninput = () => {
    $("#monthly").textContent = cost.value + " €";
    const count = Math.ceil(cost.value / r.value);
    $("#visits").textContent = count;
    $(".total span").innerHTML =
      (count === 1 ? "visita" : "visitas") +
      " extra al mes<br>para cubrir la cuota";
    $("#euros").textContent = Number(r.value).toLocaleString("es-ES", {
      style: "currency",
      currency: "EUR",
    });
    r.setAttribute("aria-valuetext", $("#euros").textContent);
  };
  r.oninput();

  resize();
  change(moving);
  function openDemoLink() {
    if (location.hash === "#demo" || location.hash === "#como") {
      window.scrollTo({
        top: h * (location.hash === "#demo" ? 2 : 1),
        behavior: "instant",
      });
      update();
    }
  }
  window.addEventListener("hashchange", openDemoLink, { signal });
  openDemoLink();
  const cardNode = root.querySelector(".walletCard");
  cardNode.addEventListener(
    "pointermove",
    (ev) => {
      if (!state.current.moving || ev.pointerType !== "mouse") return;
      let b = cardNode.getBoundingClientRect(),
        x = (ev.clientX - b.x) / b.width - 0.5,
        y = (ev.clientY - b.y) / b.height - 0.5;
      cardNode.style.setProperty("--tiltx", x * 16 + "deg");
      cardNode.style.setProperty("--tilty", -y * 16 + "deg");
      cardNode.style.setProperty("--glint", x * 160 + "%");
    },
    { signal },
  );
  cardNode.onpointerleave = () => cardNode.removeAttribute("style");
}
