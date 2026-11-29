// Para Gonzalo: decidir cuándo salir de Calera de Tango y pedalear en El Durazno.
// Dos fuentes de internet: pronóstico meteorológico y pronóstico de aire de Open-Meteo.
// Consulta cada 60 minutos; son modelos, no sensores del parque.
// Adaptación con apoyo de IA sobre fuentes.js del profesor, conservado sin cambios.
// El mapa es una imagen de referencia y el tráfico es un aviso por horario.

// Imagen de Google Maps aportada por la usuaria. Es estática, no tráfico en vivo.
let mapaRuta;
function preload() {
  mapaRuta = loadImage('mapa-ruta-recortado.png');
}

// PASO 8 — UV y recorrido. Aviso de tráfico por horario, NO en vivo.
// Horarios de prueba SIN validar para esta ruta. Se muestran explícitamente.
let avisoHorarioActivado = true;
let esDiaLaboral = false; // Se calcula con la fecha de la salida.
let uvManana = null;
let uvTarde = null;

function avisoTrafico(horaSalida) {
  if (!avisoHorarioActivado) return 'Consulta el tráfico antes de salir.';
  let horaPunta = esDiaLaboral && ((horaSalida >= 6 && horaSalida < 9) ||
    (horaSalida >= 17 && horaSalida < 20));
  if (horaPunta) return 'Podrías encontrar más tráfico a esta hora.';
  return 'A esta hora no tenemos un aviso de tráfico.';
}

// PASO 7 — calibración visual según U3 clases 1 y 5.
// Rangos provisionales: el grupo debe medir y justificar su elección.
let minimoTemperatura = 0;
let maximoTemperatura = 40;
let minimoAire = 0;
let maximoAire = 200;
let temperaturaMinVista = Infinity;
let temperaturaMaxVista = -Infinity;
let aireMinVisto = Infinity;
let aireMaxVisto = -Infinity;

function calibrar(valor, minimo, maximo) {
  if (valor === null) return null;
  let senal = map(valor, minimo, maximo, 0, 1);
  return constrain(senal, 0, 1);
}
function medirTemperatura(valor) {
  if (valor === null) return;
  if (valor < temperaturaMinVista) temperaturaMinVista = valor;
  if (valor > temperaturaMaxVista) temperaturaMaxVista = valor;
}
function medirAire(valor) {
  if (valor === null) return;
  if (valor < aireMinVisto) aireMinVisto = valor;
  if (valor > aireMaxVisto) aireMaxVisto = valor;
}
function dibujarBarra(x, y, senal, etiqueta) {
  noStroke(); fill(225); rect(x, y, 264, 12);
  if (senal !== null) {
    fill(65, 125, 90); rect(x, y, 264 * senal, 12);
  }
  fill(70); textSize(12); text(etiqueta, x, y + 29);
}

// PASO 3 — comparación con variables y condiciones if.
// Datos simulados. Adaptación del equipo con apoyo de IA.
let fallaClima = false;
let fallaAire = false;
let usarClimaSimulado = false;
let usarAireSimulado = false;
let direccionAire = 'https://air-quality-api.open-meteo.com/v1/air-quality' +
  '?latitude=-33.35&longitude=-70.52' +
  '&hourly=us_aqi,uv_index&timezone=America%2FSantiago&forecast_days=5';
// PASO 9 — próximo día, usando la fecha del computador al abrir la página.
function fechaEnDias(cantidad) {
  let salida = new Date();
  salida.setDate(salida.getDate() + cantidad);
  let mes = String(salida.getMonth() + 1).padStart(2, '0');
  let dia = String(salida.getDate()).padStart(2, '0');
  return salida.getFullYear() + '-' + mes + '-' + dia;
}
let fecha = fechaEnDias(1);
let selectorFecha;
let primeraFecha = fechaEnDias(1);
let ultimaFecha = fechaEnDias(4);
let diaSemana = new Date(fecha + 'T12:00:00').getDay();
esDiaLaboral = diaSemana >= 1 && diaSemana <= 5;

// Punto aproximado del sector de El Durazno: falta confirmar ubicación exacta.
let probarFallaDeRed = ''; // '' normal; 'clima' o 'aire' provoca una petición fallida.
let direccionClima = 'https://api.open-meteo.com/v1/forecast' +
  '?latitude=-33.35&longitude=-70.52' +
  '&hourly=temperature_2m,precipitation&timezone=America%2FSantiago&forecast_days=5';
