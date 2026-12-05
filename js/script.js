
if ('serviceWorker' in navigator) {
  if (location.protocol === 'https:') {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('service-worker.js')
        .then(function (reg) {
          console.log('[SW] Registrado con éxito:', reg.scope);
        })
        .catch(function (err) {
          console.warn('[SW] Error al registrar:', err);
        });
    });
  } else {
    navigator.serviceWorker.getRegistrations().then(function (regs) {
      regs.forEach(function (r) { r.unregister(); });
      console.log('[SW] Modo local: service worker desactivado y caché limpia.');
    });
    if (window.caches) {
      caches.keys().then(function (keys) {
        keys.forEach(function (k) { caches.delete(k); });
      });
    }
  }
}



const sobre = document.querySelector(".intro__sobre");
const musica = document.getElementById("musica");
const intro = document.querySelector(".intro");

/* ===== Service Worker (caché offline, versiones en cache.js) ===== */
if ("serviceWorker" in navigator) {
    navigator.serviceWorker
        .register("./cache.js")
        .then(() => console.log("Service Worker registrado exitosamente"))
        .catch((err) => console.log("Error al registrar el Service Worker:", err));
}

sobre.addEventListener("click", () => {
    musica.play();
    intro.classList.add("intro--oculta");
    document.body.classList.add("entrado");
    iniciarAnimaciones();
});

/* ===== Dividir texto en letras ===== */
document.querySelectorAll("[data-letras]").forEach((el) => {
    const ls = getComputedStyle(el).letterSpacing;
    const palabras = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    let n = 0;
    palabras.forEach((palabra, wi) => {
        if (wi > 0) el.appendChild(document.createTextNode(" "));
        const w = document.createElement("span");
        w.className = "palabra";
        [...palabra].forEach((c) => {
            const span = document.createElement("span");
            span.className = "letra";
            span.textContent = c;
            span.style.setProperty("--d", `${n * 0.08}s`);
            span.style.setProperty("letter-spacing", ls);
            n++;
            w.appendChild(span);
        });
        el.appendChild(w);
    });
});

/* ===== Observar elementos al hacer scroll ===== */
const observer = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }
        });
    },
    { threshold: 0.2 }
);

function iniciarAnimaciones() {
    document.querySelectorAll("[data-anim]").forEach((el) => observer.observe(el));
}

/* La intro se anima desde el inicio; el resto al entrar */
document.querySelectorAll(".intro [data-anim]").forEach((el) => observer.observe(el));

if (getComputedStyle(intro).display === "none") {
    document.body.classList.add("entrado");
    iniciarAnimaciones();
}

/* ===== Reproductor de música ===== */
const btnPlay = document.querySelector(".musica__play");
const btnPrev = document.querySelector(".musica__prev");
const btnNext = document.querySelector(".musica__next");
const barra = document.querySelector(".musica__barra");
const progreso = document.querySelector(".musica__progreso");

btnPlay.addEventListener("click", () => {
    if (musica.paused) {
        musica.play();
    } else {
        musica.pause();
    }
});

musica.addEventListener("play", () => btnPlay.classList.add("sonando"));
musica.addEventListener("pause", () => btnPlay.classList.remove("sonando"));

musica.addEventListener("timeupdate", () => {
    if (musica.duration) {
        progreso.style.width = `${(musica.currentTime / musica.duration) * 100}%`;
    }
});

barra.addEventListener("click", (e) => {
    const r = barra.getBoundingClientRect();
    if (musica.duration) {
        musica.currentTime = ((e.clientX - r.left) / r.width) * musica.duration;
    }
});

/* Con una sola pista, anterior / siguiente reinician la canción */
btnPrev.addEventListener("click", () => {
    musica.currentTime = 0;
    musica.play();
});

btnNext.addEventListener("click", () => {
    musica.currentTime = 0;
    musica.play();
});

/* ===== Enviar deseo por WhatsApp ===== */
const WHATSAPP_NUMERO = "543816591298";
const mensajeForm = document.querySelector(".mensaje__form");

mensajeForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = mensajeForm.nombre.value.trim();
    const deseo = mensajeForm.deseo.value.trim();
    const errorNombre = document.querySelector(".mensaje__error-nombre");
    const errorDeseo = document.querySelector(".mensaje__error-deseo");
    let valido = true;
    if (!nombre) {
        errorNombre.textContent = "Falta escribir tu nombre.";
        valido = false;
    } else {
        errorNombre.textContent = "";
    }
    if (!deseo) {
        errorDeseo.textContent = "Falta escribir tu deseo.";
        valido = false;
    } else {
        errorDeseo.textContent = "";
    }
    if (!valido) return;
    const texto = `Hola, _*soy ${nombre}*_ . y mi mensaje es:\n_*${deseo}*_`;
    window.open(`https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`, "_blank");
    mensajeForm.reset();
});

/* ===== Confirmación de asistencia por WhatsApp ===== */
const CONFIRMACION_AGUS = "543816591298";
const CONFIRMACION_SIL = "543816591298";
let asistencia = "";

document.querySelectorAll(".confirmacion__opcion").forEach((btn) => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".confirmacion__opcion").forEach((b) => b.classList.remove("seleccionada"));
        btn.classList.add("seleccionada");
        asistencia = btn.dataset.valor;
    });
});

function validarConfirmacion() {
    const nombre = document.querySelector(".confirmacion__nombre").value.trim();
    const errorOpcion = document.querySelector(".confirmacion__error-opcion");
    const errorNombre = document.querySelector(".confirmacion__error-nombre");
    let valido = true;
    if (!asistencia) {
        errorOpcion.textContent = "Falta elegir si asistes o no.";
        valido = false;
    } else {
        errorOpcion.textContent = "";
    }
    if (!nombre) {
        errorNombre.textContent = "Falta escribir tu nombre.";
        valido = false;
    } else {
        errorNombre.textContent = "";
    }
    return valido ? nombre : null;
}

function limpiarConfirmacion() {
    document.querySelector(".confirmacion__nombre").value = "";
    document.querySelectorAll(".confirmacion__opcion").forEach((b) => b.classList.remove("seleccionada"));
    asistencia = "";
}

function enviarConfirmacion(numero, nombre) {
    const texto = `Hola, _*soy ${nombre}*_ . y quiero confirmar que _*${asistencia}.*_`;
    window.open(`https://wa.me/${numero}?text=${encodeURIComponent(texto)}`, "_blank");
    limpiarConfirmacion();
}

document.querySelector(".boton__confirmar-agus").addEventListener("click", () => {
    const nombre = validarConfirmacion();
    if (!nombre) return;
    enviarConfirmacion(CONFIRMACION_AGUS, nombre);
});

document.querySelector(".boton__confirmar-sil").addEventListener("click", () => {
    const nombre = validarConfirmacion();
    if (!nombre) return;
    enviarConfirmacion(CONFIRMACION_SIL, nombre);
});

/* ===== Copiar alias ===== */
const ALIAS = "Candysancho";
const btnAlias = document.querySelector(".boton__alias");

btnAlias.addEventListener("click", async () => {
    try {
        await navigator.clipboard.writeText(ALIAS);
    } catch (e) {
        const temp = document.createElement("textarea");
        temp.value = ALIAS;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        temp.remove();
    }
    btnAlias.textContent = "Alias copiado!";
    setTimeout(() => {
        btnAlias.textContent = "⧉ Copiar alias";
    }, 2000);
});
