// Número de WhatsApp de Minami Cargo, con código de país y sin signos (ejemplo: "51987654321").
// Si se deja vacío, WhatsApp abre con el mensaje listo y la persona elige el contacto.
const WHATSAPP = "";

const nav = document.getElementById("nav");
const menu = document.getElementById("menu");
const menuBtn = document.getElementById("menuBtn");

const fijarNav = () => nav.classList.toggle("fija", window.scrollY > 40);
window.addEventListener("scroll", fijarNav, { passive: true });
fijarNav();

function cerrarMenu() {
  menu.classList.remove("abierto");
  menuBtn.setAttribute("aria-expanded", "false");
}
menuBtn.addEventListener("click", () => {
  const abierto = menu.classList.toggle("abierto");
  menuBtn.setAttribute("aria-expanded", String(abierto));
});
menu.addEventListener("click", (e) => {
  if (e.target.closest("a")) cerrarMenu();
});

// Aparición de bloques al entrar en pantalla
const visor = new IntersectionObserver(
  (entradas) => {
    for (const e of entradas) {
      if (!e.isIntersecting) continue;
      e.target.classList.add("visto");
      visor.unobserve(e.target);
    }
  },
  { threshold: 0.14, rootMargin: "0px 0px -6% 0px" }
);
document.querySelectorAll(".ver").forEach((el, i) => {
  el.style.transitionDelay = `${(i % 4) * 70}ms`;
  visor.observe(el);
});

// Video de portada: se elige según la pantalla y solo corre mientras se ve
const video = document.getElementById("portadaVideo");
const movil = window.matchMedia("(max-width: 760px)").matches;
const pocoMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
video.poster = movil ? "img/portada-m.webp" : "img/portada.webp";
if (!pocoMovimiento && !(navigator.connection && navigator.connection.saveData)) {
  window.addEventListener("load", () => {
    video.src = movil ? "img/portada-m.mp4" : "img/portada.mp4";
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) video.play().catch(() => {});
      else video.pause();
    }).observe(video);
  });
}

// Cinta: solo se mueve cuando está en pantalla
const cinta = document.querySelector(".cinta");
new IntersectionObserver(([e]) => cinta.classList.toggle("anda", e.isIntersecting)).observe(cinta);

// Un día en ruta: la escena fija cambia de foto según el avance del scroll
const ruta = document.getElementById("ruta");
const rutaFotos = ruta.querySelectorAll(".ruta-fotos img");
const rutaTextos = ruta.querySelectorAll(".ruta-textos article");
const rutaMarcas = ruta.querySelectorAll(".ruta-marcas li");
let rutaActual = 0;
let rutaPendiente = false;
function moverRuta() {
  rutaPendiente = false;
  const caja = ruta.getBoundingClientRect();
  const recorrido = caja.height - window.innerHeight;
  const avance = Math.min(0.999, Math.max(0, -caja.top / recorrido));
  const i = Math.floor(avance * rutaFotos.length);
  if (i === rutaActual) return;
  rutaActual = i;
  [rutaFotos, rutaTextos, rutaMarcas].forEach((grupo) =>
    grupo.forEach((el, n) => el.classList.toggle("activa", n === i))
  );
}
window.addEventListener(
  "scroll",
  () => {
    if (rutaPendiente) return;
    rutaPendiente = true;
    requestAnimationFrame(moverRuta);
  },
  { passive: true }
);

// Cifras que cuentan una sola vez
const cuentas = document.querySelectorAll("[data-cuenta]");
const visorCuentas = new IntersectionObserver(
  (entradas) => {
    for (const e of entradas) {
      if (!e.isIntersecting) continue;
      visorCuentas.unobserve(e.target);
      const meta = Number(e.target.dataset.cuenta);
      const inicio = performance.now();
      const paso = (t) => {
        const p = Math.min(1, (t - inicio) / 1600);
        e.target.textContent = Math.round(meta * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    }
  },
  { threshold: 0.6 }
);
cuentas.forEach((c) => visorCuentas.observe(c));

// Línea de los 4 pasos
const pasosLista = document.getElementById("pasosLista");
new IntersectionObserver(
  ([e], obs) => {
    if (!e.isIntersecting) return;
    pasosLista.classList.add("on");
    obs.disconnect();
  },
  { threshold: 0.3 }
).observe(pasosLista);

// Pestañas del formulario
const tabs = document.querySelectorAll(".tab");
const formularios = {
  conductor: document.getElementById("formConductor"),
  empresa: document.getElementById("formEmpresa"),
};
function mostrarTab(nombre) {
  tabs.forEach((t) => {
    const activo = t.dataset.tab === nombre;
    t.classList.toggle("activo", activo);
    t.setAttribute("aria-selected", String(activo));
  });
  for (const [clave, form] of Object.entries(formularios)) form.hidden = clave !== nombre;
}
tabs.forEach((t) => t.addEventListener("click", () => mostrarTab(t.dataset.tab)));
document.querySelectorAll("a[data-tab]").forEach((a) => a.addEventListener("click", () => mostrarTab(a.dataset.tab)));

function abrirWhatsApp(texto) {
  const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
  window.open(url, "_blank", "noopener");
}

formularios.conductor.addEventListener("submit", (e) => {
  e.preventDefault();
  const d = new FormData(e.target);
  const dias = d.getAll("dia");
  abrirWhatsApp(
    [
      "Hola Minami Cargo, quiero afiliarme como conductor.",
      `Nombre: ${d.get("nombre")}`,
      `Zona: ${d.get("zona")}`,
      `Licencia: ${d.get("licencia")}`,
      `Días disponibles: ${dias.length ? dias.join(", ") : "por coordinar"}`,
      `Turno: ${d.get("turno")}`,
    ].join("\n")
  );
});

formularios.empresa.addEventListener("submit", (e) => {
  e.preventDefault();
  const d = new FormData(e.target);
  abrirWhatsApp(
    [
      "Hola Minami Cargo, quiero cotizar un servicio.",
      `Nombre: ${d.get("nombre")}`,
      `Empresa: ${d.get("empresa")}`,
      `Servicio: ${d.get("servicio")}`,
      `Detalle: ${d.get("detalle")}`,
    ].join("\n")
  );
});
