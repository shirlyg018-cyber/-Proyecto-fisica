/**
 * ╔══════════════════════════════════════════════════════════════╗
 * ║  script.js — Calculadora de Ondas Electromagnéticas         ║
 * ║  Descripción: Lógica, cálculos físicos y gráfica            ║
 * ╚══════════════════════════════════════════════════════════════╝
 *
 * ESTRUCTURA DEL ARCHIVO:
 *   1.  Constantes físicas
 *   2.  Tabla del espectro electromagnético
 *   3.  Variable global del gráfico
 *   4.  Función principal: calcular()
 *   5.  Función: clasificarOnda()
 *   6.  Función: dibujarGrafica()
 *   7.  Función: formatearCientifico()
 *   8.  Función: formatearMetros()
 *   9.  Función: formatearSegundos()
 *  10.  Función auxiliar: toSuperscript()
 *  11.  Función auxiliar: actualizarTarjeta()
 *  12.  Función auxiliar: mostrarError()
 *  13.  Función: applyPreset()
 *  14.  Listener de teclado (tecla Enter)
 *  15.  Inicialización al cargar la página
 */


/* ══════════════════════════════════════════════════════════════
   1. CONSTANTES FÍSICAS
   ══════════════════════════════════════════════════════════════
   Se declaran con "const" porque NUNCA deben cambiar.
   Usar const protege contra cambios accidentales.
*/

// Velocidad de la luz en el vacío: 3 × 10⁸ m/s (valor aproximado).
// Valor exacto: 299 792 458 m/s — se usa 3e8 por simplicidad.
const C = 3e8;

// Número π (pi), disponible en Math.PI, pero lo guardamos
// en una constante local para escribir menos en las fórmulas.
const PI = Math.PI;