if (probarFallaDeRed === 'clima') direccionClima = 'fuente-inexistente.json';
if (probarFallaDeRed === 'aire') direccionAire = 'fuente-inexistente.json';
let limiteCalor = 25;
let temperaturaManana = 20;
let temperaturaTarde = 27;
let lluviaManana = 0;
let lluviaTarde = 0;
let aireManana = 45;
let aireTarde = 75;

// Primero lluvia/calor; si ambos cumplen, comparar el índice de aire.
// Sebastián: el calor y la lluvia deciden primero y el aire solo desempata.
// Así una franja con 25 °C o más, o con lluvia, nunca gana por tener mejor aire.
// Descarté sumar un puntaje con las tres variables: podía recomendar una franja que Gonzalo no aceptaría.
function compararHorarios() {
  if (temperaturaManana === null || temperaturaTarde === null ||
      lluviaManana === null || lluviaTarde === null ||
      aireManana === null || aireTarde === null) {
    return 'Comparación incompleta: falta información.';
  }
  let mananaCumple = temperaturaManana < limiteCalor && lluviaManana === 0;
  let tardeCumple = temperaturaTarde < limiteCalor && lluviaTarde === 0;
  if (mananaCumple && !tardeCumple) {
    return 'Conviene la mañana: bajo 25 °C y sin lluvia prevista. La tarde no cumple.';
  }
  if (tardeCumple && !mananaCumple) {
    return 'Conviene la tarde: bajo 25 °C y sin lluvia prevista. La mañana no cumple.';
  }
  if (!mananaCumple && !tardeCumple) {
    return 'Ninguno cumple: revisa el calor y la lluvia de ambas opciones.';
  }
  if (aireManana < aireTarde) {
    return 'Ambos cumplen; la mañana tiene menor índice de contaminación.';
  }
  if (aireTarde < aireManana) {
    return 'Ambos cumplen; la tarde tiene menor índice de contaminación.';
  }
  return 'Ambos cumplen y tienen el mismo índice de aire.';
}
function mostrarValor(valor, unidad) {
  if (valor === null) return 'sin datos';
  return valor + ' ' + unidad;
}

// Adaptación con apoyo de IA: dibujo básico y funciones de p5.js.
// Consultamos clima y aire con el archivo fuentes.js del profesor.

// PASO 10 — elegir una fecha dentro de los próximos cuatro días.
function cambiarFecha() {
  let elegida = selectorFecha.value();
  if (elegida < primeraFecha || elegida > ultimaFecha) {
    selectorFecha.value(fecha);
    return;
  }
  fecha = elegida;
  diaSemana = new Date(fecha + 'T12:00:00').getDay();
  esDiaLaboral = diaSemana >= 1 && diaSemana <= 5;
}

function setup() {
  selectorFecha = createInput(fecha, 'date');
  selectorFecha.id('fecha-salida');
  selectorFecha.parent('control-fecha');
  selectorFecha.attribute('min', primeraFecha);
  selectorFecha.attribute('max', ultimaFecha);
  selectorFecha.changed(cambiarFecha);
  createCanvas(680, 1640);
  textFont('Arial');
  cargarFuente('clima', direccionClima, 60);
  cargarFuente('aire', direccionAire, 60);
}

// La pieza del profesor conserva la última respuesta buena.
function estadoClima() {
  if (fallaClima) return 'sin datos: prueba de falla';
  if (usarClimaSimulado) return 'simulado';
  let edad = segundosSinDatos('clima');
  if (edad === Infinity) {
    if (millis() < 20000) return 'esperando respuesta';
    return 'sin datos';
  }
  if (edad > 120 * 60) return 'dato viejo';
  return 'al día';
}

