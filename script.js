document.addEventListener("DOMContentLoaded", () => {
    // 1. Mensaje de consola
    console.log("🔥 House of Shaver Web cargada con animaciones optimizadas para móviles.");

    // 2. Control de Header al hacer Scroll (Reducción suave y elegante)
    const header = document.querySelector("header");
    window.addEventListener("scroll", () => {
        if (window.scrollY > 30) {
            // Valores ligeramente más compactos para cuidar pantallas móviles
            header.style.padding = "8px 5%";
            header.style.backgroundColor = "rgba(10, 10, 10, 0.95)";
            header.style.boxShadow = "0 10px 30px rgba(0, 0, 0, 0.8)";
        } else {
            header.style.padding = "15px 5%";
            header.style.backgroundColor = "rgba(10, 10, 10, 0.80)";
            header.style.boxShadow = "none";
        }
    }, { passive: true }); // passive: true mejora el rendimiento del scroll en celulares

    // 3. Resaltar enlace activo en el menú según la sección actual
    const sections = document.querySelectorAll("section");
    const navLinks = document.querySelectorAll("nav a");

    window.addEventListener("scroll", () => {
        let current = "";
        sections.forEach((section) => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.pageYOffset >= sectionTop - 180) {
                current = section.getAttribute("id");
            }
        });

        navLinks.forEach((link) => {
            link.classList.remove("active");
            if (link.getAttribute("href") === `#${current}`) {
                link.classList.add("active");
            }
        });
    }, { passive: true });

    // 4. --- EFECTO REVEAL DINÁMICO ---
    const elementosReveal = document.querySelectorAll('.reveal');
    
    const opcionesObserver = {
        root: null,
        threshold: 0.08, // Rápida activación en móviles
        rootMargin: "0px 0px -40px 0px"
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target); // Libera memoria CPU
            }
        });
    }, opcionesObserver);

    elementosReveal.forEach(elemento => {
        observer.observe(elemento);
    });

    // 5. --- EFECTO PARALLAX OPTIMIZADO EN HERO ---
    const heroContent = document.querySelector('.hero-content');
    window.addEventListener('scroll', () => {
        let scrollValue = window.scrollY;
        if (scrollValue < window.innerHeight) {
            heroContent.style.transform = `translate3d(0, ${scrollValue * 0.15}px, 0)`;
            heroContent.style.opacity = 1 - (scrollValue / (window.innerHeight * 0.7));
        }
    }, { passive: true });
});

// ==========================================================================
// Widget de Cotización Interactivo (Inteligente con Detección de Combo)
// ==========================================================================
const checkboxes = document.querySelectorAll('.servicio-check');
const totalSpan = document.getElementById('precio-total');
const btnAgendar = document.getElementById('btn-agendar-cotizacion');
const mensajeAhorro = document.getElementById('mensaje-ahorro');

function calcularTotal() {
    let total = 0;
    let serviciosSeleccionados = [];
    let seleccionadosIds = [];

    checkboxes.forEach(checkbox => {
        if (checkbox.checked) {
            seleccionadosIds.push(checkbox.dataset.id);
            total += parseInt(checkbox.dataset.precio);
            serviciosSeleccionados.push(checkbox.dataset.nombre);
        }
    });

    // LÓGICA INTELIGENTE: Si selecciona Corte y Barba por separado, se transforma en Combo
    const tieneCorte = seleccionadosIds.includes('corte');
    const tieneBarba = seleccionadosIds.includes('barba');
    const tieneCombo = seleccionadosIds.includes('combo');

    if (tieneCorte && tieneBarba && !tieneCombo) {
        total = 15000; // Precio especial de Combo
        mensajeAhorro.style.display = 'block';
        serviciosSeleccionados = ["Combo House of Shaver (Corte + Barba)"];
    } else {
        mensajeAhorro.style.display = 'none';
    }

    // Si selecciona Combo + cualquiera de los otros individuales, desmarcamos los individuales para evitar cobros redundantes
    if (tieneCombo && (tieneCorte || tieneBarba)) {
        checkboxes.forEach(cb => {
            if (cb.dataset.id === 'corte' || cb.dataset.id === 'barba') {
                cb.checked = false;
            }
        });
        // Volvemos a calcular con los checks limpios
        return calcularTotal();
    }

    // Formatear precio (es-CL)
    totalSpan.textContent = `$${total.toLocaleString('es-CL')}`;

    if (total > 0) {
        btnAgendar.style.display = 'inline-block';
        const mensaje = encodeURIComponent(`Hola, me gustaría agendar una hora para: ${serviciosSeleccionados.join(' + ')}. Total estimado: $${total.toLocaleString('es-CL')}`);
        btnAgendar.setAttribute('href', `https://wa.me/56930843622?text=${mensaje}`);
    } else {
        btnAgendar.style.display = 'none';
        btnAgendar.removeAttribute('href');
    }
}

checkboxes.forEach(checkbox => {
    checkbox.addEventListener('change', calcularTotal);
});

// ==========================================================================
// Widget de Estado Abierto/Cerrado (En tiempo real)
// ==========================================================================
function actualizarEstadoBarberia() {
    const estadoWidget = document.getElementById('estado-local');
    if (!estadoWidget) return;

    const options = { timeZone: 'America/Santiago', hour: 'numeric', minute: 'numeric', hour12: false, weekday: 'long' };
    const formatter = new Intl.DateTimeFormat('es-CL', options);
    const partes = formatter.formatToParts(new Date());

    let hora = 0;
    let dia = '';

    partes.forEach(part => {
        if (part.type === 'hour') hora = parseInt(part.value);
        if (part.type === 'weekday') dia = part.value.toLowerCase();
    });

    const diasAbiertos = ['martes', 'miércoles', 'miercoles', 'jueves', 'viernes', 'sábado', 'sabado', 'domingo'];
    const esDiaAbierto = diasAbiertos.includes(dia);
    const esHoraAbierta = (hora >= 10 && hora < 20);

    if (esDiaAbierto && esHoraAbierta) {
        estadoWidget.innerHTML = `<span class="badge-abierto">🟢 Abierto Ahora</span>`;
    } else {
        estadoWidget.innerHTML = `<span class="badge-cerrado">🔴 Cerrado por ahora</span>`;
    }
}
actualizarEstadoBarberia();
setInterval(actualizarEstadoBarberia, 60000);