/* ══════════════════════════════════════════════════════════════
   2. TABLA DEL ESPECTRO ELECTROMAGNÉTICO
   ══════════════════════════════════════════════════════════════
   Un array (lista) de objetos. Cada objeto representa una
   región del espectro y contiene:
     minHz   → límite inferior de frecuencia (Hz)
     maxHz   → límite superior de frecuencia (Hz)
     nombre  → nombre oficial de esa región
     clase   → clase CSS que activa la barra de color correcta
     emoji   → icono decorativo
     efecto  → resumen de aplicaciones/efectos (1 línea)
     detalle → descripción extendida (párrafo completo)

   La función clasificarOnda() recorre este array con .find()
   para hallar a qué región pertenece la frecuencia ingresada.
*/
const ESPECTRO = [

  // ── Ondas de Radio ─────────────────────────────────────────
  // 0 Hz → 3 GHz (3 × 10⁹ Hz)
  // Mayor longitud de onda, menor energía del espectro.
  {
    minHz:   0,
    maxHz:   3e9,
    nombre:  "Ondas de Radio",
    clase:   "radio",
    emoji:   "📻",
    efecto:  "Comunicación a larga distancia (radio AM/FM, TV, WiFi, Bluetooth)",
    detalle: "Las ondas de radio son las de mayor longitud de onda. Se usan en " +
             "radiodifusión AM/FM, televisión, teléfonos móviles y radar. " +
             "Son inofensivas para el cuerpo humano a intensidades normales."
  },

  // ── Microondas ─────────────────────────────────────────────
  // 3 GHz → 300 GHz (3 × 10¹¹ Hz)
  // La frecuencia 2.45 GHz es la del horno microondas doméstico.
  {
    minHz:   3e9,
    maxHz:   3e11,
    nombre:  "Microondas",
    clase:   "micro",
    emoji:   "📡",
    efecto:  "Calentamiento de alimentos, telecomunicaciones satelitales, radar",
    detalle: "Las microondas excitan las moléculas de agua provocando calentamiento. " +
             "Se usan en hornos microondas (2.45 GHz), comunicaciones por satélite " +
             "y sistemas de radar meteorológico."
  },

  // ── Infrarrojo ─────────────────────────────────────────────
  // 300 GHz → 400 THz (4 × 10¹⁴ Hz)
  // El infrarrojo se percibe como calor en la piel.
  {
    minHz:   3e11,
    maxHz:   4e14,
    nombre:  "Infrarrojo (IR)",
    clase:   "ir",
    emoji:   "♨️",
    efecto:  "Calor radiante, visión nocturna, sensores de movimiento, control remoto",
    detalle: "El infrarrojo es percibido por la piel como calor. Tiene aplicaciones " +
             "en termografía médica, visión nocturna, controles remotos e " +
             "inspección de circuitos electrónicos."
  },

  // ── Luz Visible ────────────────────────────────────────────
  // 400 THz → 750 THz (4 × 10¹⁴ → 7.5 × 10¹⁴ Hz)
  // ÚNICA zona que el ojo humano puede detectar.
  // Va del violeta (~400 nm) al rojo (~700 nm).
  {
    minHz:   4e14,
    maxHz:   7.5e14,
    nombre:  "Luz Visible",
    clase:   "vis",
    emoji:   "👁️",
    efecto:  "Visión humana (violeta 380 nm → rojo 750 nm), fotosíntesis",
    detalle: "La única región del espectro visible para el ojo humano. " +
             "Va del violeta (~400 nm) al rojo (~700 nm). " +
             "Es la región de la fotosíntesis y la base de toda iluminación artificial."
  },

  // ── Ultravioleta (UV) ──────────────────────────────────────
  // 750 THz → 30 PHz (7.5 × 10¹⁴ → 3 × 10¹⁶ Hz)
  // Invisible, pero muy energético: puede dañar el ADN.
  {
    minHz:   7.5e14,
    maxHz:   3e16,
    nombre:  "Ultravioleta (UV)",
    clase:   "uv",
    emoji:   "☀️",
    efecto:  "Daño en el ADN, quemaduras solares, síntesis de vitamina D, esterilización",
    detalle: "El UV es invisible pero energético. Provoca quemaduras solares y " +
             "daño al ADN. Sin embargo, dosis controladas sintetizan vitamina D " +
             "y se usa en esterilización UV-C de superficies hospitalarias."
  },

  // ── Rayos X ────────────────────────────────────────────────
  // 30 PHz → 3 EHz (3 × 10¹⁶ → 3 × 10¹⁸ Hz)
  // Penetran tejidos blandos; absorbidos por huesos y metales.
  {
    minHz:   3e16,
    maxHz:   3e19,
    nombre:  "Rayos X",
    clase:   "xray",
    emoji:   "🩻",
    efecto:  "Penetración médica (radiografías), cristalografía, inspección industrial",
    detalle: "Los rayos X penetran tejidos blandos pero son absorbidos por huesos " +
             "y metales. Son fundamentales en diagnóstico médico (radiografías, " +
             "tomografías) y en análisis de materiales por cristalografía de rayos X."
  },

  // ── Rayos Gamma ────────────────────────────────────────────
  // > 3 EHz (> 3 × 10¹⁸ Hz)
  // Mayor energía del espectro; origen nuclear.
  // Infinity como límite superior significa "cualquier valor mayor".
  {
    minHz:   3e19,
    maxHz:   Infinity,
    nombre:  "Rayos Gamma (γ)",
    clase:   "gamma",
    emoji:   "☢️",
    efecto:  "Destrucción de tejido canceroso (radioterapia), esterilización industrial",
    detalle: "Los rayos gamma tienen la mayor energía del espectro. Provienen de " +
             "núcleos radiactivos. En medicina se usan en radioterapia oncológica " +
             "y en escáneres PET (Tomografía por Emisión de Positrones)."
  }

]; // fin del array ESPECTRO


/* ══════════════════════════════════════════════════════════════
   3. VARIABLE GLOBAL DEL GRÁFICO
   ══════════════════════════════════════════════════════════════
   Guardamos la instancia de Chart.js en esta variable para
   poder destruirla antes de crear una nueva.
   Si no la destruimos, los gráficos se superpondrían.
   Inicia como null porque aún no existe ningún gráfico.
*/
let waveChart = null;


