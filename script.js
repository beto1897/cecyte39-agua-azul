"use strict";

/* PAGINACIÓN: NUEVE FOTOS POR PÁGINA */
function iniciarGaleria() {
    const galeria = document.getElementById("galeria-fotos");
    const paginacion = document.getElementById("paginacion-galeria");
    const estado = document.getElementById("estado-paginacion");

    if (!galeria || !paginacion || !estado) {
        return;
    }

    const fotosPorPagina = 9;

    const tarjetas = Array.from(galeria.children).filter(
        elemento => elemento.classList.contains("tarjeta-comunidad")
    );

    const totalPaginas = Math.ceil(tarjetas.length / fotosPorPagina);
    let paginaActual = 1;

    function crearBoton(texto, destino, opciones = {}) {
        const boton = document.createElement("button");

        boton.type = "button";
        boton.textContent = texto;
        boton.disabled = opciones.deshabilitado || false;
        boton.setAttribute("aria-controls", "galeria-fotos");

        if (opciones.esNumero) {
            boton.setAttribute("aria-label", "Página " + destino);
        }

        if (opciones.actual) {
            boton.setAttribute("aria-current", "page");
        }

boton.addEventListener("click", function () {
    mostrarPagina(destino);

    galeria.tabIndex = -1;
    galeria.focus({ preventScroll: true });
    galeria.scrollIntoView({ behavior: "auto", block: "start" });
});

        return boton;
    }

    function actualizarBotones() {
        paginacion.replaceChildren();

        paginacion.appendChild(
            crearBoton("Anterior", paginaActual - 1, {
                deshabilitado: paginaActual === 1
            })
        );

        for (let numero = 1; numero <= totalPaginas; numero++) {
            paginacion.appendChild(
                crearBoton(String(numero), numero, {
                    esNumero: true,
                    actual: numero === paginaActual
                })
            );
        }

        paginacion.appendChild(
            crearBoton("Siguiente", paginaActual + 1, {
                deshabilitado: paginaActual === totalPaginas
            })
        );
    }

    function mostrarPagina(numero) {
        if (numero < 1 || numero > totalPaginas) {
            return;
        }

        paginaActual = numero;

        const inicio = (paginaActual - 1) * fotosPorPagina;
        const fin = inicio + fotosPorPagina;

        tarjetas.forEach(function (tarjeta, indice) {
            tarjeta.hidden = indice < inicio || indice >= fin;
        });

        actualizarBotones();

        estado.textContent =
            "Página " + paginaActual +
            " de " + totalPaginas +
            " · Fotos " + (inicio + 1) +
            " a " + Math.min(fin, tarjetas.length) +
            " de " + tarjetas.length;
    }

    if (tarjetas.length === 0) {
        paginacion.replaceChildren();
        estado.textContent = "No hay fotos disponibles.";
        return;
    }

    mostrarPagina(1);
}