// Lee el mayor valor de una franja recorriendo el arreglo de horas.
function leerMaximoClima(variable, horas) {
  if (estadoClima() !== 'al día') return null;
  let d = datosDe('clima');
  if (d === null || !d.hourly || !Array.isArray(d.hourly.time)) return null;
  if (!Array.isArray(d.hourly[variable])) return null;
  let mayor = null;
  for (let h = 0; h < horas.length; h++) {
    let hora = horas[h];
    if (hora < 10) hora = '0' + hora;
    let buscada = fecha + 'T' + hora + ':00';
    let encontrado = false;
    for (let i = 0; i < d.hourly.time.length; i++) {
      if (d.hourly.time[i] === buscada) {
        let valor = d.hourly[variable][i];
        if (typeof valor !== 'number' || !Number.isFinite(valor)) return null;
        if (mayor === null || valor > mayor) mayor = valor;
        if (variable === 'temperature_2m') medirTemperatura(valor);
        encontrado = true;
      }
    }
    if (!encontrado) return null;
  }
  return mayor;
}
function actualizarClima() {
  if (fallaClima) {
    temperaturaManana = null;
    temperaturaTarde = null;
    lluviaManana = null;
    lluviaTarde = null;
    return;
  }
  if (usarClimaSimulado) {
    temperaturaManana = 20;
    temperaturaTarde = 27;
    lluviaManana = 0;
    lluviaTarde = 0;
    return;
  }
  temperaturaManana = leerMaximoClima('temperature_2m', [7, 8, 9]);
  temperaturaTarde = leerMaximoClima('temperature_2m', [18, 19, 20]);
  lluviaManana = leerMaximoClima('precipitation', [7, 8, 9]);
  lluviaTarde = leerMaximoClima('precipitation', [18, 19, 20]);
}
function keyPressed() {
  if (key === 'p' || key === 'P') {
    console.log('Temperatura observada:', temperaturaMinVista, temperaturaMaxVista);
    console.log('Aire observado:', aireMinVisto, aireMaxVisto);
  }
  if (key === 'r' || key === 'R') {
    temperaturaMinVista = Infinity; temperaturaMaxVista = -Infinity;
    aireMinVisto = Infinity; aireMaxVisto = -Infinity;
  }
  if (key === 'c' || key === 'C') fallaClima = !fallaClima;
  if (key === 'a' || key === 'A') fallaAire = !fallaAire;
  if (key === 's' || key === 'S') {
    usarClimaSimulado = !usarClimaSimulado;
    usarAireSimulado = usarClimaSimulado;
  }
}

// Segunda fuente: mismo patrón de estado y lectura que usamos con el clima.
// Sebastián: el aire tiene su propio estado, separado del clima, para que si falla una fuente la otra siga mostrando sus datos.
// Dato viejo a los 120 minutos: el aire se consulta cada 60, así que se tolera una consulta perdida antes de dejar de usarlo.
// Descarté seguir mostrando el último valor aunque estuviera viejo: la recomendación podría basarse en un aire que ya no corresponde.
function estadoAire() {
  if (fallaAire) return 'sin datos: prueba de falla';
  if (usarAireSimulado) return 'simulado';
  let edad = segundosSinDatos('aire');
  if (edad === Infinity) {
    if (millis() < 20000) return 'esperando respuesta';
    return 'sin datos';
  }
  if (edad > 120 * 60) return 'dato viejo';
  return 'al día';
}
function leerMaximoAire(variable, horas) {
  if (estadoAire() !== 'al día') return null;
  let d = datosDe('aire');
  if (d === null || !d.hourly || !Array.isArray(d.hourly.time)) return null;
  if (!Array.isArray(d.hourly[variable])) return null;
  let mayor = null;
  for (let h = 0; h < horas.length; h++) {
    let hora = horas[h];
    if (hora < 10) hora = '0' + hora;
    let buscada = fecha + 'T' + hora + ':00';
    let encontrado = false;
    for (let i = 0; i < d.hourly.time.length; i++) {
      if (d.hourly.time[i] === buscada) {
        let valor = d.hourly[variable][i];
        if (typeof valor !== 'number' || !Number.isFinite(valor)) return null;
        if (mayor === null || valor > mayor) mayor = valor;
        if (variable === 'us_aqi') medirAire(valor);
        encontrado = true;
      }
    }
    if (!encontrado) return null;
  }
  return mayor;
}
function actualizarAire() {
  if (fallaAire) {
    aireManana = null;
    aireTarde = null;
    uvManana = null; uvTarde = null;
    return;
  }
  if (usarAireSimulado) {
    aireManana = 45;
    aireTarde = 75;
    uvManana = 2; uvTarde = 3;
    return;
  }
  aireManana = leerMaximoAire('us_aqi', [7, 8, 9]);
  uvManana = leerMaximoAire('uv_index', [7, 8, 9]);
  aireTarde = leerMaximoAire('us_aqi', [18, 19, 20]);
  uvTarde = leerMaximoAire('uv_index', [18, 19, 20]);
}