/* ══════════════════════════════════════════════════════════════
   4. FUNCIÓN PRINCIPAL: calcular()
   ══════════════════════════════════════════════════════════════
   Es la función llamada por el botón "Calcular" (onclick en HTML)
   y también por la tecla Enter.

   Flujo de ejecución:
     1. Lee los valores de los inputs
     2. Valida que sean números positivos
     3. Aplica las fórmulas físicas
     4. Actualiza las tarjetas con los resultados
     5. Llama a clasificarOnda() para identificar el tipo
     6. Llama a dibujarGrafica() para mostrar la onda
*/
function calcular() {

  // ── Paso 1: Leer inputs ─────────────────────────────────────
  // parseFloat() convierte el texto del input a número decimal.
  // Si el campo está vacío, parseFloat devuelve NaN (Not a Number).
  const frecuencia = parseFloat(document.getElementById("frequency").value);
  const amplitud   = parseFloat(document.getElementById("amplitude").value);


  // ── Paso 2: Validación de datos ────────────────────────────
  // isNaN() verifica si el valor no es un número.
  // Verificamos también que sean positivos (> 0).

  // Validar frecuencia
  if (isNaN(frecuencia) || frecuencia <= 0) {
    // mostrarError() resalta el campo en rojo y lo enfoca
    mostrarError("frequency", "Frecuencia inválida");
    return;  // "return" detiene la función aquí (no continúa)
  }

  // Validar amplitud
  if (isNaN(amplitud) || amplitud <= 0) {
    mostrarError("amplitude", "Amplitud inválida");
    return;
  }


  // ── Paso 3: Fórmulas físicas ────────────────────────────────

  // LONGITUD DE ONDA (lambda)
  // λ = c / f
  // Resultado en metros (m).
  // Ejemplo: f=2.45 GHz → λ = 3×10⁸ / 2.45×10⁹ ≈ 0.122 m = 12.2 cm
  const longitudOnda = C / frecuencia;

  // PERÍODO (T)
  // T = 1 / f
  // Resultado en segundos (s).
  // Es el tiempo que tarda la onda en completar un ciclo.
  const periodo = 1 / frecuencia;

  // FRECUENCIA ANGULAR (omega)
  // ω = 2π · f
  // Resultado en radianes por segundo (rad/s).
  // Relaciona la frecuencia con el movimiento circular.
  const frecAngular = 2 * PI * frecuencia;

  // NÚMERO DE ONDA (k)
  // k = 2π / λ
  // Resultado en radianes por metro (rad/m).
  // Indica cuántos ciclos caben en un metro.
  const numeroOnda = (2 * PI) / longitudOnda;


  // ── Paso 4: Actualizar las tarjetas de resultados ───────────
  // actualizarTarjeta(id, texto) escribe el resultado en el DOM.
  // Los valores se pasan a funciones de formato para mostrarlos
  // en unidades legibles (nm, µm, ms, ns, etc.).

  actualizarTarjeta("out-lambda", formatearMetros(longitudOnda));
  actualizarTarjeta("out-period", formatearSegundos(periodo));
  actualizarTarjeta("out-omega",  formatearCientifico(frecAngular, "rad/s"));
  actualizarTarjeta("out-k",      formatearCientifico(numeroOnda,  "rad/m"));

  // Animación de entrada en las tarjetas (efecto escalonado).
  // querySelectorAll() retorna TODAS las tarjetas como una lista.
  // forEach recorre cada tarjeta con su índice (i = 0, 1, 2, 3).
  document.querySelectorAll(".result-card").forEach((card, i) => {
    card.classList.remove("animate", "lit"); // quitar clases previas
    void card.offsetWidth;  // forzar "reflow" del DOM para reiniciar la animación CSS
    // setTimeout agrega un retraso creciente (0ms, 60ms, 120ms, 180ms)
    // para que las tarjetas aparezcan una tras otra (efecto cascada).
    setTimeout(() => card.classList.add("animate", "lit"), i * 60);
  });


  // ── Paso 5: Clasificar el tipo de onda ─────────────────────
  clasificarOnda(frecuencia);


  // ── Paso 6: Dibujar la gráfica ─────────────────────────────
  dibujarGrafica(amplitud, longitudOnda, numeroOnda);

} // fin calcular()


