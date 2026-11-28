CUÁNDO PEDALEAMOS
Equipo: Florencia Larrain, Sebastián Zúñiga y Vicente Hoffman.
Destino autorizado: github.com/Florencialarrain/EnjambreAgentes-U2, carpeta examen.

ABRIR
Abrir index.html con Live Server en Visual Studio Code.
Mantener index.html, sketch.js, fuentes.js y mapa-ruta-recortado.png juntos.
Requiere internet para p5.js y las dos consultas de Open-Meteo.
En p5.js Web Editor, agregar esos mismos archivos y subir el PNG.
No pegar sketch.js solo: fuentes.js debe cargarse antes.

CLASES Y AUTORÍA
fuentes.js es el archivo original del profesor, sin modificaciones.
La adaptación usa funciones, objetos, arreglos, for, if, map y constrain.
El selector y la imagen son funciones adicionales de p5.js.
Se utilizó IA en ideas, adaptación, pruebas y redacción. El equipo debe
comprender el código y registrar los aportes reales en su historial.

PRUEBAS
S alterna ambas fuentes reales/simuladas. C provoca falta de clima.
A provoca falta de aire. Volver a pulsar restaura. P imprime rangos; R reinicia.
Fuera del selector, pulsar las teclas con el foco en la página.
Para una petición fallida real cambiar probarFallaDeRed a 'clima' o 'aire'
y recargar. Esperar más de 20 segundos. Para restaurar usar '' y recargar.

ARCHIVOS DE ENTREGA
Informe-editable-con-enlaces.docx: seis páginas y capturas aparte;
Times New Roman 12 e interlineado 1,5. Aún tiene registros del equipo por completar.
evidencia/: capturas reales de funcionamiento y fallas.
GUIA-PRESENTACION.txt: ensayo de siete minutos y defensa.
PRUEBA-CON-GONZALO.txt: registro de uso por completar con sus respuestas.
CIERRE-PENDIENTE.txt: lo que todavía falta antes de presentar.

FUENTES
Clima: api.open-meteo.com/v1/forecast.
Aire: air-quality-api.open-meteo.com/v1/air-quality.
Se actualizan cada 60 minutos. Más de 120 minutos desde última respuesta:
dato viejo. Sin primera respuesta útil tras 20 segundos: sin datos.
Datos modelados del punto aproximado -33.35, -70.52. Confirmar ubicación.
No hay tráfico en vivo. Las franjas son de prueba y el mapa es estático.

PUBLICACIÓN
Carpeta: https://github.com/Florencialarrain/EnjambreAgentes-U2/tree/main/examen
Versión: https://github.com/Florencialarrain/EnjambreAgentes-U2/releases/tag/examen