// Una función dibuja las dos tarjetas usando distintos argumentos.
function dibujarTarjeta(x, titulo, horario, salida, temperatura, lluvia, aire, uv, horaSalida, senalClima, senalAire) {
  fill(255);
  stroke(185, 200, 185);
  rect(x, 135, 300, 470, 10);
  noStroke();
  fill(25, 55, 40);
  textSize(22);
  text(titulo, x + 18, 173);
  textSize(17);
  text(horario, x + 18, 207);
  text('Salir de casa: ' + salida, x + 18, 242);
  text('Máxima: ' + mostrarValor(temperatura, '°C'), x + 18, 282);
  text('Máxima lluvia/hora: ' + mostrarValor(lluvia, 'mm'), x + 18, 315);
  text('Aire: ' + mostrarValor(aire, 'US AQI'), x + 18, 348);
  textSize(13);
  dibujarBarra(x + 18, 372, senalClima, 'Más frío                         Más calor · 0–40 °C');
  dibujarBarra(x + 18, 424, senalAire, 'Menor índice                  Mayor índice · 0–200');
  textSize(14); text('UV máximo: ' + mostrarValor(uv, ''), x + 18, 480);
  textSize(12); text('Escalas visuales de referencia', x + 18, 507);
  fill(255, 240, 205); rect(x + 12, 522, 276, 68, 7); fill(65);
  text(avisoTrafico(horaSalida), x + 20, 530, 260, 36);
  text('Solo por horario. No es tráfico en vivo.', x + 20, 578);
}

// Cada lectura entrega señales entre 0 y 1; null conserva la ausencia de datos.
// Vicente: escalas fijas de 0 a 40 °C y de 0 a 200 US AQI para poder comparar las barras entre días.
// Descarté escalar con los valores del día: la barra cambiaría cada día.
function leerClimaCalibrado() {
  actualizarClima();
  return {
    manana: calibrar(temperaturaManana, minimoTemperatura, maximoTemperatura),
    tarde: calibrar(temperaturaTarde, minimoTemperatura, maximoTemperatura)
  };
}
function leerAireCalibrado() {
  actualizarAire();
  return {
    manana: calibrar(aireManana, minimoAire, maximoAire),
    tarde: calibrar(aireTarde, minimoAire, maximoAire)
  };
}
function draw() {
  let climaCalibrado = leerClimaCalibrado();
  let aireCalibrado = leerAireCalibrado();
  background(245, 243, 235);
  noStroke();
  fill(25, 55, 40);
  textSize(30);
  text('¿Cuándo pedaleamos?', 25, 48);
  textSize(17);
  text('Gonzalo · El Durazno', 25, 80);
  textSize(14);
  text('Clima: ' + estadoClima() + ' · Aire: ' + estadoAire() + '', 25, 108);
  dibujarTarjeta(25, 'Mañana', '07:00–09:00', '06:00', temperaturaManana, lluviaManana, aireManana, uvManana, 6, climaCalibrado.manana, aireCalibrado.manana);
  dibujarTarjeta(355, 'Tarde', '18:00–20:00', '17:00', temperaturaTarde, lluviaTarde, aireTarde, uvTarde, 17, climaCalibrado.tarde, aireCalibrado.tarde);
  fill(220, 233, 216);
  rect(25, 625, 630, 85, 10);
  fill(25, 55, 40);
  textSize(16);
  text(compararHorarios(), 43, 640, 590, 64);
  textSize(13);
  text('Día de salida: ' + fecha, 25, 739);
  text('Comparamos el calor, la lluvia y el aire. UV solo informativo.', 25, 764);
  text('La recomendación puede cambiar si cambia el pronóstico.', 25, 789);
  textSize(20); text('Tu recorrido', 25, 835);
  // Mantener la proporción: no estirar ni recortar el recorrido.
  let anchoMapa = 300;
  let altoMapa = anchoMapa * mapaRuta.height / mapaRuta.width;
  image(mapaRuta, 190, 855, anchoMapa, altoMapa);
  textSize(13); fill(25, 55, 40);
  text('Captura de Google Maps aportada por la usuaria. Imagen de referencia.', 25, 1488);
  text('Los tiempos, distancias y colores son los de la captura; no se actualizan.', 25, 1513);
  text('Consulta la ruta actual en el enlace de Google Maps.', 25, 1538);
  text('Avisos de prueba: lunes a viernes, 06–09 y 17–20 h. Falta validarlos.', 25, 1564);
  text('No estamos viendo el tráfico real. Revísalo en Google Maps antes de salir.', 25, 1588);
  text('Pronóstico modelado · Punto aproximado del sector · Lluvia: máximo por hora.', 25, 1610);

}