/* ══════════════════════════════════════════════════════════════
   5. FUNCIÓN: clasificarOnda(f)
   ══════════════════════════════════════════════════════════════
   Recibe la frecuencia en Hz y busca en el array ESPECTRO
   cuál rango la contiene.

   Parámetros:
     f → frecuencia en Hz (número)

   Qué hace:
     1. Busca el tipo de onda con Array.find()
     2. Actualiza el nombre y descripción en el banner
     3. Activa visualmente la barra de color correcta
*/
function clasificarOnda(f) {

  // Array.find() recorre ESPECTRO y devuelve el PRIMER objeto
  // cuya condición (f >= minHz && f < maxHz) sea verdadera.
  // Si no encuentra ninguno, devuelve undefined.
  const tipo = ESPECTRO.find(e => f >= e.minHz && f < e.maxHz);

  // Si la frecuencia no encaja en ningún rango (caso muy raro)
  if (!tipo) {
    document.getElementById("type-name").textContent   = "Desconocido";
    document.getElementById("type-effect").textContent = "Frecuencia fuera del espectro clasificado.";
    return; // salir de la función
  }

  // Actualizar el nombre del tipo de onda con emoji
  // textContent asigna texto plano (sin HTML) al elemento
  document.getElementById("type-name").textContent   = `${tipo.emoji} ${tipo.nombre}`;

  // Actualizar la descripción de efectos
  document.getElementById("type-effect").textContent = `${tipo.efecto} — ${tipo.detalle}`;


  // Actualizar la barra visual del espectro:
  // 1. Quitar la clase "active" de TODAS las barras
  document.querySelectorAll(".spectrum-bar").forEach(bar => {
    bar.classList.remove("active");
  });

  // 2. Añadir "active" SOLO a la barra cuya clase coincide
  //    con tipo.clase (ej: "radio", "micro", "vis"…)
  //    La template literal crea el selector: ".spectrum-bar.radio"
  const barActiva = document.querySelector(`.spectrum-bar.${tipo.clase}`);
  if (barActiva) barActiva.classList.add("active");

} // fin clasificarOnda()