/* VISOR COMPARTIDO PARA LAS GALERÍAS */
function iniciarVisorFotos() {
    const galerias = document.querySelectorAll(".grid-galeria-fotos");

    if (!galerias.length) {
        return;
    }

    // Se crea un solo visor para toda la página.
    const visor = document.createElement("dialog");
    visor.className = "visor-galeria";
    visor.setAttribute("aria-label", "Visor de fotografías");

    visor.innerHTML = `
        <div class="visor-cabecera">
            <p class="visor-contador" aria-live="polite"></p>

            <button
                type="button"
                class="visor-cerrar"
                aria-label="Cerrar fotografía"
                autofocus
            >×</button>
        </div>

        <div class="visor-escenario">
            <button
                type="button"
                class="visor-anterior"
                aria-label="Fotografía anterior"
            >‹</button>

            <img class="visor-imagen" alt="">

            <button
                type="button"
                class="visor-siguiente"
                aria-label="Fotografía siguiente"
            >›</button>
        </div>

        <p class="visor-descripcion"></p>
    `;

    document.body.appendChild(visor);

    const imagenAmpliada = visor.querySelector(".visor-imagen");
    const contador = visor.querySelector(".visor-contador");
    const descripcion = visor.querySelector(".visor-descripcion");
    const cerrar = visor.querySelector(".visor-cerrar");
    const anterior = visor.querySelector(".visor-anterior");
    const siguiente = visor.querySelector(".visor-siguiente");

    let fotosActuales = [];
    let indiceActual = 0;
    let elementoOrigen = null;
    let overflowAnterior = "";

    function ajustarProporcionFoto(foto) {
        if (foto.naturalWidth && foto.naturalHeight) {
            visor.style.setProperty("--visor-proporcion", foto.naturalWidth / foto.naturalHeight);
        }
    }

    imagenAmpliada.addEventListener("load", function () {
        ajustarProporcionFoto(imagenAmpliada);
    });

    function mostrarFoto(indice) {
        if (indice < 0 || indice >= fotosActuales.length) {
            return;
        }

        indiceActual = indice;

        const foto = fotosActuales[indiceActual];
        const tarjeta = foto.closest(".tarjeta-comunidad");
        const credito = tarjeta
            ? tarjeta.querySelector(".credito-foto")
            : null;

        visor.style.removeProperty("--visor-proporcion");
        ajustarProporcionFoto(foto);
        imagenAmpliada.src = foto.currentSrc || foto.src;
        imagenAmpliada.alt = foto.alt || "Fotografía ampliada";

        contador.textContent =
            "Foto " + (indiceActual + 1) +
            " de " + fotosActuales.length;

        descripcion.textContent = credito
            ? credito.textContent.trim()
            : foto.alt || "";

        anterior.disabled = indiceActual === 0;
        siguiente.disabled = indiceActual === fotosActuales.length - 1;
    }

    function abrirFoto(foto, galeria) {
        // Las flechas recorren las fotos de la página visible.
        fotosActuales = Array.from(
            galeria.querySelectorAll(".tarjeta-contenido img")
        ).filter(function (imagen) {
            const tarjeta = imagen.closest(".tarjeta-comunidad");
            return !tarjeta || !tarjeta.hidden;
        });

        const indice = fotosActuales.indexOf(foto);

        if (indice === -1) {
            return;
        }

        elementoOrigen = foto.closest("a, button") || foto;
        elementoOrigen.focus({ preventScroll: true });

        mostrarFoto(indice);

        overflowAnterior = document.body.style.overflow;
        visor.showModal();
        document.body.style.overflow = "hidden";
    }

    galerias.forEach(function (galeria) {
        const fotos = galeria.querySelectorAll(".tarjeta-contenido img");

        fotos.forEach(function (foto) {
            foto.classList.add("foto-ampliable");

            // Las fotos sin enlace también funcionan con el teclado.
            if (!foto.closest("a, button")) {
                foto.tabIndex = 0;
                foto.setAttribute("role", "button");
                foto.setAttribute(
                    "aria-label",
                    "Ampliar: " + (foto.alt || "fotografía")
                );

                foto.addEventListener("keydown", function (evento) {
                    if (evento.key === "Enter" || evento.key === " ") {
                        evento.preventDefault();
                        abrirFoto(foto, galeria);
                    }
                });
            }
        });

        galeria.addEventListener("click", function (evento) {
            const foto = evento.target.closest(".tarjeta-contenido img");

            if (!foto || !galeria.contains(foto)) {
                return;
            }

            // Evita abrir el modal antiguo mediante #foto1.
            evento.preventDefault();
            abrirFoto(foto, galeria);
        });

        // Permite abrir con Enter el enlace de la primera foto.
        galeria.addEventListener("keydown", function (evento) {
            const enlace = evento.target.closest(".tarjeta-contenido a");

            if (evento.key !== "Enter" || !enlace) {
                return;
            }

            const foto = enlace.querySelector("img");

            if (foto) {
                evento.preventDefault();
                abrirFoto(foto, galeria);
            }
        });
    });

    cerrar.addEventListener("click", function () {
        visor.close();
    });

    anterior.addEventListener("click", function () {
        mostrarFoto(indiceActual - 1);
    });

    siguiente.addEventListener("click", function () {
        mostrarFoto(indiceActual + 1);
    });

    visor.addEventListener("keydown", function (evento) {
        if (evento.key === "ArrowLeft") {
            evento.preventDefault();
            mostrarFoto(indiceActual - 1);
        }

        if (evento.key === "ArrowRight") {
            evento.preventDefault();
            mostrarFoto(indiceActual + 1);
        }
    });

    // Cerrar al pulsar en el fondo, fuera del visor.
    let pulsacionEnFondo = false;

    visor.addEventListener("pointerdown", function (evento) {
        pulsacionEnFondo = estaFuera(evento);
    });

    visor.addEventListener("click", function (evento) {
        if (pulsacionEnFondo && estaFuera(evento)) {
            visor.close();
        }

        pulsacionEnFondo = false;
    });

    function estaFuera(evento) {
        const limites = visor.getBoundingClientRect();

        return evento.target === visor && (
            evento.clientX < limites.left ||
            evento.clientX > limites.right ||
            evento.clientY < limites.top ||
            evento.clientY > limites.bottom
        );
    }

    // Escape cierra el dialog automáticamente.
    visor.addEventListener("close", function () {
        document.body.style.overflow = overflowAnterior;

        if (elementoOrigen && elementoOrigen.isConnected) {
            elementoOrigen.focus({ preventScroll: true });
        }

        imagenAmpliada.removeAttribute("src");
    });
}

/* INICIO GENERAL */
function iniciarPagina() {
    iniciarGaleria();
    iniciarVisorFotos();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciarPagina);
} else {
    iniciarPagina();
}
// Distribuir las fotos por filas según sus proporciones.
document.querySelectorAll(".grid-galeria-fotos").forEach(function (galeria) {
    const pantallaMediana = window.matchMedia("(max-width: 1000px)");
    let cuadroPendiente = null;

    function acomodarFotos() {
        cuadroPendiente = null;
        const columnas = pantallaMediana.matches ? 2 : 3;
        const tarjetas = Array.from(galeria.children).filter(
            tarjeta => tarjeta.matches(".tarjeta-comunidad:not([hidden])")
        );

        for (let inicio = 0; inicio < tarjetas.length; inicio += columnas) {
            const fila = tarjetas.slice(inicio, inicio + columnas);
            const proporciones = fila.map(function (tarjeta) {
                const foto = tarjeta.querySelector(".tarjeta-contenido img");
                if (foto && foto.naturalWidth && foto.naturalHeight) {
                    return foto.naturalWidth / foto.naturalHeight;
                }
                return 4 / 3;
            });

            const espaciosLibres = columnas - fila.length;
            const total = proporciones.reduce((suma, valor) => suma + valor, 0)
                + espaciosLibres * (4 / 3);

            fila.forEach(function (tarjeta, indice) {
                tarjeta.style.setProperty("--porcion-fila", proporciones[indice] / total);
            });
        }
    }

    function programarAcomodo() {
        if (cuadroPendiente === null) {
            cuadroPendiente = requestAnimationFrame(acomodarFotos);
        }
    }

    galeria.addEventListener("load", programarAcomodo, true);
    pantallaMediana.addEventListener("change", programarAcomodo);

    const cambios = new MutationObserver(programarAcomodo);
    cambios.observe(galeria, {
        attributes: true,
        attributeFilter: ["hidden"],
        childList: true,
        subtree: true
    });

    acomodarFotos();
});