/* ══════════════════════════════════════════════════════════════
   6. FUNCIÓN: dibujarGrafica(A, lambda, k)
   ══════════════════════════════════════════════════════════════
   Dibuja la onda senoidal y(x) = A · sin(k·x) usando Chart.js.

   Parámetros:
     A      → amplitud (altura máxima de la onda)
     lambda → longitud de onda en metros (para definir el rango X)
     k      → número de onda en rad/m (para calcular los puntos)

   Proceso:
     1. Muestra el canvas y oculta el placeholder
     2. Destruye el gráfico anterior (si existe)
     3. Genera 300 puntos (x, y) de la función senoidal
     4. Crea el gráfico con configuración personalizada
*/
function dibujarGrafica(A, lambda, k) {

  // ── Paso 1: Mostrar canvas y ocultar placeholder ────────────
  // Estos dos elementos son opuestos: cuando uno se muestra, el otro se oculta.
  document.getElementById("waveChart").style.display        = "block";
  document.getElementById("chart-placeholder").style.display = "none";


  // ── Paso 2: Destruir gráfico anterior ──────────────────────
  // Si dibujamos sobre un Chart.js existente sin destruirlo,
  // los datos se superponen y la gráfica se corrompe.
  if (waveChart) {
    waveChart.destroy(); // libera el canvas y la memoria
    waveChart = null;    // marca la variable como "sin gráfico"
  }


  // ── Paso 3: Generar los puntos de la onda ──────────────────

  const PUNTOS = 300;   // número de puntos para suavizar la curva
  const CICLOS = 4;     // cuántas longitudes de onda mostrar en la gráfica

  // El eje X va desde 0 hasta 4λ (4 longitudes de onda)
  const xMax = CICLOS * lambda;

  const labels = []; // valores del eje X (posición en metros)
  const datos  = []; // valores del eje Y (amplitud en cada punto)

  // Bucle for: genera PUNTOS+1 valores equidistantes entre 0 y xMax
  for (let i = 0; i <= PUNTOS; i++) {
    // x: posición actual en metros
    // Se distribuye linealmente: 0, xMax/300, 2·xMax/300, …, xMax
    const x = (i / PUNTOS) * xMax;

    // y: amplitud en la posición x, según la ecuación de la onda:
    // y(x) = A · sin(k · x)
    // Math.sin() acepta el argumento en RADIANES (k·x ya está en rad)
    const y = A * Math.sin(k * x);

    labels.push(x); // añadir x a la lista de etiquetas del eje
    datos.push(y);  // añadir y a la lista de datos
  }


  // ── Paso 4: Crear el gráfico con Chart.js ──────────────────

  // Obtener el contexto 2D del canvas para que Chart.js dibuje en él
  const ctx = document.getElementById("waveChart").getContext("2d");

  // Gradiente vertical para el relleno bajo la curva:
  // azul translúcido arriba → completamente transparente abajo
  const gradiente = ctx.createLinearGradient(0, 0, 0, 280);
  gradiente.addColorStop(0,   "rgba(56, 189, 248, 0.2)");  // azul al 20%
  gradiente.addColorStop(0.5, "rgba(56, 189, 248, 0.05)"); // azul al 5%
  gradiente.addColorStop(1,   "rgba(56, 189, 248, 0)");    // transparente

  // Crear la instancia de Chart.js y guardarla en waveChart
  waveChart = new Chart(ctx, {

    type: "line",  // gráfico de línea (perfecto para funciones continuas)

    data: {
      labels: labels,       // valores del eje X
      datasets: [{
        label: "y(x) = A · sin(kx)",  // nombre de la serie (aparece en tooltip)
        data: datos,                  // valores del eje Y

        // Estilo de la línea
        borderColor: "#38bdf8",       // color de la línea (azul eléctrico)
        borderWidth: 2.5,             // grosor de la línea

        // Relleno bajo la curva con el gradiente definido arriba
        backgroundColor: gradiente,
        fill: true,

        // tension: 0.4 → la línea es una curva suave (no recta entre puntos)
        // tension: 0   → línea recta entre cada par de puntos
        tension: 0.4,

        pointRadius: 0,       // sin puntos en cada muestra (curva limpia)
        pointHoverRadius: 0   // sin puntos al hacer hover tampoco
      }]
    },

    options: {
      responsive: true,           // el gráfico se adapta al tamaño del canvas
      maintainAspectRatio: false, // NO mantiene la proporción original; ocupa todo el espacio

      animation: {
        duration: 600,             // duración de la animación al redibujar (ms)
        easing: "easeInOutQuart"   // curva de aceleración: suave al inicio y al final
      },

      interaction: {
        mode: "index",      // el tooltip aparece para todos los datasets en esa posición X
        intersect: false    // no requiere estar exactamente sobre la línea
      },

      plugins: {
        // Ocultar la leyenda (el "label" del dataset) para un diseño más limpio
        legend: { display: false },

        // Personalización del tooltip (cuadro que aparece al hacer hover)
        tooltip: {
          backgroundColor: "#0d1220",              // fondo oscuro del tooltip
          borderColor: "rgba(56,189,248,0.3)",     // borde azul translúcido
          borderWidth: 1,
          titleColor: "#38bdf8",                   // color del título (azul)
          bodyColor: "#e2e8f0",                    // color del cuerpo (blanco)
          titleFont: { family: "'Space Mono', monospace", size: 11 },
          bodyFont:  { family: "'Space Mono', monospace", size: 11 },
          callbacks: {
            // Personalizar el texto del título del tooltip
            // items[0].parsed.x contiene el valor X en el punto del cursor
            title: items => `x = ${formatearCientifico(items[0].parsed.x, "m")}`,
            // Personalizar el texto del cuerpo del tooltip
            label:  item => ` y = ${item.parsed.y.toFixed(4)}`
          }
        }
      },

      scales: {
        // ── Eje X (horizontal): posición en metros ──────────
        x: {
          type: "linear",  // escala numérica continua (no categórica)
          title: {
            display: true,
            text: "Distancia (m)",
            color: "#64748b",
            font: { family: "'Space Mono', monospace", size: 11 }
          },
          ticks: {
            color: "#64748b",
            maxTicksLimit: 8,   // máximo 8 marcas en el eje para no saturarlo
            font: { family: "'Space Mono', monospace", size: 10 },
            // callback formatea cada marca del eje en notación científica
            callback: val => formatearCientifico(val, "")
          },
          grid: {
            color: "rgba(99,179,237,0.06)",  // líneas de cuadrícula muy tenues
            drawBorder: false                // sin borde exterior del área de gráfica
          }
        },

        // ── Eje Y (vertical): amplitud ──────────────────────
        y: {
          title: {
            display: true,
            text: "Amplitud",
            color: "#64748b",
            font: { family: "'Space Mono', monospace", size: 11 }
          },
          ticks: {
            color: "#64748b",
            font: { family: "'Space Mono', monospace", size: 10 }
          },
          grid: {
            color: "rgba(99,179,237,0.06)",
            drawBorder: false
          }
        }
      }

    } // fin options

  }); // fin new Chart()

} // fin dibujarGrafica()


/* ══════════════════════════════════════════════════════════════
   7. FUNCIÓN: formatearCientifico(valor, unidad)
   ══════════════════════════════════════════════════════════════
   Convierte un número a notación científica con superíndices Unicode.

   Parámetros:
     valor  → número a formatear (ej: 3e14)
     unidad → texto de la unidad (ej: "rad/s", "m")

   Retorna:
     String en forma "3.00 × 10¹⁴ rad/s"

   Cómo funciona:
     Math.log10(valor) → logaritmo base 10 del valor
     Math.floor()      → redondea hacia abajo (obtiene el exponente entero)
     Math.pow(10, exp) → 10 elevado al exponente
     valor / 10^exp    → la mantisa (número entre 1 y 9.999...)
     toFixed(2)        → redondea a 2 decimales
*/
function formatearCientifico(valor, unidad) {
  // Caso especial: si el valor es exactamente cero, retornar "0 unidad"
  if (valor === 0) return `0 ${unidad}`;

  // Calcular el exponente (ej: para 3×10¹⁴ → exp = 14)
  const exp = Math.floor(Math.log10(Math.abs(valor)));

  // Calcular la mantisa (ej: para 3×10¹⁴ → mantisa = 3.00)
  const mantisa = valor / Math.pow(10, exp);

  // Convertir el exponente a caracteres de superíndice Unicode
  const supStr = toSuperscript(exp);

  // Construir y retornar el string formateado
  // Template literal: `texto ${variable} texto`
  return `${mantisa.toFixed(2)} × 10${supStr} ${unidad}`.trim();
}


/* ══════════════════════════════════════════════════════════════
   8. FUNCIÓN: formatearMetros(m)
   ══════════════════════════════════════════════════════════════
   Convierte metros a la unidad más legible según la magnitud.

   Parámetros:
     m → longitud en metros (número)

   Retorna:
     String con la longitud en la unidad apropiada.

   Tabla de conversiones:
     ≥ 1000 m   → kilómetros (km)      ej: 3000 m = 3 km
     ≥ 1 m      → metros (m)           ej: 0.5 m
     ≥ 0.01 m   → centímetros (cm)     ej: 12.2 cm
     ≥ 1×10⁻³  → milímetros (mm)      ej: 3.5 mm
     ≥ 1×10⁻⁶  → micrómetros (µm)     ej: 0.7 µm
     ≥ 1×10⁻⁹  → nanómetros (nm)      ej: 550 nm  (luz visible)
     ≥ 1×10⁻¹² → picómetros (pm)      ej: 0.1 pm  (rayos X)
     resto      → notación científica
*/
function formatearMetros(m) {
  if (m >= 1e3)   return `${formatearCientifico(m, "")} km`;
  if (m >= 1)     return `${formatearCientifico(m, "m")}`;
  if (m >= 1e-2)  return `${(m * 100).toFixed(4)} cm`;
  if (m >= 1e-3)  return `${(m * 1e3).toFixed(4)} mm`;
  if (m >= 1e-6)  return `${(m * 1e6).toFixed(4)} µm`;
  if (m >= 1e-9)  return `${(m * 1e9).toFixed(4)} nm`;
  if (m >= 1e-12) return `${(m * 1e12).toFixed(4)} pm`;
  return formatearCientifico(m, "m");  // caso por defecto
}


/* ══════════════════════════════════════════════════════════════
   9. FUNCIÓN: formatearSegundos(s)
   ══════════════════════════════════════════════════════════════
   Convierte segundos a la unidad más legible según la magnitud.

   Parámetros:
     s → tiempo en segundos (número)

   Tabla de conversiones:
     ≥ 1 s       → segundos (s)          ej: radio AM ~1 µs pero visible OK
     ≥ 1×10⁻³   → milisegundos (ms)
     ≥ 1×10⁻⁶   → microsegundos (µs)
     ≥ 1×10⁻⁹   → nanosegundos (ns)
     ≥ 1×10⁻¹²  → picosegundos (ps)
     ≥ 1×10⁻¹⁵  → femtosegundos (fs)    ← rango de la luz visible
     resto       → notación científica
*/
function formatearSegundos(s) {
  if (s >= 1)     return `${s.toFixed(6)} s`;
  if (s >= 1e-3)  return `${(s * 1e3).toFixed(4)} ms`;
  if (s >= 1e-6)  return `${(s * 1e6).toFixed(4)} µs`;
  if (s >= 1e-9)  return `${(s * 1e9).toFixed(4)} ns`;
  if (s >= 1e-12) return `${(s * 1e12).toFixed(4)} ps`;
  if (s >= 1e-15) return `${(s * 1e15).toFixed(4)} fs`;
  return formatearCientifico(s, "s");  // caso por defecto
}


/* ══════════════════════════════════════════════════════════════
   10. FUNCIÓN AUXILIAR: toSuperscript(n)
   ══════════════════════════════════════════════════════════════
   Convierte un entero a su representación en superíndice Unicode.

   Parámetros:
     n → entero (puede ser negativo)

   Retorna:
     String con caracteres Unicode de superíndice.

   Ejemplo: toSuperscript(-14) → "⁻¹⁴"

   Cómo funciona:
     "sup" es un objeto diccionario: cada dígito/signo tiene
     su carácter Unicode equivalente.
     String(n).split("") descompone el número en caracteres.
     .map(c => sup[c] || c) reemplaza cada carácter; si no
     está en el diccionario, lo deja igual.
     .join("") une de nuevo los caracteres en un string.
*/
function toSuperscript(n) {
  const sup = {
    '-': '⁻',
    '0': '⁰', '1': '¹', '2': '²', '3': '³',
    '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷',
    '8': '⁸', '9': '⁹'
  };
  return String(n)
    .split("")           // "−14" → ["-", "1", "4"]
    .map(c => sup[c] || c) // cada carácter → su superíndice
    .join("");            // ["⁻", "¹", "⁴"] → "⁻¹⁴"
}


/* ══════════════════════════════════════════════════════════════
   11. FUNCIÓN AUXILIAR: actualizarTarjeta(id, texto)
   ══════════════════════════════════════════════════════════════
   Busca un elemento en el DOM por su id y actualiza su texto.

   Parámetros:
     id    → id del elemento HTML (ej: "out-lambda")
     texto → texto a escribir (ej: "12.24 cm")

   textContent sobreescribe cualquier texto previo del elemento.
   El if() evita errores si el elemento no existiera en el HTML.
*/
function actualizarTarjeta(id, texto) {
  const el = document.getElementById(id);
  if (el) el.textContent = texto;
}


/* ══════════════════════════════════════════════════════════════
   12. FUNCIÓN AUXILIAR: mostrarError(inputId, mensaje)
   ══════════════════════════════════════════════════════════════
   Resalta un campo de entrada en rojo cuando la validación falla.

   Parámetros:
     inputId → id del <input> que tiene el error
     mensaje → texto de error para la consola del desarrollador

   Comportamiento:
     1. Cambia el borde y sombra del input a rojo
     2. Enfoca el input (clic automático) para que el usuario
        vea cuál campo tiene el problema
     3. Después de 2 segundos (2000 ms), restaura el estilo normal
     4. console.warn() imprime el error en las DevTools del navegador
*/
function mostrarError(inputId, mensaje) {
  const input = document.getElementById(inputId);
  if (!input) return; // si el elemento no existe, no hacer nada

  // Aplicar estilos de error (rojo)
  input.style.borderColor = "#f87171";
  input.style.boxShadow   = "0 0 0 3px rgba(248,113,113,0.15)";

  // Enfocar el campo para que el usuario lo vea
  input.focus();

  // setTimeout(función, milisegundos): ejecuta la función después de 2s
  // La función flecha (arrow function) restaura los estilos originales
  setTimeout(() => {
    input.style.borderColor = "";  // cadena vacía → elimina el estilo inline
    input.style.boxShadow   = "";
  }, 2000);

  // Mensaje de advertencia en la consola del navegador (F12 → Console)
  console.warn("Calculadora de Ondas — Error de validación:", mensaje);
}


/* ══════════════════════════════════════════════════════════════
   13. FUNCIÓN: applyPreset(hz)
   ══════════════════════════════════════════════════════════════
   Carga una frecuencia predefinida en el campo de entrada
   y ejecuta el cálculo automáticamente.

   Parámetros:
     hz → frecuencia en Hertz (número, ej: 2.45e9 para microondas)

   Es llamada por los botones preset en el HTML:
     onclick="applyPreset(100e6)"

   Si el campo de amplitud está vacío, asigna 1 como valor por defecto.
*/
function applyPreset(hz) {
  // Escribir la frecuencia en el campo de entrada
  document.getElementById("frequency").value = hz;

  // Si la amplitud está vacía, poner 1 como valor por defecto
  if (!document.getElementById("amplitude").value) {
    document.getElementById("amplitude").value = 1;
  }

  // Disparar el cálculo automáticamente (el usuario no necesita clic adicional)
  calcular();
}


/* ══════════════════════════════════════════════════════════════
   14. LISTENER DE TECLADO (tecla Enter)
   ══════════════════════════════════════════════════════════════
   addEventListener escucha eventos sobre el documento completo.
   Cuando el usuario presiona una tecla, se dispara esta función.
   Si la tecla es Enter (e.key === "Enter"), se ejecuta calcular().

   Esto permite calcular sin usar el ratón, solo con el teclado:
   el usuario escribe la frecuencia → Tab → escribe la amplitud → Enter.
*/
document.addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    calcular();
  }
});


/* ══════════════════════════════════════════════════════════════
   15. INICIALIZACIÓN AL CARGAR LA PÁGINA
   ══════════════════════════════════════════════════════════════
   DOMContentLoaded es un evento que se dispara cuando el navegador
   termina de leer y construir el HTML completo (el DOM está listo).

   Aquí cargamos valores por defecto en los campos para que la
   aplicación tenga datos de ejemplo cuando el usuario llega por
   primera vez. El usuario puede cambiarlos antes de calcular.

   NO llamamos a calcular() automáticamente: esperamos que el
   usuario presione el botón para hacer el primer cálculo.
*/
document.addEventListener("DOMContentLoaded", function () {
  // Frecuencia por defecto: 2.45 GHz (microondas doméstico)
  // Es un ejemplo reconocible y educativo.
  document.getElementById("frequency").value = 2.45e9;

  // Amplitud por defecto: 1 (valor neutro, fácil de interpretar)
  document.getElementById("amplitude").value = 1;
});
