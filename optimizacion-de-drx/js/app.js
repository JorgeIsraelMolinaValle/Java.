// ==================================================
// .js De Mosli Tesis Molina Valle Jorge Israel. 
// ==================================================



// ==================================================
// Variables Globales.
// ==================================================
const logText = document.getElementById("logText"); 
    // Se busca en la página el espacio de texto para los mensajes del sistema y se guarda.
const ctx = document.getElementById("graficaDRX").getContext("2d");         
    // Se busca en la página el área de la gráfica y se prepara para poder dibujar en ella.
let estandarProcesado = null;     
    // Se prepara un espacio vacío para guardar los datos ya leídos del archivo estándar.
let muestraProcesada = null;      
    // Se prepara un espacio vacío para guardar los datos ya leídos del archivo de la muestra.
let datosActuales = null;
    // Se prepara un espacio vacío para guardar los datos que se están utilizando o viendo en este momento.
let datosPicos = null;
    // Se prepara un espacio vacío para guardar la información de los picos que se detecten.
let caracterizado = false;     
    // Se crea un indicador que inicia apagado, para saber si ya se procesó el archivo estándar.
let cuadriculaVisible = true;
    // Se crea un indicador que inicia encendido, para que la cuadrícula de la gráfica se muestre desde el principio.
let cuadriculaVisibleResiduos = true;
    // Se define una variable para recordar si la cuadrícula de residuos está activa.
let cuadriculaVisibleMetricas = true;
    // Se define una variable para recordar si la cuadrícula de métricas está activa.
let enMenuGraficas = false;
    // Se define una variable para saber si el menú de gráficas está actualmente abierto.
        

    
// ==================================================
// Video.
// ==================================================
const pantallacarga = document.getElementById("pantallacarga"); 
    // Se busca en la página la pantalla de inicio donde está el video y se guarda.
const app = document.getElementById("app"); 
    // Se busca en la página el contenedor principal de la aplicación y se guarda.
const video = document.getElementById("introVideo"); 
    // Se busca en la página el video de introducción y se guarda.
const botonomitir = document.getElementById("botonomitir"); 
    // Se busca en la página el botón para saltar el video y se guarda.
function mostrarApp() { 
    // Se crea un bloque de instrucciones para mostrar la aplicación principal.
    pantallacarga.style.display = "none"; 
        // Se oculta por completo la pantalla de inicio del video.
    app.removeAttribute("aria-hidden"); 
        // Se le indica al sistema que la aplicación principal ya está visible.
    log("Aplicación iniciada."); 
        // Se registra el mensaje de que la aplicación arrancó correctamente.
}
if (video) video.addEventListener("ended", mostrarApp);
    // Si el video existe, se configura para que al terminar de reproducirse por sí solo, muestre la aplicación.
if (botonomitir) botonomitir.addEventListener("click", () => { if (video) video.pause(); mostrarApp(); log("Usuario omitió el video."); });
    // Si el botón de saltar existe, se configura para que al hacerle clic: pause el video, muestre la aplicación y registre que el usuario lo saltó.
setTimeout(()=>{ 
    // Se programa un temporizador de seguridad que se ejecutará después de un rato.
    if(!video || video.readyState===0) { mostrarApp(); log('Video no disponible mostrando la aplicación.'); }
        // Si el video no existe o no pudo cargar a tiempo, se fuerza a mostrar la aplicación y se registra el aviso.
}, 5000);
    // Se establece el tiempo de espera de este temporizador en 5 segundos.
    
    
    
// ==================================================
// Gráfica General.
// ==================================================
let grafica = new Chart(ctx, {
    // Se crea la gráfica utilizando el espacio que preparamos en las variables globales.
    type: "line", 
        // Se define que el estilo visual de la gráfica será de líneas continuas.
    data: { datasets: [] }, 
        // Se deja el espacio de los datos vacío por ahora, listo para llenarse más adelante.
    options: { 
        // Se abre la sección para configurar el comportamiento y la apariencia de la gráfica.
        responsive: true, 
            // Se permite que la gráfica cambie de tamaño automáticamente para adaptarse a la pantalla.
        maintainAspectRatio: false,    
            // Se desactiva la proporción fija, permitiendo que la gráfica se estire para llenar su contenedor.
        interaction: { intersect: false, mode: 'nearest' }, 
            // Se ajusta para que el ratón detecte los puntos de la gráfica con solo acercarse, sin tener que tocarlos exactamente.
        plugins: { 
            // Se abre la sección para agregar herramientas extras a la gráfica.
            tooltip: { enabled:true, mode:'nearest', intersect:false },   
                // Se activa el cuadro de texto flotante que muestra los valores exactos al pasar el ratón cerca de un punto.
        zoom: { 
            // Se abre la configuración de la herramienta para acercar o alejar la vista (zoom).
            zoom: { 
                // Se detallan las opciones de cómo funcionará el acercamiento.
                wheel: { enabled: true },
                    // Se activa la opción de hacer zoom girando la rueda del ratón.
                pinch: { enabled: true } 
                    // Se activa la opción de hacer zoom pellizcando la pantalla (para celulares o tabletas).
            }
        },
        legend: { position: "top" } 
            // Se coloca la leyenda en la parte de arriba de la gráfica.
        },
        scales: { 
            // Se abre la configuración de las reglas o ejes de la gráfica (horizontal y vertical).
            x: { 
            // Se empieza a configurar el eje horizontal.
                type: 'linear',   
                    // Se define que los números avanzarán de manera proporcional.
                title: { display: true, text: '2θ.', color: '#000' }, 
                    // Se pone el título del eje horizontal, se le pone el texto "2θ." y se pinta de negro.
                ticks: { color: '#000' }, 
                    // Se pintan de color negro los números que marcan las medidas en el eje horizontal.
                grid: { display: true, color: '#e8e8e8' }
                    // Se ponen las líneas de fondo verticales y se pintan de un gris muy claro.
            },
            y: { 
                // Se empieza a configurar el eje vertical.
                title: { display: true, text: 'Intensidad.', color: '#000' }, 
                    // Se pone el título del eje vertical, se le pone el texto "Intensidad." y se pinta de negro.
                ticks: { color: '#000' }, 
                    // Se pintan de color negro los números que marcan las medidas en el eje vertical.
                grid: { display: true, color: '#e8e8e8' } 
                    // Se ponen las líneas de fondo horizontales y se pintan del mismo gris claro.
            }
        }
    }
});



// ==================================================
// Resultados Y Logs.
// ==================================================
function log(mensaje) {
    // Se crea una función diseñada específicamente para recibir y registrar mensajes.
    const hora = new Date().toLocaleTimeString(); 
        // Se consulta el reloj de la computadora para obtener la hora exacta en este preciso momento.
    logText.textContent += `\n${hora} - ${mensaje}`;
        // Se añade el nuevo mensaje a la caja de texto, colocándolo en un renglón nuevo, mostrando primero la hora y luego el mensaje.
    logText.scrollTop = logText.scrollHeight; 
        // Se empuja la barra de desplazamiento de la caja de texto hasta el fondo para que el mensaje más nuevo siempre quede a la vista.
}



// ==================================================
// Configuración De Menús.
// ==================================================



// ==================================================
// Función Genérica Para Mostrar U Ocultar Un Menú Desplegable.
// ==================================================
function alternarMenu(menu) {
    // Se crea una función para recibir un menú específico y decidir si lo abre o lo cierra.
    const visible = menu.style.display === "flex" || menu.style.display === "block";
        // Se revisa si el menú que le pasamos ya está visible en la pantalla y se guarda esa respuesta.
    document.querySelectorAll(".menudesplegable").forEach(m => m.style.display = "none");
        // Se buscan todos los demás menús desplegables que existan en la página y se cierran, para evitar tener varios abiertos al mismo tiempo.
    menu.style.display = visible ? "none" : "flex"; 
        // Si el menú ya estaba visible antes, se oculta; pero si estaba oculto, entonces se muestra en pantalla.
    menu.style.flexDirection = "column"; 
        // Se asegura de que las opciones dentro de este menú se acomoden en forma de lista vertical.
}


// ==================================================
// Menú De Herramientas.
// ==================================================
const menuHerramientas = document.getElementById("menuHerramientas");
    // Se crea el menú de herramientas.
document.getElementById("btnHerramientas").addEventListener("click", () => alternarMenu(menuHerramientas));
    // Se programa el botón de herramientas para que despliegue u oculte dicho menú al detectar una interacción del usuario.
 
// ==================================================
// Descargar.
// ================================================== 
// ==================================================
// Descargar Archivos .asr De Los Picos.
// ==================================================
function exportarListaPicosASR(nombreBase, picos) {
    // Se define una función encargada de generar y descargar un archivo de texto con las propiedades de los picos.
    if (!picos?.length) return alert(`No hay picos registrados para ${nombreBase}.`);
        // Se verifica que la lista contenga información, cancelando la exportación y alertando al usuario si esta se encuentra vacía.
    let lineas = "2Theta\tIntensidad\tFWHM\tEta\n";
        // Se inicia una cadena de texto con los encabezados de las columnas separados por tabulaciones.
    picos.forEach(p => lineas += `${(p.x ?? 0).toFixed(5)}\t${(p.amplitud ?? p.y ?? 0).toFixed(5)}\t${(p.fwhm ?? 0).toFixed(5)}\t${(p.eta ?? 0.5).toFixed(5)}\n`);
        // Se recorre la lista de picos anexando sus valores numéricos al texto, aplicando un formato uniforme de cinco decimales.
    const a = document.createElement("a");
        // Se genera un elemento invisible en el documento para gestionar la descarga del archivo.
    a.href = URL.createObjectURL(new Blob([lineas], { type: "text/plain" }));
        // Se empaqueta el texto compilado dentro de un objeto binario puro y se le asigna una dirección temporal.
    a.download = `${nombreBase}.asr`; a.click();
        // Se establece el nombre y la extensión del archivo a descargar, y se simula un clic sobre el enlace para realizar la descarga.
    if (typeof log === 'function') log(`Descargada Lista de Picos: ${nombreBase}.asr`);
        // Se registra en el historial interno del sistema la confirmación de que el documento fue descargado exitosamente.
}
// ==================================================
// Descargar Archivo .asr De Los Picos Crudos Del Estándar.
// ==================================================
document.getElementById("btnDescargarPicosEstandar").addEventListener("click", () => {
    // Se programa el botón correspondiente para activar la descarga de los picos originales del estándar.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú de herramientas de la pantalla para despejar la vista del usuario tras la interacción.
    exportarListaPicosASR("Coordenadas_Picos_Estandar_Crudos", window.picosEstandar);
        // Se invoca a la función de exportación proporcionándole el título deseado y la lista de picos en bruto almacenados en memoria.
});
// ==================================================
// Descargar Archivo .asr De Los Picos Por Levenberg-Marquardt Del Estándar.
// ==================================================
document.getElementById("btnDescargarPicosLMEstandar").addEventListener("click", () => {
    // Se configura el botón destinado a exportar los resultados de los picos obtenidos del ajuste por Levenberg-Marquardt para el estándar.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se repliega el menú de herramientas para mantener limpia la interfaz gráfica del sistema.
    exportarListaPicosASR("Coordenadas_Picos_Estandar_LM", window.picosEstandarLM);
        // Se solicita la exportación de un archivo de texto utilizando los picos refinados por este algoritmo en particular.
});
// ==================================================
// Descargar Archivo .asr De Los Picos Por PSO Del Estándar.
// ==================================================
document.getElementById("btnDescargarPicosPSOEstandar").addEventListener("click", () => {
    // Se vincula el botón de descarga con la acción de guardar los picos optimizados mediante el enjambre de partículas.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se asegura de esconder el panel de herramientas tras efectuar la selección del comando.
    exportarListaPicosASR("Coordenadas_Picos_Estandar_PSO", window.picosEstandarPSO);
        // Se ejecuta la generación y descarga del documento .asr apuntando a la lista de resultados del método PSO.
});
// ==================================================
// Descargar Archivo .asr De Los Picos Por El Algoritmo Genético Del Estándar.
// ==================================================
document.getElementById("btnDescargarPicosGAEstandar").addEventListener("click", () => {
    // Se prepara el botón de extracción de datos para que interactúe con los hallazgos del algoritmo evolutivo.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se ordena el cierre visual del bloque de herramientas para evitar saturar el área de trabajo.
    exportarListaPicosASR("Coordenadas_Picos_Estandar_GA", window.picosEstandarGA);
        // Se descarga el archivo conteniendo la configuración de los picos por el algoritmo genético.
});
// ==================================================
// Descargar Archivo .asr De Los Picos Crudos De La Muestra.
// ==================================================
document.getElementById("btnDescargarPicosMuestra").addEventListener("click", () => {
    // Se programa el botón correspondiente para activar la descarga de los picos detectados inicialmente en la muestra.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú de herramientas de la pantalla para despejar la vista del usuario tras la interacción.
    exportarListaPicosASR("Coordenadas_Picos_Muestra_Crudos", window.picosMuestra);
        // Se invoca a la función de exportación proporcionando el título deseado y la colección de picos crudos almacenados.
});
// ==================================================
// Descargar Archivo .asr De Los Picos Por Levenberg-Marquardt De La Muestra.
// ==================================================
document.getElementById("btnDescargarPicosLMMuestra").addEventListener("click", () => {
    // Se configura el botón destinado a exportar los resultados de los picos por Levenberg-Marquardt para la muestra.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se repliega el menú de herramientas para mantener limpia y ordenada la interfaz gráfica del sistema.
    exportarListaPicosASR("Coordenadas_Picos_Muestra_LM", window.picosMuestraLM);
        // Se solicita la exportación de un archivo de texto estructurado utilizando los picos refinados por este algoritmo.
});
// ==================================================
// Descargar Archivo .asr De Los Picos Por PSO De La Muestra.
// ==================================================
document.getElementById("btnDescargarPicosPSOMuestra").addEventListener("click", () => {
    // Se vincula el botón de descarga con la acción de guardar los picos de la muestra optimizados mediante el enjambre de partículas.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se asegura de esconder el panel de herramientas tras efectuar la selección del comando por parte del usuario.
    exportarListaPicosASR("Coordenadas_Picos_Muestra_PSO", window.picosMuestraPSO);
        // Se ejecuta la generación y descarga del documento .asr apuntando a la lista de resultados del método PSO.
});
// ==================================================
// Descargar Archivo .asr De Los Picos Por El Algoritmo Genético De La Muestra.
// ==================================================
document.getElementById("btnDescargarPicosGAMuestra").addEventListener("click", () => {
    // Se prepara el botón para descargar los datos de los picos hallados por el algoritmo evolutivo.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se ordena el cierre visual del bloque de herramientas para evitar saturar el área de trabajo en pantalla.
    exportarListaPicosASR("Coordenadas_Picos_Muestra_GA", window.picosMuestraGA);
        // Se descarga el archivo conteniendo la configuración de los picos.
});
// ==================================================
// Descargar Archivos .asr De La Gráfica Principal.
// ==================================================
function exportarCurvaSimpleASR(nombreBase, arrX, arrY) {
    // Se crea una función diseñada para generar un archivo que contenga las coordenadas de una curva.
    if (!arrX?.length || !arrY?.length) return alert("No hay datos para descargar.");
        // Se comprueba que los datos existan, deteniendo la función si están vacíos.
    const a = document.createElement("a");
        // Se crea dinámicamente un enlace en el documento que servirá para la descarga.
    a.href = URL.createObjectURL(new Blob([Array.from(arrX).map((x, i) => `${x.toFixed(5)}\t${arrY[i].toFixed(5)}`).join("\n")], { type: "text/plain" }));
        // Se combinan los datos en formato de texto y se crea un archivo temporal.
    a.download = `${nombreBase}.asr`; a.click();
        // Se le asigna el nombre al archivo y se simula un clic para iniciar la descarga.
    if (typeof log === 'function') log(`Descarga de: ${nombreBase}.asr`);
        // Se registra en el historial que el archivo fue descargado.
}
    // Se termina la función para exportar curvas simples.
function exportarMultiPicoASR(nombreBase, arrX, picos, funcionGeneradora) {
    // Se crea una función para exportar un archivo donde cada pico tenga su propia columna.
    if (!arrX?.length || !picos?.length) return alert(`No hay picos calculados para ${nombreBase}.`);
        // Se verifica que existan picos para exportar; si no, muestra una alerta.
    if (funcionGeneradora.name === "generarCurvaPicoPuro" && picos[0].fwhmMuestra === undefined) return alert(`Debes ejecutar la Resta Instrumental antes de descargar las deconvoluciones de ${nombreBase}.`);
        // Se bloquea la descarga de picos puros si aún no se ha calculado la resta instrumental.
    let encabezado = "2Theta", lineas = "";
        // Se preparan los encabezados de las columnas y la variable para el texto del archivo.
    const matrizY = picos.map((p, i) => { encabezado += `\tPico_${i+1}`; return funcionGeneradora(arrX, p); });
        // Se calculan los valores de cada pico y se agregan sus nombres al encabezado.
    lineas += encabezado + "\n";
        // Se añade el encabezado a la primera línea del texto.
    for (let i = 0; i < arrX.length; i++) lineas += arrX[i].toFixed(5) + matrizY.map(col => `\t${col[i].toFixed(5)}`).join("") + "\n";
        // Se recorren las posiciones en X y se unen con las intensidades de cada pico.
    const a = document.createElement("a");
        // Se crea un enlace temporal en la página.
    a.href = URL.createObjectURL(new Blob([lineas], { type: "text/plain" }));
        // Se guarda todo el texto en un archivo temporal.
    a.download = `${nombreBase}.asr`; a.click();
        // Se define el nombre del archivo y se fuerza la descarga.
    if (typeof log === 'function') log(`Descarga de: ${nombreBase}.asr`);
        // Se anota en el registro que la descarga fue exitosa.
}
// ==================================================
// Descargar Archivo .asr De Datos Actuales.
// ==================================================
document.getElementById("btnDescargar").addEventListener("click", () => {
    // Se configura el botón para descargar los datos actuales.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none"; 
        // Se oculta el menú de herramientas.
    if (!datosActuales?.x?.length || !datosActuales?.y?.length) return alert("No hay datos cargados."); 
        // Se verifica que haya datos; si faltan, se muestra una alerta.
    exportarCurvaSimpleASR("Datos_Actuales", datosActuales.x, datosActuales.y);
        // Se llama a la función para descargar el archivo con el nombre indicado.
});
// ==================================================
// Descargar Archivo .asr Del Ajuste Por Levenberg-Marquardt Del Estándar.
// ==================================================
document.getElementById("btnDescargarAjusteLMEstandar").addEventListener("click", () => {
    // Se configura el botón para descargar el ajuste LM del estándar.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú de herramientas.
    if (!estandarProcesado?.x?.length || !window.picosEstandarLM) return alert("Falta el ajuste LM del estándar.");
        // Se verifica que el ajuste exista antes de continuar.
    const yC = new Float64Array(estandarProcesado.x.length); generarCurvaTeoricaMutada(estandarProcesado.x, window.picosEstandarLM, yC);
        // Se calcula la curva teórica sumando todos los picos ajustados.
    exportarCurvaSimpleASR("Ajuste_Estandar_LM", estandarProcesado.x, yC);
        // Se descarga el archivo generado.
});
// ==================================================
// Descargar Archivo .asr Del Ajuste Por PSO Del Estándar.
// ==================================================
document.getElementById("btnDescargarAjustePSOEstandar").addEventListener("click", () => {
    // Se configura el botón para descargar el ajuste PSO del estándar.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú de herramientas.
    if (!estandarProcesado?.x?.length || !window.picosEstandarPSO) return alert("Falta el ajuste PSO del estándar.");
        // Se verifica que el ajuste exista.
    const yC = new Float64Array(estandarProcesado.x.length); generarCurvaTeoricaMutada(estandarProcesado.x, window.picosEstandarPSO, yC);
        // Se calcula la curva teórica a partir de los picos.
    exportarCurvaSimpleASR("Ajuste_Estandar_PSO", estandarProcesado.x, yC);
        // Se descarga el archivo.
});
// ==================================================
// Descargar Archivo .asr Del Ajuste Por El Algoritmo Genético Del Estándar.
// ==================================================
document.getElementById("btnDescargarAjusteGAEstandar").addEventListener("click", () => {
    // Se configura el botón para descargar el ajuste GA del estándar.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú de herramientas.
    if (!estandarProcesado?.x?.length || !window.picosEstandarGA) return alert("Falta el ajuste GA del estándar.");
        // Se verifica que el ajuste exista.
    const yC = new Float64Array(estandarProcesado.x.length); generarCurvaTeoricaMutada(estandarProcesado.x, window.picosEstandarGA, yC);
        // Se construye la curva teórica.
    exportarCurvaSimpleASR("Ajuste_Estandar_GA", estandarProcesado.x, yC);
        // Se guarda el archivo en el equipo.
});
// ==================================================
// Descargar Archivo .asr De Descomposición De Perfiles De Los Picos Por Levenberg-Marquardt Del Estándar.
// ==================================================
document.getElementById("btnDescargarDeconvLMEstandar").addEventListener("click", () => {
    // Se configura el botón para descargar cada pico individual del estándar (LM).
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú de herramientas.
    exportarMultiPicoASR("Descomposicion_Estandar_LM", estandarProcesado?.x, window.picosEstandarLM, generarCurvaPicoIndividual);
        // Se genera y descarga el archivo con múltiples columnas.
});
// ==================================================
// Descargar Archivo .asr De Descomposición De Perfiles De Los Picos Por PSO Del Estándar.
// ==================================================
document.getElementById("btnDescargarDeconvPSOEstandar").addEventListener("click", () => {
    // Se configura el botón para descargar cada pico individual del estándar (PSO).
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú de herramientas.
    exportarMultiPicoASR("Descomposicion_Estandar_PSO", estandarProcesado?.x, window.picosEstandarPSO, generarCurvaPicoIndividual);
        // Se genera y descarga el archivo con múltiples columnas.
});
// ==================================================
// Descargar Archivo .asr De Descomposición De Perfiles De Los Picos Por El Algoritmo Genético Del Estándar.
// ==================================================
document.getElementById("btnDescargarDeconvGAEstandar").addEventListener("click", () => {
    // Se configura el botón para descargar cada pico individual del estándar (GA).
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú de herramientas.
    exportarMultiPicoASR("Descomposicion_Estandar_GA", estandarProcesado?.x, window.picosEstandarGA, generarCurvaPicoIndividual);
        // Se genera y descarga el archivo con múltiples columnas.
});
// ==================================================
// Descargar Archivo .asr Del Ajuste Por Levenberg-Marquardt De La Muestra.
// ==================================================
document.getElementById("btnDescargarAjusteLMMuestra").addEventListener("click", () => {
    // Se configura el botón para descargar la curva ajustada de la muestra (LM).
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú de herramientas.
    if (!datosActuales?.x?.length || !window.picosMuestraLM) return alert("Falta el ajuste LM de la muestra.");
        // Se comprueba que existan los datos.
    const yC = new Float64Array(datosActuales.x.length); generarCurvaTeoricaMutada(datosActuales.x, window.picosMuestraLM, yC);
        // Se construye la gráfica a partir de los resultados.
    exportarCurvaSimpleASR("Ajuste_Muestra_LM", datosActuales.x, yC);
        // Se descarga el archivo final.
});
// ==================================================
// Descargar Archivo .asr Del Ajuste Por PSO De La Muestra.
// ==================================================
document.getElementById("btnDescargarAjustePSOMuestra").addEventListener("click", () => {
    // Se configura el botón para descargar la curva ajustada de la muestra (PSO).
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú de herramientas.
    if (!datosActuales?.x?.length || !window.picosMuestraPSO) return alert("Falta el ajuste PSO de la muestra.");
        // Se comprueba que existan los datos.
    const yC = new Float64Array(datosActuales.x.length); generarCurvaTeoricaMutada(datosActuales.x, window.picosMuestraPSO, yC);
        // Se construye la gráfica a partir de los resultados.
    exportarCurvaSimpleASR("Ajuste_Muestra_PSO", datosActuales.x, yC);
        // Se descarga el archivo.
});
// ==================================================
// Descargar Archivo .asr Del Ajuste Por El Algoritmo Genético De La Muestra.
// ==================================================
document.getElementById("btnDescargarAjusteGAMuestra").addEventListener("click", () => {
    // Se configura el botón para descargar la curva ajustada de la muestra (GA).
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú de herramientas.
    if (!datosActuales?.x?.length || !window.picosMuestraGA) return alert("Falta el ajuste GA de la muestra.");
        // Se comprueba que existan los datos.
    const yC = new Float64Array(datosActuales.x.length); generarCurvaTeoricaMutada(datosActuales.x, window.picosMuestraGA, yC);
        // Se construye la gráfica a partir de los resultados.
    exportarCurvaSimpleASR("Ajuste_Muestra_GA", datosActuales.x, yC);
        // Se descarga el archivo.
});
// ==================================================
// Descargar Archivo .asr De Descomposición De Perfiles De Los Picos Por Levenberg-Marquardt De La Muestra.
// ==================================================
document.getElementById("btnDescargarDeconvLMMuestra").addEventListener("click", () => {
    // Se configura el botón para exportar los picos separados de la muestra (LM).
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú de herramientas.
    exportarMultiPicoASR("Descomposicion_Muestra_LM", datosActuales?.x, window.picosMuestraLM, generarCurvaPicoIndividual);
        // Se guarda el archivo con las columnas separadas.
});
// ==================================================
// Descargar Archivo .asr De Descomposición De Perfiles De Los Picos Por PSO De La Muestra.
// ==================================================
document.getElementById("btnDescargarDeconvPSOMuestra").addEventListener("click", () => {
    // Se configura el botón para exportar los picos separados de la muestra (PSO).
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú de herramientas.
    exportarMultiPicoASR("Descomposicion_Muestra_PSO", datosActuales?.x, window.picosMuestraPSO, generarCurvaPicoIndividual);
        // Se guarda el archivo con las columnas separadas.
});
// ==================================================
// Descargar Archivo .asr De Descomposición De Perfiles De Los Picos Por El Algoritmo Genético De La Muestra.
// ==================================================
document.getElementById("btnDescargarDeconvGAMuestra").addEventListener("click", () => {
    // Se configura el botón para exportar los picos separados de la muestra (GA).
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú de herramientas.
    exportarMultiPicoASR("Descomposicion_Muestra_GA", datosActuales?.x, window.picosMuestraGA, generarCurvaPicoIndividual);
        // Se guarda el archivo con las columnas separadas.
});
// ==================================================
// Descargar Archivo .asr De La Deconvolución General Por Levenberg-Marquardt.
// ==================================================
document.getElementById("btnDescargarPerfilTotalPuroLM").addEventListener("click", () => {
    // Se configura el botón para descargar la deconvolución por (LM), sin efecto del equipo.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú de herramientas.
    if (!datosActuales?.x?.length || window.picosMuestraLM?.[0]?.fwhmMuestra === undefined) return alert("Falta calcular la Resta Instrumental LM.");
        // Se verifica que la resta instrumental se haya realizado.
    exportarCurvaSimpleASR("Deconvolucion_LM", datosActuales.x, generarCurvaTotalPura(datosActuales.x, window.picosMuestraLM));
        // Se calcula y se descarga la curva pura unificada.
});
// ==================================================
// Descargar Archivo .asr De La Deconvolución General Por PSO.
// ==================================================
document.getElementById("btnDescargarPerfilTotalPuroPSO").addEventListener("click", () => {
    // Se configura el botón para descargar la deconvolución por (PSO).
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú de herramientas.
    if (!datosActuales?.x?.length || window.picosMuestraPSO?.[0]?.fwhmMuestra === undefined) return alert("Falta calcular la Resta Instrumental PSO.");
        // Se verifica que la resta instrumental esté hecha.
    exportarCurvaSimpleASR("Deconvolucion_PSO", datosActuales.x, generarCurvaTotalPura(datosActuales.x, window.picosMuestraPSO));
        // Se calcula y se descarga la curva pura.
});
// ==================================================
// Descargar Archivo .asr De La Deconvolución General Por El Algoritmo Genético.
// ==================================================
document.getElementById("btnDescargarPerfilTotalPuroGA").addEventListener("click", () => {
    // Se configura el botón para descargar la deconvolución por (GA).
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú de herramientas.
    if (!datosActuales?.x?.length || window.picosMuestraGA?.[0]?.fwhmMuestra === undefined) return alert("Falta calcular la Resta Instrumental GA.");
        // Se verifica que la resta instrumental se completó.
    exportarCurvaSimpleASR("Deconvolucion_GA", datosActuales.x, generarCurvaTotalPura(datosActuales.x, window.picosMuestraGA));
        // Se calcula y se exporta el archivo correspondiente.
});
// ==================================================
// Descargar Archivo .asr De La Deconvolución Por Picos De Levenberg-Marquardt.
// ==================================================
document.getElementById("btnDescargarPicosPurosLM").addEventListener("click", () => {
    // Se configura el botón para exportar cada pico de deconvolución de forma individual (LM).
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú de herramientas.
    exportarMultiPicoASR("Deconvoluciones_Individuales_LM", datosActuales?.x, window.picosMuestraLM, generarCurvaPicoPuro);
        // Se genera el archivo con las columnas de cada pico sin el efecto del equipo.
});
// ==================================================
// Descargar Archivo .asr De La Deconvolución Por Picos De PSO.
// ==================================================
document.getElementById("btnDescargarPicosPurosPSO").addEventListener("click", () => {
    // Se configura el botón para exportar cada pico de deconvolución de forma individual (PSO).
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú de herramientas.
    exportarMultiPicoASR("Deconvoluciones_Individuales_PSO", datosActuales?.x, window.picosMuestraPSO, generarCurvaPicoPuro);
        // Se descarga el archivo con los picos separados.
});
// ==================================================
// Descargar Archivo .asr De La Deconvolución Por Picos Del Algoritmo Genético.
// ==================================================
document.getElementById("btnDescargarPicosPurosGA").addEventListener("click", () => {
    // Se configura el botón para exportar cada pico de deconvolución de forma individual (GA).
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú de herramientas.
    exportarMultiPicoASR("Deconvoluciones_Individuales_GA", datosActuales?.x, window.picosMuestraGA, generarCurvaPicoPuro);
        // Se procesa y guarda el documento con los datos tabulados.
});
// ==================================================
// Descargar Archivos .asr De Residuos.
// ==================================================
function descargarResiduos(nombreBase, picos) {
    // Se crea una función para calcular y descargar la diferencia entre los datos reales y el modelo.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú de herramientas para limpiar la pantalla.
    if (!datosActuales?.y?.length || !picos?.length) return alert(`Faltan datos o ajuste para ${nombreBase}.`);
        // Se verifica que existan datos originales y picos ajustados; si no, se muestra una alerta.
    const yCalc = new Float64Array(datosActuales.x.length); generarCurvaTeoricaMutada(datosActuales.x, picos, yCalc);
        // Se prepara un espacio en memoria y se calcula la curva teórica completa.
    exportarCurvaSimpleASR(nombreBase, datosActuales.x, Array.from(datosActuales.y).map((y, i) => y - yCalc[i]));
        // Se restan los valores calculados a los valores reales y se manda el resultado a descargar.
}
// ==================================================
// Descargar Archivo .asr De Residuos De Levenberg-Marquardt.
// ==================================================
document.getElementById("btnDescargarResiduosLM").addEventListener("click", () => descargarResiduos("Residuos_LM", window.picosMuestraLM));
    // Se configura el botón para calcular y descargar los residuos usando el ajuste de Levenberg-Marquardt.
// ==================================================
// Descargar Archivo .asr De Residuos De PSO.
// ==================================================
document.getElementById("btnDescargarResiduosPSO").addEventListener("click", () => descargarResiduos("Residuos_PSO", window.picosMuestraPSO));
    // Se configura el botón para calcular y descargar los residuos usando el ajuste por Enjambre de Partículas (PSO).
// ==================================================
// Descargar Archivo .asr De Residuos Del Algoritmo Genético.
// ==================================================
document.getElementById("btnDescargarResiduosGA").addEventListener("click", () => descargarResiduos("Residuos_GA", window.picosMuestraGA));
    // Se configura el botón para calcular y descargar los residuos usando el ajuste del Algoritmo Genético (GA).

// ==================================================
// Descargar Imágenes De Gráficas .png.
// ==================================================
function descargarCanvasComoImagen(canvasId, nombreArchivo) {
    // Se crea una función para guardar el contenido de una gráfica como una imagen.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú de herramientas para limpiar la vista en pantalla.
    try {
        // Se usa un bloque de prueba para evitar que un error rompa el programa.
        setTimeout(() => {
            // Se aplica un pequeño retraso para asegurar que la gráfica termine de dibujarse antes de copiarla.
            const cO = document.getElementById(canvasId);
                // Se busca el lienzo original en la página usando su nombre o identificador.
            if (!cO) return console.error(`No se encontró la gráfica: ${canvasId}`);
                // Se detiene la función y se avisa en la consola si el lienzo no existe.
            const cV = document.createElement('canvas'), ctx = cV.getContext('2d');
                // Se crea un lienzo temporal oculto y se prepara para dibujar en él.
            cV.width = 890; cV.height = 484;
                // Se le asignan medidas fijas (890x484 píxeles) al nuevo lienzo para estandarizar el tamaño.
            ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 890, 484); ctx.drawImage(cO, 0, 0, 890, 484);
                // Se pinta el fondo de blanco y se copia la imagen del lienzo original ajustándola a las nuevas medidas.
            const a = document.createElement('a'); a.href = cV.toDataURL('image/png', 1.0); a.download = nombreArchivo; a.click();
                // Se crea un enlace, se convierte el dibujo a una imagen PNG y se simula un clic para descargarla.
            if (typeof log === 'function') log(`Imagen descargada: ${nombreArchivo}`);
                // Se anota en el historial que la imagen se guardó correctamente.
        }, 200);
    } catch(e) { if (typeof log === 'function') log('Error al descargar la imagen: ' + e); }
        // Si ocurre algún problema durante el proceso, se captura y se anota en el registro.
}
// ==================================================
// Descargar Gráfica Principal (2θ vs Intensidad).
// ==================================================
document.getElementById('descargarImg').addEventListener('click', () => {
    // Se configura el botón para descargar la gráfica principal de difracción.
    if (!grafica?.data?.datasets?.length) return alert("La gráfica principal está vacía.");
        // Se verifica que la gráfica tenga información antes de intentar descargarla.
    descargarCanvasComoImagen('graficaDRX', 'Grafica_DRX_Principal.png');
        // Se llama a la función pasándole el nombre del lienzo original y el nombre con el que se guardará el archivo.
});
// ==================================================
// Descargar Gráfica de Residuos (2θ vs Residuos).
// ==================================================
document.getElementById('btnDescargarImgResiduos').addEventListener('click', () => {
    // Se configura el botón para descargar la imagen de la gráfica de residuos.
    if (!graficaResiduos?.data?.datasets?.[0]?.data?.length) return alert("No hay datos de residuos para descargar. Ejecuta la gráfica primero.");
        // Se bloquea la descarga y se muestra un mensaje de alerta si no hay datos de residuos calculados.
    descargarCanvasComoImagen('graficaResiduos', 'Grafica_Residuos.png');
        // Se inicia la descarga indicando el lienzo de los residuos y el nombre del archivo.
});
// ==================================================
// Descargar Gráfica De Métricas (Modelos vs Magnitud).
// ==================================================
document.getElementById('btnDescargarImgMetricas').addEventListener('click', () => {
    // Se configura el botón para descargar la imagen de la gráfica comparativa de métricas.
    if (!graficaMetricas?.data?.datasets?.[0]?.data?.length) return alert("No hay métricas para descargar. Ejecuta la comparación de optimizaciones primero.");
        // Se impide la descarga y se alerta al usuario si la gráfica de métricas todavía está vacía.
    descargarCanvasComoImagen('graficaMetricas', 'Grafica_Metricas.png');
        // Se manda a guardar la gráfica de métricas con su nombre de archivo correspondiente.
});

// ==================================================
// Descargar Datos Obtenidos .CSV.
// ==================================================
document.getElementById("btnDescargarCSV").addEventListener("click", () => {
    // Se configura el botón para descargar un reporte general con todos los resultados en formato CSV.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú de herramientas de la pantalla.
    if (!datosActuales?.x?.length || !datosActuales?.y?.length) return alert("No hay datos cargados para analizar.");
        // Se verifica que existan datos cargados; si no hay datos, se muestra una alerta y se detiene el proceso.
    const { x, y } = datosActuales, ev = p => {
        // Se extraen los datos actuales y se crea una función para calcular las métricas de calidad.
        if (!p?.length) return null;
            // Si el modelo no tiene picos calculados, la función no devuelve nada.
        const yC = new Float64Array(x.length); generarCurvaTeoricaMutada(x, p, yC);
            // Se prepara un arreglo vacío y se genera la curva teórica correspondiente al modelo evaluado.
        const r = calcularRwp(y, yC), e = calcularRexp(y, p.length * 4);
            // Se calculan las métricas de error ponderado y de error esperado.
        return { r, rp: calcularRp(y, yC), e, g: e === 0 ? 0 : (r / e) ** 2 };
            // Se devuelven todos los valores de las métricas, incluyendo el cálculo del factor de bondad (GoF).
    };
        // Se termina la función de evaluación de métricas.
    const met = [{ n: "LM", p: window.picosMuestraLM }, { n: "PSO", p: window.picosMuestraPSO }, { n: "GA", p: window.picosMuestraGA }];
        // Se agrupan los resultados de los tres algoritmos (Levenberg-Marquardt, PSO y Genético) en una lista.
    let csv = `REPORTE DE DIFRACCIÓN - MOSLI\nFecha: ${new Date().toLocaleString()}\n\n--- MÉTRICAS DE AJUSTE ---\nModelo,Rwp (%),Rp (%),Rexp (%),GoF (Chi^2)\n`;
        // Se inicia el texto del archivo CSV agregando un título, la fecha actual y los encabezados para la tabla de métricas.
    met.forEach(({ n, p }) => { const m = ev(p); if (m) csv += `${n},${m.r.toFixed(4)},${m.rp.toFixed(4)},${m.e.toFixed(4)},${m.g.toFixed(4)}\n`; });
        // Se recorre la lista de algoritmos, se calculan sus métricas y se agrega una nueva línea de texto por cada modelo válido.
    csv += "\n--- DETALLES POR PICO ---\nModelo,Pico #,Posición (2Theta),Amplitud,FWHM Obs,FWHM Instr,FWHM Muestra (Puro),Eta (Forma)\n";
        // Se añade una nueva sección al texto con los encabezados para la tabla de detalles de los picos.
    met.forEach(({ n, p }) => p?.forEach((pk, i) => csv += `${n},${i + 1},${(pk.x ?? 0).toFixed(5)},${(pk.amplitud ?? pk.y ?? 0).toFixed(2)},${(pk.fwhm ?? 0).toFixed(5)},${(pk.fwhmEstandar ?? pk.fwhmInstInterpolado ?? 0).toFixed(5)},${(pk.fwhmMuestra ?? 0).toFixed(5)},${(pk.eta ?? 0.5).toFixed(4)}\n`));
        // Se extrae la información individual de cada pico encontrado y se escribe fila por fila en el archivo de texto.
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" })); a.download = "Analisis_Resultados_Mosli.csv"; a.click();
        // Se crea un enlace temporal, se guarda todo el texto recopilado en un archivo CSV y se simula un clic para forzar su descarga.
    if (typeof log === 'function') log("Reporte CSV generado y descargado.");
        // Se registra en el historial del sistema que el archivo se generó y descargó sin problemas.
});
   
// ==================================================
// Zoom.
// ==================================================
// ==================================================
// Zoom Por Rango De La Gráfica Principal (2θ vs Intensidad).
// ==================================================
document.getElementById('btnZoomRango').addEventListener('click', () => {
    // Se configura el botón para aplicar un acercamiento a la gráfica principal usando valores manuales.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none"; 
        // Se oculta el menú de herramientas para limpiar la pantalla.
    const xmin = parseFloat(prompt('X min:')), xmax = parseFloat(prompt('X max:')), ymin = parseFloat(prompt('Y min:')), ymax = parseFloat(prompt('Y max:'));
        // Se le pide al usuario que ingrese los límites mínimos y máximos para los ejes X y Y.
    if (isNaN(xmin) || isNaN(xmax) || xmin >= xmax || isNaN(ymin) || isNaN(ymax) || ymin >= ymax) return alert('Valores inválidos.'); 
        // Se comprueba que los valores ingresados sean números y tengan sentido (mínimo menor que máximo).
    if (typeof log === 'function') log(`Zoom aplicado en -> X:[${xmin}, ${xmax}]  Y:[${ymin}, ${ymax}]`); 
        // Se anota en el historial los valores usados para el acercamiento.
    grafica?.zoomScale?.('x', { min: xmin, max: xmax }, 'default'); 
        // Se aplica el acercamiento en el eje horizontal (X).
    grafica?.zoomScale?.('y', { min: ymin, max: ymax }, 'default'); 
        // Se aplica el acercamiento en el eje vertical (Y).
});
// ==================================================
// Zoom Por Rango De La Gráfica de Residuos (2θ vs Residuos).
// ==================================================
document.getElementById('btnZoomRangoResiduos').addEventListener('click', () => {
    // Se configura el botón para hacer un acercamiento manual en la gráfica de residuos.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú de herramientas.
    if (!graficaResiduos) return alert("La gráfica de residuos no está iniciada.");
        // Se verifica que la gráfica exista antes de intentar modificarla.
    const xmin = parseFloat(prompt('X min:')), xmax = parseFloat(prompt('X max:')), ymin = parseFloat(prompt('Y min:')), ymax = parseFloat(prompt('Y max:'));
        // Se piden los límites de la ventana de acercamiento para ambos ejes.
    if (isNaN(xmin) || isNaN(xmax) || xmin >= xmax || isNaN(ymin) || isNaN(ymax) || ymin >= ymax) return alert('Valores inválidos.');
        // Se detiene la función y se avisa si el usuario ingresa texto o rangos incorrectos.
    if (typeof log === 'function') log(`Zoom en Residuos aplicado -> X:[${xmin}, ${xmax}]  Y:[${ymin}, ${ymax}]`);
        // Se guarda el registro de la acción en el historial.
    graficaResiduos?.zoomScale?.('x', { min: xmin, max: xmax }, 'default');
        // Se ajusta la vista del eje horizontal.
    graficaResiduos?.zoomScale?.('y', { min: ymin, max: ymax }, 'default');
        // Se ajusta la vista del eje vertical.
});
// ==================================================
// Zoom Por Rango De La Gráfica de Métricas (Modelos vs Magnitud).
// ==================================================
document.getElementById('btnZoomRangoMetricas').addEventListener('click', () => {
    // Se prepara el botón para hacer zoom vertical en la gráfica de métricas.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se esconde el menú de herramientas.
    if (!graficaMetricas) return alert("La gráfica de métricas no está iniciada.");
        // Se comprueba que la gráfica esté lista para usarse.
    const ymin = parseFloat(prompt('Y min:')), ymax = parseFloat(prompt('Y max:'));
        // Se solicitan los límites solo para el eje vertical, ya que el eje horizontal tiene etiquetas de texto.
    if (isNaN(ymin) || isNaN(ymax) || ymin >= ymax) return alert('Valores inválidos. Asegúrate de que Y min sea menor que Y max.');
        // Se valida que los números ingresados sean correctos.
    if (typeof log === 'function') log(`Zoom en Métricas aplicado -> Y:[${ymin}, ${ymax}] (Eje X bloqueado)`);
        // Se anota el acercamiento en el historial.
    graficaMetricas?.zoomScale?.('y', { min: ymin, max: ymax }, 'default');
        // Se aplica el acercamiento exclusivamente en el eje vertical.
});
// ==================================================
// Restaurar Zoom De La Gráfica Principal (2θ vs Intensidad).
// ==================================================
document.getElementById('restaurarZoom').addEventListener('click', () => {
    // Se configura un botón para alejar la gráfica principal y volver a su vista original.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú flotante.
    if (grafica?.resetZoom) grafica.resetZoom();
        // Se usa la función de la librería de gráficas para restaurar el zoom.
    else if (grafica?.options?.scales) { grafica.options.scales.x.min = grafica.options.scales.x.max = grafica.options.scales.y.min = grafica.options.scales.y.max = undefined; grafica.update(); }
        // Si la función anterior falla, se borran los límites manuales y se actualiza la gráfica.
    if (typeof log === 'function') log('Zoom restaurado.');
        // Se anota la acción en el registro.
});
document.getElementById('graficaDRX').addEventListener('dblclick', () => {
    // Se permite restaurar la vista original de la gráfica principal haciendo doble clic sobre ella.
    grafica?.resetZoom?.();
        // Se devuelve el zoom a su estado inicial.
    if (typeof log === 'function') log('Zoom restaurado (doble clic).');
        // Se guarda un mensaje en el historial indicando cómo se restauró.
});
// ==================================================
// Restaurar Zoom De La Gráfica de Residuos (2θ vs Residuos).
// ==================================================
document.getElementById('btnRestaurarZoomResiduos').addEventListener('click', () => {
    // Se añade la función al botón para restablecer la vista de la gráfica de residuos.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se esconde el panel de herramientas.
    if (graficaResiduos?.resetZoom) graficaResiduos.resetZoom();
        // Se intenta usar el método predeterminado para deshacer el zoom.
    else if (graficaResiduos?.options?.scales) { graficaResiduos.options.scales.x.min = graficaResiduos.options.scales.x.max = graficaResiduos.options.scales.y.min = graficaResiduos.options.scales.y.max = undefined; graficaResiduos.update(); }
        // Como alternativa, se borran los límites de los ejes y se refresca el dibujo.
    if (typeof log === 'function') log('Zoom restaurado en Gráfica de Residuos.');
        // Se anota la acción en el historial.
});
document.getElementById('graficaResiduos').addEventListener('dblclick', () => {
    // Se configura el doble clic directo en el lienzo de residuos para quitar el acercamiento.
    graficaResiduos?.resetZoom?.();
        // Se cancela el zoom actual.
    if (typeof log === 'function') log('Zoom restaurado en Residuos (doble clic).');
        // Se deja constancia de la acción en el registro.
});
// ==================================================
// Restaurar Zoom De La Gráfica de Métricas (Modelos vs Magnitud).
// ==================================================
document.getElementById('btnRestaurarZoomMetricas').addEventListener('click', () => {
    // Se asigna la tarea de restaurar la vista al botón de la gráfica de métricas.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta la caja de herramientas de la pantalla.
    if (graficaMetricas?.resetZoom) graficaMetricas.resetZoom();
        // Se llama a la función para reiniciar el zoom.
    else if (graficaMetricas?.options?.scales?.y) { graficaMetricas.options.scales.y.min = graficaMetricas.options.scales.y.max = undefined; graficaMetricas.update(); }
        // Si eso falla, se limpian los límites verticales y se actualiza la imagen.
    if (typeof log === 'function') log('Zoom vertical restaurado en Gráfica de Métricas.');
        // Se guarda el registro de la restauración.
});
document.getElementById('graficaMetricas').addEventListener('dblclick', () => {
    // Se activa el doble clic sobre la gráfica de métricas para devolverla a su tamaño original.
    graficaMetricas?.resetZoom?.();
        // Se reinician las escalas.
    if (typeof log === 'function') log('Zoom vertical restaurado en Métricas (doble clic).');
        // Se registra el evento provocado por el doble clic.
});

// ==================================================
// Escala.
// ==================================================
// ==================================================
// Escala De La Gráfica Principal (2θ vs Intensidad).
// ==================================================
document.getElementById("btnEscala").addEventListener("click", () => {
    // Se configura el botón para ajustar manualmente la escala de la gráfica principal.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú flotante para limpiar la pantalla.
    if (!grafica?.data?.datasets?.[0]?.data?.length) return alert("Primero grafica los datos.");
        // Se verifica que la gráfica tenga datos antes de intentar modificarla.
    const pX = parseFloat(prompt("Paso del eje X:")), pY = parseFloat(prompt("Paso del eje Y:"));
        // Se le pide al usuario que ingrese de cuánto en cuánto quiere que avancen las marcas de los ejes X y Y.
    if (isNaN(pX) || isNaN(pY) || pX <= 0 || pY <= 0) return alert("Valores inválidos, inténtalo de nuevo.");
        // Se detiene el proceso y se avisa si los números ingresados no son válidos o son menores a cero.
    const d = grafica.data.datasets[0].data, xs = d.map(p => p.x), ys = d.map(p => p.y), xMin = Math.min(...xs), yMin = Math.min(...ys), sc = grafica.options.scales;
        // Se extraen los datos dibujados, se buscan los valores mínimos de cada eje y se obtiene la configuración de las escalas.
    sc.x.min = xMin; sc.x.max = xMin + Math.ceil((Math.max(...xs) - xMin) / pX) * pX; sc.x.ticks.stepSize = pX;
        // Se calculan y se aplican los nuevos límites y la separación de las marcas para el eje horizontal.
    sc.y.min = yMin; sc.y.max = yMin + Math.ceil((Math.max(...ys) - yMin) / pY) * pY; sc.y.ticks.stepSize = pY;
        // Se calculan y se aplican los nuevos límites y la separación de las marcas para el eje vertical.
    window.escalaFija = true; grafica.update();
        // Se marca que la escala ha sido modificada manualmente y se actualiza la gráfica para mostrar los cambios.
});
// ==================================================
// Escala De La Gráfica de Residuos (2θ vs Residuos).
// ==================================================
document.getElementById("btnEscalaResiduos").addEventListener("click", () => {
    // Se configura el botón para ajustar la escala de la gráfica de residuos.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se esconde el menú de herramientas.
    if (!graficaResiduos?.data?.datasets?.[0]?.data?.length) return alert("Primero ejecuta la gráfica de residuos.");
        // Se comprueba que existan datos de residuos dibujados en pantalla.
    const pX = parseFloat(prompt("Paso del eje X:")), pY = parseFloat(prompt("Paso del eje Y:"));
        // Se solicitan los tamaños de separación para las líneas de la cuadrícula en ambos ejes.
    if (isNaN(pX) || isNaN(pY) || pX <= 0 || pY <= 0) return alert("Valores inválidos, deben ser mayores a cero.");
        // Se valida que la información ingresada por el usuario sea correcta.
    const d = graficaResiduos.data.datasets[0].data, xs = d.map(p => p.x), ys = d.map(p => p.y), xMin = Math.min(...xs), yMin = Math.min(...ys), sc = graficaResiduos.options.scales;
        // Se leen los valores actuales de la gráfica para saber desde dónde empezar a contar.
    sc.x.min = xMin; sc.x.max = xMin + Math.ceil((Math.max(...xs) - xMin) / pX) * pX; sc.x.ticks.stepSize = pX;
        // Se ajusta el inicio, el final y el espaciado del eje X.
    sc.y.min = yMin; sc.y.max = yMin + Math.ceil((Math.max(...ys) - yMin) / pY) * pY; sc.y.ticks.stepSize = pY;
        // Se ajusta el inicio, el final y el espaciado del eje Y.
    window.escalaFijaResiduos = true; graficaResiduos.update();
        // Se guarda el estado de la escala y se refresca el dibujo.
    if (typeof log === 'function') log(`Escala manual aplicada a Residuos: Paso X=${pX}, Paso Y=${pY}`);
        // Se registra la acción con los valores aplicados.
});
// ==================================================
// Escala De La Gráfica de Métricas (Modelos vs Magnitud).
// ==================================================
document.getElementById("btnEscalaMetricas").addEventListener("click", () => {
    // Se configura el botón para modificar la escala vertical de la gráfica de métricas.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú flotante.
    if (!graficaMetricas?.data?.datasets?.[0]?.data?.length) return alert("Primero ejecuta la comparación de modelos.");
        // Se verifica que la gráfica tenga información.
    const pY = parseFloat(prompt("Paso del eje Y:"));
        // Se le pide al usuario la separación deseada solo para el eje vertical, porque el horizontal usa texto.
    if (isNaN(pY) || pY <= 0) return alert("Valor inválido, debe ser mayor a cero.");
        // Se asegura de que el número ingresado sea válido y positivo.
    const d = graficaMetricas.data.datasets, vals = [...(d[0]?.data || []), ...(d[1]?.data || [])], sc = graficaMetricas.options.scales.y;
        // Se juntan todos los valores de las barras dibujadas para encontrar el número más alto.
    sc.min = 0; sc.max = Math.ceil(Math.max(...vals) / pY) * pY; sc.ticks.stepSize = pY;
        // Se fija el inicio en cero, se calcula el tope máximo y se establece la separación indicada.
    window.escalaFijaMetricas = true; graficaMetricas.update();
        // Se marca que la gráfica tiene una escala manual y se redibuja.
    if (typeof log === 'function') log(`Escala manual aplicada a Métricas: Paso Y=${pY}`);
        // Se anota el cambio en el historial.
});
// ==================================================
// Restaurar La Escala De La Gráfica Principal (2θ vs Intensidad).
// ==================================================
document.getElementById("btnRestaurarEscala").addEventListener("click", () => {
    // Se configura el botón para quitar los ajustes manuales de la escala en la gráfica principal.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se esconde el panel de herramientas.
    if (!grafica?.data?.datasets?.length) return alert("Primero grafica los datos.");
        // Se comprueba que existan datos antes de hacer el cambio.
    const sc = grafica.options.scales;
        // Se accede a la configuración de los ejes de la gráfica.
    sc.x.min = sc.x.max = sc.x.ticks.stepSize = sc.y.min = sc.y.max = sc.y.ticks.stepSize = undefined;
        // Se borran todos los límites y tamaños de paso guardados, dejándolos en blanco.
    window.escalaFija = false; grafica.update();
        // Se desmarca la opción de escala manual y se deja que la gráfica se ajuste sola de nuevo.
    alert("Escala restaurada a los valores automáticos originales.");
        // Se le avisa al usuario que la escala volvió a la normalidad.
});
// ==================================================
// Restaurar La Escala De La Gráfica de Residuos (2θ vs Residuos).
// ==================================================
document.getElementById("btnRestaurarEscalaResiduos").addEventListener("click", () => {
    // Se prepara el botón para devolver la gráfica de residuos a su escala automática.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú.
    if (!graficaResiduos?.data?.datasets?.[0]?.data?.length) return alert("Primero grafica los datos de residuos.");
        // Se verifica que la gráfica esté funcionando.
    const sc = graficaResiduos.options.scales;
        // Se toman los controles de los ejes de la gráfica.
    sc.x.min = sc.x.max = sc.x.ticks.stepSize = sc.y.min = sc.y.max = sc.y.ticks.stepSize = undefined;
        // Se eliminan las reglas manuales asignadas a los ejes X y Y.
    window.escalaFijaResiduos = false; graficaResiduos.update();
        // Se indica al sistema que la escala vuelve a ser libre y se actualiza la vista.
    if (typeof log === 'function') log("Escala de residuos restaurada a automático.");
        // Se guarda el registro del cambio.
    alert("Escala de residuos restaurada a los valores automáticos originales.");
        // Se muestra un mensaje de confirmación en la pantalla.
});
// ==================================================
// Restaurar La Escala De La Gráfica de Métricas (Modelos vs Magnitud).
// ==================================================
document.getElementById("btnRestaurarEscalaMetricas").addEventListener("click", () => {
    // Se programa el botón para quitar la escala fija de la gráfica de métricas.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se cierra el menú de herramientas.
    if (!graficaMetricas?.data?.datasets?.[0]?.data?.length) return alert("Primero ejecuta la comparación de modelos.");
        // Se comprueba que existan barras dibujadas en la gráfica.
    const scY = graficaMetricas.options.scales.y;
        // Se selecciona únicamente la configuración del eje vertical.
    scY.min = scY.max = scY.ticks.stepSize = undefined;
        // Se borran los límites manuales y el paso establecido para dejar que se ajusten solos.
    window.escalaFijaMetricas = false; graficaMetricas.update();
        // Se cancela el modo de escala manual y se redibuja la gráfica.
    if (typeof log === 'function') log("Escala vertical de métricas restaurada a automático.");
        // Se anota la acción en el historial interno.
    alert("Escala vertical de métricas restaurada a los valores automáticos originales.");
        // Se alerta al usuario sobre la restauración exitosa.
});

// ==================================================
// Quitar O Poner Cuadrícula.
// ==================================================
// ==================================================
// Quitar O Poner Cuadrícula De La Gráfica Principal (2θ vs Intensidad).
// ==================================================
document.getElementById('quitarCuadricula').addEventListener('click', () => {
    // Se configura el botón para alternar la visibilidad de la cuadrícula en la gráfica principal.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el menú de herramientas de la pantalla.
    cuadriculaVisible = !cuadriculaVisible;
        // Se invierte el estado actual de la variable que controla la visibilidad.
    if (grafica?.options?.scales) grafica.options.scales.x.grid.display = grafica.options.scales.y.grid.display = cuadriculaVisible;
        // Se actualiza la configuración de los ejes X y Y para mostrar u ocultar las líneas de fondo.
    grafica?.update?.();
        // Se refresca la gráfica para aplicar el cambio visual.
    if (typeof log === 'function') log(`Cuadrícula ${cuadriculaVisible ? 'mostrada' : 'oculta'}.`);
        // Se registra en el historial si la cuadrícula se encendió o se apagó.
});
// ==================================================
// Quitar O Poner Cuadrícula De La Gráfica de Residuos (2θ vs Residuos).
// ==================================================
document.getElementById('btnQuitarCuadriculaResiduos').addEventListener('click', () => {
    // Se configura el botón para mostrar u ocultar la cuadrícula en la gráfica de residuos.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se cierra el menú de herramientas.
    if (!graficaResiduos) return alert("La gráfica de residuos no está iniciada.");
        // Se comprueba que la gráfica exista antes de intentar cambiar su diseño.
    cuadriculaVisibleResiduos = !cuadriculaVisibleResiduos;
        // Se cambia el estado de visibilidad al valor opuesto.
    if (graficaResiduos.options?.scales) graficaResiduos.options.scales.x.grid.display = graficaResiduos.options.scales.y.grid.display = cuadriculaVisibleResiduos;
        // Se aplica el nuevo estado a las propiedades de red de ambos ejes.
    graficaResiduos.update();
        // Se actualiza el dibujo de la gráfica de residuos.
    if (typeof log === 'function') log(`Cuadrícula de residuos ${cuadriculaVisibleResiduos ? 'mostrada' : 'ocultada'}.`);
        // Se anota el cambio de estado en el registro del sistema.
});
// ==================================================
// Quitar O Poner Cuadrícula De La Gráfica de Métricas (Modelos vs Magnitud).
// ==================================================
document.getElementById('btnQuitarCuadriculaMetricas').addEventListener('click', () => {
    // Se configura el botón para alternar las líneas de fondo en la gráfica de métricas.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none";
        // Se oculta el panel de herramientas.
    if (!graficaMetricas) return alert("La gráfica de métricas no está iniciada.");
        // Se verifica que la gráfica de comparación esté lista.
    cuadriculaVisibleMetricas = !cuadriculaVisibleMetricas;
        // Se invierte el estado de la visibilidad para esta gráfica.
    if (graficaMetricas.options?.scales?.y?.grid) graficaMetricas.options.scales.y.grid.display = cuadriculaVisibleMetricas;
        // Se ajusta la visibilidad de la cuadrícula específicamente para el eje vertical.
    graficaMetricas.update();
        // Se refresca la imagen de la gráfica de métricas.
    if (typeof log === 'function') log(`Cuadrícula vertical de métricas ${cuadriculaVisibleMetricas ? 'mostrada' : 'ocultada'}.`);
        // Se guarda el evento en el historial de acciones.
});

// ==================================================
// Pantalla Completa.
// ==================================================
const contenedorGrafica = document.getElementById('grafica'), cajaResiduos = document.getElementById('cajaResiduos'), cajaMetricas = document.getElementById('cajaMetricas'), salirBtn = document.getElementById('btnSalirPantallaCompleta');
    // Se seleccionan los elementos de las gráficas y el botón para salir del modo de pantalla completa.
document.addEventListener('fullscreenchange', () => {
    // Se configura un aviso para detectar cuando el navegador entra o sale del modo pantalla completa.
    const elemento = document.fullscreenElement;
        // Se identifica qué elemento es el que ocupa toda la pantalla actualmente.
    if (elemento === contenedorGrafica || elemento === cajaResiduos || elemento === cajaMetricas) {
        // Si una de las gráficas está en pantalla completa, se le añade el botón de salir y se muestra.
        elemento.appendChild(salirBtn);
        salirBtn.style.display = 'block';    
    } else { 
        // Si no hay nada en pantalla completa, se oculta el botón y se regresa a su posición original.
        salirBtn.style.display = 'none';      
        contenedorGrafica.appendChild(salirBtn);
    }
});
salirBtn.addEventListener('click', async () => {
    // Se programa el botón de salida para cerrar el modo pantalla completa al hacer clic.
    try { 
        if (document.fullscreenElement) await document.exitFullscreen(); 
            // Si el modo pantalla completa está activo, se solicita al navegador cerrarlo.
    } catch (e) { 
        if (typeof log === 'function') log(`Error al salir de pantalla completa: ${e}`); 
            // Si ocurre un error al intentar salir, se anota en el historial.
    }
});
// ==================================================
// Pantalla Completa De La Gráfica Principal (2θ vs Intensidad).
// ==================================================
document.getElementById('btnPantallaCompleta').addEventListener('click', async () => {
    // Se configura el botón para poner la gráfica principal en pantalla completa.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none"; 
        // Se cierra el menú de herramientas de la pantalla.
    try {
        if (!document.fullscreenElement) await contenedorGrafica.requestFullscreen(); 
            // Si no hay nada en pantalla completa, se solicita expandir la gráfica principal.
        else await document.exitFullscreen(); 
            // Si ya estaba expandida, se cierra el modo pantalla completa.
    } catch(e) { if (typeof log === 'function') log(`Error al alternar pantalla completa principal: ${e}`); } 
        // Se registra cualquier error que impida cambiar el modo de visualización.
});
// ==================================================
// Pantalla Completa De La Gráfica de Residuos (2θ vs Residuos).
// ==================================================
document.getElementById('btnPantallaCompletaResiduos').addEventListener('click', async () => {
    // Se prepara el botón para expandir la gráfica de residuos a pantalla completa.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none"; 
        // Se oculta el panel de herramientas.
    try {
        if (!document.fullscreenElement) await cajaResiduos.requestFullscreen(); 
            // Se solicita poner el contenedor de la gráfica de residuos en pantalla completa.
        else await document.exitFullscreen(); 
            // Si ya estaba en pantalla completa, se restaura el tamaño normal.
    } catch(e) { if (typeof log === 'function') log(`Error en pantalla completa (Residuos): ${e}`); } 
        // Se guarda en el registro si la operación falla.
});
// ==================================================
// Pantalla Completa De La Gráfica de Métricas (Modelos vs Magnitud).
// ==================================================
document.getElementById('btnPantallaCompletaMetricas').addEventListener('click', async () => {
    // Se asigna la función de pantalla completa al botón de la gráfica de métricas.
    if (typeof menuHerramientas !== 'undefined') menuHerramientas.style.display = "none"; 
        // Se cierra el menú de herramientas.
    try {
        if (!document.fullscreenElement) await cajaMetricas.requestFullscreen(); 
            // Se pide al navegador que expanda la caja de métricas a toda la pantalla.
        else await document.exitFullscreen(); 
            // Si ya ocupa toda la pantalla, se sale del modo.
    } catch(e) { if (typeof log === 'function') log(`Error en pantalla completa (Métricas): ${e}`); } 
        // Se anota cualquier inconveniente técnico en el registro de la aplicación.
});


// ==================================================
// Menú Para Cargar Archivos .asr.
// ==================================================
const ModuloDialogoEstandar = document.getElementById("ModuloDialogoEstandar");
    // Se busca en la página el fondo del menú emergente y se guarda.
const btnCargarEstandar = document.getElementById("btnCargarEstandar"); 
    // Se busca en la página el botón que sirve para cargar el archivo estándar y se guarda.
const btnOmitirEstandar = document.getElementById("btnOmitirEstandar");
    // Se busca en la página el botón que permite saltarse la carga del estándar y se guarda.
document.getElementById("btnCargarASR").addEventListener("click", () => {
    // Se busca el botón principal de cargar archivos y se le programa una acción para cuando le hagan clic.
    ModuloDialogoEstandar.style.display = "flex"; 
        // Se muestra en pantalla el menú emergente para que el usuario pueda elegir qué hacer.
    ModuloDialogoEstandar.setAttribute("aria-hidden", "false"); 
        // Se le avisa al sistema que el menú ahora está visible.
});
function reiniciarEstadoCompleto() {
    // Se crea una función que sirve para borrar todo y regresar el programa a su estado inicial.
    estandarProcesado = null;
        // Se vacía la información que se tenía guardada sobre el archivo estándar.
    muestraProcesada = null;
        // Se vacía la información que se tenía guardada sobre el archivo de la muestra original.
    datosActuales = null;
        // Se vacían los datos que se estaban usando o dibujando en la gráfica en ese momento.
    datosPicos = null;
        // Se borra toda la información calculada sobre los picos que se habían detectado.
    caracterizado = false;
        // Se apaga el indicador que avisaba si el estándar ya había sido procesado.
}

// ==================================================
// Lectura De .asr.
// ==================================================
function seleccionarArchivo(accept = ".asr") { 
    // Se define una función para abrir el selector de documentos.
    return new Promise((res) => { 
        // Se establece una pausa en el sistema que esperará hasta que el usuario elija un documento.
    const entradaArchivo = document.createElement("input"); 
        // Se crea un elemento invisible en la memoria del navegador diseñado para recibir archivos.
    entradaArchivo.type = "file"; entradaArchivo.accept = accept; 
        // Se configura este elemento para que funcione específicamente como un selector de documentos con la extensión requerida.
    entradaArchivo.onchange = () => res(entradaArchivo.files[0]);
        // Se asigna la instrucción de capturar y guardar el primer documento elegido en cuanto el usuario realice su selección.
    entradaArchivo.click(); 
        // Se simula un clic sobre este elemento invisible para forzar la apertura de la ventana del explorador.
    });
}
function leerASR(f) { 
    // Se define una función encargada de extraer la información escrita dentro del documento seleccionado.
    return new Promise((r) => { 
        // Se establece una pausa en el sistema que aguardará hasta que finalice el proceso de lectura.
    const lectorArchivos = new FileReader(); 
        // Se crea una herramienta interna en el navegador especializada en leer el contenido de los archivos.
    lectorArchivos.onload = (e) => r(e.target.result); 
        // Se programa esta herramienta para que entregue el resultado del texto extraído justo en el momento en que termine de leer.
    lectorArchivos.readAsText(f); 
        // Se comienza a procesar el documento e interpreta su contenido como texto plano.
    });
}
function paresdecoordenadas(text) { 
    // Se define una función para transformar el texto bruto en pares de coordenadas numéricas.
    const lineas = text.split(/\r?\n/).filter(l => l.trim()); 
        // Se divide todo el texto en renglones individuales y se descartan aquellos que se encuentren vacíos.
    const xs = [], ys = []; 
        // Se preparan dos listas vacías para almacenar los valores horizontales y verticales por separado.
    for (let l of lineas) { 
        // Se inicia un ciclo que revisará cada uno de los renglones de texto, uno por uno.
    const numeros = l.replace(/,/g, ".").match(/[-+]?\d*\.?\d+/g); 
        // Se cambian las comas por puntos en el renglón y luego se extraen únicamente los valores que representen números.
        if (numeros && numeros.length >= 2) { 
            // Se verifica que el proceso haya encontrado al menos dos números válidos en el renglón actual.
            xs.push(+numeros[0]); ys.push(+numeros[1]); 
                // Se guarda el primer número en la lista horizontal y el segundo número en la lista vertical.
        }
    }
    const pares = xs.map((x, i) => ({ x, y: ys[i] })).sort((a, b) => a.x - b.x);
        // Se agrupan los números en pares ordenados y se organizan de menor a mayor basándose en el valor horizontal.
    return { x: pares.map(p => p.x), y: pares.map(p => p.y) };
        // Se entregan las dos listas numéricas ya organizadas y listas para ser utilizadas en la elaboración de la gráfica.
}

// ==================================================
// Carga Del Archivo Estándar.
// ==================================================
btnCargarEstandar.addEventListener("click", async () => {
    // Se define para presionar el botón de carga del estándar.
    reiniciarEstadoCompleto();
        // Se restablecen todas las variables del sistema a su estado inicial.
    ModuloDialogoEstandar.style.display = "none"; 
        // Se oculta visualmente la ventana de diálogo en la interfaz.
    ModuloDialogoEstandar.setAttribute("aria-hidden", "true"); 
        // Se oculta la ventana de diálogo para la accesibilidad.
    const archivo = await seleccionarArchivo(".asr", "Cargar archivo estándar.asr");
    // Se solicita la apertura de un archivo con extensión .asr y se pausa el proceso hasta obtener una respuesta.
    if (archivo) { 
        // Se evalúa si la selección del archivo se realizó con éxito.
        const texto = await leerASR(archivo); 
            // Se extrae el contenido del archivo seleccionado en formato de texto.
        estandarProcesado = paresdecoordenadas(texto); 
            // Se convierte el texto extraído en pares de coordenadas numéricas.
        if (!estandarProcesado || estandarProcesado.x.length === 0) { 
            // Se verifica si la conversión falló o si el documento carece de datos válidos.
            log("Error: el archivo del estándar no contiene datos válidos (x y)."); 
                // Se registra un mensaje de error en el sistema indicando la anomalía en los datos.
            reiniciarEstadoCompleto();
                // Se restablecen las variables nuevamente para evitar el uso de datos corruptos o incompletos.
            return; 
                // Se detiene inmediatamente la ejecución de esta función.
        }
        caracterizado = true; 
            // Se activa el indicador que confirma el procesamiento exitoso del estándar.
        log(`Archivo estándar cargado: ${archivo.name} con ${estandarProcesado.x.length} puntos.`); 
            // Se registra en el sistema el nombre del archivo cargado y la cantidad total de puntos detectados.
        await cargarMuestra(); 
            // Se inicia la secuencia para solicitar y cargar el archivo de la muestra.
    } else {
        log("No se cargó el archivo del estándar porque el usuario lo canceló."); 
            // Se registra en el sistema que el proceso de selección de archivo fue cancelado.
    }
});
btnOmitirEstandar.addEventListener("click", async () => {
    // Se define para presionar el botón para omitir el estándar.
    reiniciarEstadoCompleto();
        // Se restablecen todas las variables del sistema a su estado inicial.
    ModuloDialogoEstandar.style.display = "none"; 
        // Se oculta visualmente la ventana de diálogo en la interfaz.
    ModuloDialogoEstandar.setAttribute("aria-hidden", "true"); 
        // Se oculta la ventana de diálogo para la accesibilidad.
    estandarProcesado = null;
        // Se asegura de manera explícita que el espacio de los datos del estándar quede vacío.
    caracterizado = false;
        // Se asegura de manera explícita que el indicador de procesamiento del estándar permanezca inactivo.
    log("Se omitió el archivo estándar."); 
        // Se registra en el sistema la acción de omisión por parte del usuario.
    await cargarMuestra(); 
        // Se inicia la secuencia para solicitar y cargar el archivo de la muestra.
});

// ==================================================
// Carga Del Archivo Muestra.
// ==================================================
const ModuloDialogoMuestra = document.getElementById("ModuloDialogoMuestra");
    // Se localiza en la interfaz la ventana emergente para la muestra.
const btnCargarMuestra = document.getElementById("btnCargarMuestra");
    // Se localiza en la interfaz el botón destinado a iniciar la carga de la muestra y se guarda.
const btnCancelarMuestra = document.getElementById("btnCancelarMuestra");
    // Se localiza en la interfaz el botón destinado a cancelar la operación y se guarda.
async function cargarMuestra() { 
        // Se define la función para la carga de la muestra.
    ModuloDialogoMuestra.style.display = "flex";
        // Se muestra visualmente la ventana emergente en la pantalla del usuario.
    ModuloDialogoMuestra.setAttribute("aria-hidden", "false");
        // Se indica que la ventana ahora es visible.
    log("Esperando selección de archivo de muestra...");
        // Se registra en el log del sistema que se está esperando la selección del archivo muestra.
    return new Promise((resolve) => {
        // Se crea una pausa en el sistema que esperará hasta que el usuario tome una decisión.
        const gestionarCarga = async () => {
            // Se define la secuencia de acciones a ejecutar si el usuario decide continuar con la carga.
            btnCargarMuestra.removeEventListener("click", gestionarCarga);
                // Se desactiva la función de este botón para evitar que se presione múltiples veces por accidente.
            btnCancelarMuestra.removeEventListener("click", gestionarCancelacion);
                // Se desactiva también la función del botón de cancelar.
            ModuloDialogoMuestra.style.display = "none"; 
                // Se oculta visualmente la ventana emergente de la interfaz.
            ModuloDialogoMuestra.setAttribute("aria-hidden", "true");
                // Se indica que la ventana ha sido ocultada.
        const archivoMuestra = await seleccionarArchivo(".asr", "Cargar archivo de muestra.asr");
            // Se abre el explorador de archivos para elegir un documento .asr y se espera la respuesta.
        if (archivoMuestra) {
            // Se verifica si la selección del archivo se realizó de manera exitosa.
            const textoMuestra = await leerASR(archivoMuestra); 
                // Se extrae la información contenida en el archivo y se convierte a formato de texto.
            muestraProcesada = paresdecoordenadas(textoMuestra);  
                // Se transforma el texto extraído en pares de coordenadas numéricas útiles para la gráfica.
            if (!muestraProcesada || muestraProcesada.x.length === 0) {  
                // Se comprueba si hubo un fallo en la transformación o si los datos obtenidos están vacíos.
            log("Error: el archivo de la muestra no contiene datos válidos (x y)."); 
                // Se registra un mensaje de error en el sistema detallando la falla de los datos.
            muestraProcesada = null; 
                // Se vacía el espacio de los datos parciales para evitar procesar información corrupta.
            return resolve(false); 
                // Se finaliza la pausa del sistema indicando que el proceso no tuvo éxito.
            }
            datosActuales = { ...muestraProcesada };
                // Se crea una copia exacta de los datos procesados para trabajar con ellos sin alterar el original.
            log(`Archivo de la muestra cargado: ${archivoMuestra.name} con ${muestraProcesada.x.length} puntos.`);          
                // Se registra en el log el nombre del archivo y la cantidad total de puntos detectados.
            graficar(datosActuales, "Muestra.", caracterizado ? "blue" : "blue");
                // Se dibujan los datos obtenidos en la gráfica, asignando el título "Muestra." y el color azul.
            return resolve(true); 
                // Se finaliza la pausa del sistema indicando que el proceso concluyó de manera exitosa.
        } else {
            log("No se cargó el archivo de la muestra porque el usuario lo canceló."); 
                // Se registra en el sistema que el proceso de selección desde el explorador fue cancelado.
        return resolve(false); 
            // Se finaliza la pausa del sistema indicando que no se cargó ningún documento.
        }
    };
        const gestionarCancelacion = () => {
            // Se define la secuencia de acciones a ejecutar si el usuario presiona el botón de cancelar.
            btnCargarMuestra.removeEventListener("click", gestionarCarga);
                // Se desactiva la función del botón de carga para evitar ejecuciones posteriores.
            btnCancelarMuestra.removeEventListener("click", gestionarCancelacion);
                // Se desactiva la función del botón de cancelar para prevenir múltiples clics.
            ModuloDialogoMuestra.style.display = "none"; 
                // Se oculta visualmente la ventana emergente de la interfaz.
            ModuloDialogoMuestra.setAttribute("aria-hidden", "true");
                // Se indica que la ventana se encuentra oculta.
            log("Se canceló la carga de la muestra.");
                // Se registra en el historial del sistema que la operación fue abortada por el usuario.
            resolve(false);
                // Se finaliza la pausa del sistema indicando que no se llevó a cabo la carga.
        };
        btnCargarMuestra.addEventListener("click", gestionarCarga);
            // Se asigna al botón de carga la instrucción de ejecutar su función correspondiente al ser presionado.
        btnCancelarMuestra.addEventListener("click", gestionarCancelacion);
            // Se asigna al botón de cancelar la instrucción de ejecutar su función correspondiente al ser presionado.
    });      
}

// ==================================================
// Gráfica Al Cargar Datos.
// ==================================================
function graficar(datos, etiqueta, color) {
    // Se define una función para procesar y mostrar los puntos numéricos en la gráfica.
    if (!datos || !Array.isArray(datos.x) || !Array.isArray(datos.y) || datos.x.length === 0) {
        // Se verifica que la información recibida exista y contenga listas de números válidas sin estar vacías.
        alert("No hay datos para graficar.");
            // Se muestra una advertencia en la pantalla indicando la ausencia de información útil.
        return;
            // Se detiene inmediatamente la ejecución de esta función por falta de información adecuada.
    }
    const xs = datos.x.map(v => Number(v));
        // Se crea una nueva lista asegurando que todos los valores horizontales sean tratados estrictamente como números.
    const ys = datos.y.map(v => Number(v));
        // Se crea una nueva lista asegurando que todos los valores verticales sean tratados estrictamente como números.
    if (xs.some(v => Number.isNaN(v)) || ys.some(v => Number.isNaN(v)) || xs.length !== ys.length) {
        // Se comprueba si algún valor no es un número válido o si las listas tienen cantidades diferentes de elementos.
        alert("Datos inválidos.");
            // Se muestra una advertencia en la pantalla indicando que la información contiene anomalías.
        console.error(xs, ys);
            // Se envía un reporte de error interno con las listas defectuosas para facilitar su revisión.
        return;
            // Se cancela el proceso de dibujo en la gráfica debido a los errores detectados en las listas.
    }
    const puntos = xs.map((x, i) => ({ x, y: ys[i] }));
        // Se agrupan los valores horizontales y verticales en pares exactos para representar cada punto en el espacio.
    grafica.data.datasets = [{ label: etiqueta, data: puntos, borderColor: color, backgroundColor: color, pointRadius: 0, borderWidth: 1, fill: false, tension: 0 }];
    // Se introducen los puntos agrupados en la gráfica, configurando su nombre, color, grosor y estilo de línea recta.
    grafica.options.scales.x.type = 'linear';
        // Se asegura que el eje horizontal mantenga una escala numérica regular y constante.
    const xMin = Math.min(...xs);
        // Se localiza y guarda el valor más pequeño de toda la lista de números horizontales.
    const xMax = Math.max(...xs);
        // Se localiza y guarda el valor más grande de toda la lista de números horizontales.
    const yMin = Math.min(...ys);
        // Se localiza y guarda el valor más pequeño de toda la lista de números verticales.
    const yMax = Math.max(...ys);
        // Se localiza y guarda el valor más grande de toda la lista de números verticales.
    let margenX = (xMax - xMin) * 0.01;
        // Se calcula un pequeño margen de espacio extra para los extremos izquierdo y derecho de la gráfica.
    if (!isFinite(margenX) || margenX === 0) margenX = Math.abs(xMin) * 0.01 || 1;
        // Se ajusta el margen horizontal en caso de que el cálculo anterior resulte en un valor nulo o infinito.
    let margenY = (yMax - yMin) * 0.05;
        // Se calcula un margen de espacio extra, ligeramente mayor, para la parte superior e inferior de la gráfica.
    if (!isFinite(margenY) || margenY === 0) margenY = Math.abs(yMin) * 0.05 || 1;
        // Se ajusta el margen vertical en caso de que el cálculo anterior resulte en un valor nulo o infinito.
    if (!window.escalaFija) {
        // Se evalúa si la opción de mantener el tamaño de la vista de la gráfica bloqueado se encuentra desactivada.
    grafica.options.scales.x.min = xMin - margenX; 
        // Se establece el límite izquierdo de la gráfica restando el margen calculado al valor más pequeño.
    grafica.options.scales.x.max = xMax + margenX;
        // Se establece el límite derecho de la gráfica sumando el margen calculado al valor más grande.
    grafica.options.scales.y.min = yMin - margenY;
        // Se establece el límite inferior de la gráfica restando el margen calculado al valor más pequeño.
    grafica.options.scales.y.max = yMax + margenY;
        // Se establece el límite superior de la gráfica sumando el margen calculado al valor más grande.
    }
    grafica.update();
        // Se ordena al sistema visual que aplique todos los cambios y dibuje la nueva información en la pantalla.
}


// ==================================================
// Menú De Gráficas.
// ==================================================
const menuGraf = document.getElementById("menuGrafica"), graficasVisibles = { estandar: false, muestra: false, datosActuales: false, picosMuestraDet: false, ajusteLM: false, ajustePSO: false, ajusteGA: false, picosLM: false, picosPSO: false, picosGA: false, deconvLM: false, deconvPSO: false, deconvGA: false, picosEstandarDet: false, ajusteLMEstandar: false, ajustePSOEstandar: false, ajusteGAEstandar: false, picosLMEstandar: false, picosPSOEstandar: false, picosGAEstandar: false, deconvLMEstandar: false, deconvPSOEstandar: false, deconvGAEstandar: false, deconvPuraLM: false, deconvPuraPSO: false, deconvPuraGA: false, perfilPuroTotalLM: false, perfilPuroTotalPSO: false, perfilPuroTotalGA: false };
    // Se localiza el menú en la página y se crea una lista para recordar cuáles gráficas están prendidas o apagadas.
document.getElementById("btnGrafica").addEventListener("click", () => { 
    // Se configura el botón que abre y cierra el menú de gráficas.
    const estabaActivo = enMenuGraficas;
        // Se guarda el estado de cómo estaba el menú antes de hacer clic.
    enMenuGraficas = !enMenuGraficas;
        // Se cambia el estado al contrario si estaba abierto se cierra, y viceversa.
    if (typeof alternarMenu === 'function') alternarMenu(menuGraf);
        // Se llama a la función que muestra u oculta el cuadro del menú en la pantalla.
    if (!estabaActivo && enMenuGraficas && typeof grafica !== 'undefined') {
        // Si el menú se acaba de abrir, se procede a limpiar la gráfica principal.
        grafica.data.datasets = []; grafica.update();
            // Se vacía la lista de líneas dibujadas y se refresca la imagen.
        for (const k in graficasVisibles) graficasVisibles[k] = false;
            // Se marcan todas las opciones de la lista de gráficas como apagadas.
        if (typeof log === 'function') log("Gráfica principal limpiada.");
            // Se anota en el historial que la pantalla fue borrada.
    }
});
function graficarSuperpuesta(datos, etiqueta, color) {
    // Se crea una función para dibujar una nueva línea o puntos encima de lo que ya está en la gráfica.
    if (!datos?.x?.length) return alert("No hay datos.");
        // Se comprueba que haya información para dibujar; si no la hay, se avisa y se detiene.
    const pts = datos.x.map((x, i) => ({ x: Number(x), y: Number(datos.y[i]) })), ds = grafica.data.datasets, ext = ds.find(d => d.label === etiqueta);
        // Se acomodan los puntos X e Y, y se busca si esa gráfica ya había sido dibujada antes.
    if (ext) ext.data = pts;
        // Si ya existía, simplemente se le actualizan los puntos con los datos nuevos.
    else {
        // Si es una gráfica nueva, se prepara para dibujarla por primera vez.
        const pk = etiqueta.includes("Picos");
            // Se revisa si el nombre contiene la palabra "Picos" para decidir si se dibujan puntos sueltos o una línea continua.
        ds.push({ label: etiqueta, data: pts, borderColor: color, backgroundColor: color, pointRadius: pk ? 4 : 0, pointStyle: pk ? "circle" : "line", showLine: !pk, borderWidth: pk ? 0 : 1, fill: false, tension: 0 });
            // Se agregan los datos con su color y estilo al conjunto de la gráfica.
    }
    if (!window.escalaFija) {
        // Se ajustan los bordes para que la nueva gráfica se vea completa.
        const tx = ds.flatMap(d => d.data.map(p => p.x)), ty = ds.flatMap(d => d.data.map(p => p.y));
            // Se juntan todos los números horizontales y verticales de todas las gráficas en pantalla.
        if (tx.length && ty.length) {
            // Si hay números válidos, se calculan los límites.
            const xn = Math.min(...tx), xx = Math.max(...tx), yn = Math.min(...ty), yx = Math.max(...ty), px = (xx - xn) * 0.01, py = (yx - yn) * 0.05;
                // Se buscan los valores más pequeños y grandes, y se les agrega un pequeño margen extra.
            Object.assign(grafica.options.scales.x, { min: xn - px, max: xx + px });
                // Se aplican los nuevos límites al eje horizontal.
            Object.assign(grafica.options.scales.y, { min: yn - py, max: yx + py });
                // Se aplican los nuevos límites al eje vertical.
        }
    }
    grafica.update();
        // Se redibuja la gráfica para mostrar los cambios.
}
function eliminarGraficaSuperpuesta(etiqueta) {
    // Se crea una función para borrar solo una línea o conjunto de puntos de la gráfica buscando su nombre.
    const idx = grafica?.data?.datasets?.findIndex(ds => ds.label === etiqueta);
        // Se busca en qué posición de la lista está guardada esa gráfica.
    if (idx !== -1 && idx !== undefined) { grafica.data.datasets.splice(idx, 1); grafica.update(); }
        // Si se encuentra, se borra de la lista y se actualiza la imagen.
}
function toggleGrafica(key, datos, etiqueta, color) {
    // Se crea una función que sirve como interruptor para prender o apagar una gráfica.
    if (!datos?.x?.length) return alert("No hay datos.");
        // Se verifica que existan datos.
    const v = graficasVisibles[key];
        // Se revisa el registro para ver si esa gráfica está actualmente prendida.
    v ? eliminarGraficaSuperpuesta(etiqueta) : graficarSuperpuesta(datos, etiqueta, color);
        // Si está prendida se borra; si está apagada se dibuja.
    graficasVisibles[key] = !v;
        // Se cambia su estado en el registro de prendido a apagado, o al revés.
    if (typeof log === 'function') log(`Se ${v ? 'ocultó' : 'mostró'}: ${etiqueta}.`);
        // Se anota la acción en el historial.
}
function PicosConLineas(key, picos, etiqueta, color) {
    // Se crea una función para dibujar los puntos de los picos y, si el usuario quiere, agregarles una línea hacia abajo.
    if (!picos?.length) return alert("No hay picos.");
        // Se comprueba que la lista de picos no esté vacía.
    if (graficasVisibles[key]) { eliminarGraficaSuperpuesta(etiqueta); eliminarGraficaSuperpuesta(`${etiqueta} (Línea)`); graficasVisibles[key] = false; return; }
        // Si ya se estaban mostrando, se borran los puntos y las líneas de la pantalla y se termina la función.
    try { const lg = grafica.options.plugins.legend; if (lg) lg.labels = { ...lg.labels, filter: (it) => !it.text?.includes("(Línea)") }; } catch(e){}
        // Se oculta el nombre de las líneas en las leyendas.
    const r = prompt(`¿Desea visualizar las líneas verticales para los picos de: ${etiqueta}? (si/no):`, "no");
        // Se le pregunta al usuario con una ventana si desea que se dibujen las líneas verticales.
    if (r === null) return;
        // Si el usuario cierra la ventana, se cancela la operación.
    const inc = ["si", "sí", "s"].includes(r.trim().toLowerCase()), ds = grafica.data.datasets;
        // Se revisa si la respuesta fue "si" y se obtiene la lista de dibujos de la gráfica.
    if (inc) {
        // Si aceptó las líneas, se calculan sus posiciones.
        const ln = []; picos.forEach(p => { const yv = p.amplitud ?? p.y; ln.push({ x: p.x, y: 0 }, { x: p.x, y: yv }, { x: null, y: null }); });
            // Por cada pico, se crea una línea que va desde cero hasta la altura del pico, y se separan con un espacio en blanco.
        ds.push({ label: `${etiqueta} (Línea)`, type: "line", data: ln, borderColor: color, backgroundColor: color, borderWidth: 0.6, pointRadius: 0, fill: false, spanGaps: false });
            // Se guardan las líneas calculadas en la gráfica.
    }
    ds.push({ label: etiqueta, type: "scatter", data: picos.map(p => ({ x: p.x, y: p.amplitud ?? p.y })), borderColor: color, backgroundColor: color, pointRadius: 4, showLine: false });
        // Se añaden los puntos principales en la cima de los picos.
    grafica.update(); graficasVisibles[key] = true;
        // Se actualiza la pantalla y se anota que ahora están visibles.
}
function generarCurvaPicoIndividual(xArr, pico) {
    // Se crea una función para dibujar la forma de campana de un solo pico.
    const n = xArr.length, y = new Float64Array(n), { x: xc, fwhm: f = 0.1, eta: e = 0.5 } = pico, a = pico.amplitud ?? pico.y, lim = 15 * f;
        // Se preparan las variables y se establece un límite para no hacer cálculos innecesarios lejos del pico.
    for (let i = 0; i < n; i++) { const dx = xArr[i] - xc; if (dx > lim) break; if (dx >= -lim) y[i] = pseudoVoigt(xArr[i], a, xc, f, e); }
        // Se recorren las posiciones del eje X calculando la altura solo en la zona cercana al centro del pico.
    return y;
        // Se devuelven los valores de la curva generada.
}
function DeconvolucionesConRango(key, picos, etiquetaBase, color) {
    // Se crea una función para dibujar cada pico por separado y permite al usuario elegir cuáles quiere ver.
    if (!picos?.length) return alert("No hay picos.");
        // Se verifica que haya picos para dibujar.
    if (graficasVisibles[key]) { grafica.data.datasets = grafica.data.datasets.filter(ds => !ds.label.startsWith(etiquetaBase)); grafica.update(); graficasVisibles[key] = false; return; }
        // Si ya estaban dibujados, se buscan todos los que tengan ese nombre, se borran y se termina la función.
    const inpt = prompt(`Picos detectados: ${picos.length}. ¿Qué rango de picos quieres graficar?`, `1-${picos.length}`);
        // Se muestra una ventana pidiendo al usuario que escriba desde qué pico hasta cuál desea graficar.
    if (!inpt?.trim()) return;
        // Si el usuario no escribe nada o cancela, se detiene el proceso.
    const pts = inpt.split("-").map(v => parseInt(v, 10) - 1);
        // Se separan los números que escribió el usuario empezando en cero.
    let [i, f] = [pts[0], pts[1] ?? pts[0]];
        // Se identifican el número inicial y el número final del rango.
    if (i > f) [i, f] = [f, i];
        // Si el usuario puso el número mayor primero, se acomodan en el orden correcto.
    i = Math.max(0, Math.min(i || 0, picos.length - 1)); f = Math.max(0, Math.min(f || 0, picos.length - 1));
        // Se aseguran de que los números no se salgan de la cantidad real de picos que existen.
    picos.forEach((p, idx) => {
        // Se revisan todos los picos uno por uno.
        if (idx >= i && idx <= f) {
            // Si el pico está dentro del rango que el usuario pidió, se procede a dibujarlo.
            const yT = generarCurvaPicoIndividual(datosActuales.x, p);
                // Se calcula la forma de la curva para ese pico.
            grafica.data.datasets.push({ label: `${etiquetaBase} (Pico ${idx + 1})`, type: "line", data: Array.from(datosActuales.x).map((x, j) => ({ x: Number(x), y: Number(yT[j]) })), borderColor: color, backgroundColor: color, borderWidth: 1, borderDash: [5, 5], pointRadius: 0, fill: false, tension: 0 });
                // Se agrega a la gráfica dibujado con una línea punteada.
        }
    });
    grafica.update(); graficasVisibles[key] = true;
        // Se refresca la gráfica para mostrar las líneas y se anota que la opción está encendida.
}
function generarCurvaTotalPura(xArr, picos) {
    // Se crea una función para sumar todos los picos limpios sin el error de la máquina y formar una sola curva general.
    const n = xArr.length, yTotal = new Float64Array(n);
        // Se prepara un arreglo vacío de ceros para ir guardando la suma total.
    for (const p of picos) { const yPico = generarCurvaPicoPuro(xArr, p); for (let i = 0; i < n; i++) yTotal[i] += yPico[i]; }
        // Se calcula la curva de cada pico limpio y se van sumando sus alturas punto por punto al total.
    return yTotal;
        // Se devuelve la curva sumada y completa.
}
function generarCurvaPicoPuro(xArr, pico) {
    // Se crea una función matemática para calcular la forma ideal de un pico, quitando la distorsión del equipo.
    const n = xArr.length, y = new Float64Array(n), fP = pico.fwhmMuestra;
        // Se preparan las variables y se obtiene el ancho real del pico que le pertenece solo a la muestra.
    if (!fP || fP <= 0) return y;
        // Si el ancho no es válido o no existe, se devuelve la línea vacía y se detiene el cálculo.
    const fO = pico.fwhm || 1e-6, e = Math.max(0, Math.min(1, (pico.fwhmMuestra_L || 0) / fP)), a = (pico.amplitud ?? pico.y) * (fO / fP), lim = 15 * fP;
        // Se ajusta la altura del pico para compensar la delgadez y mantener su volumen original correcto.
    for (let i = 0; i < n; i++) { const dx = xArr[i] - pico.x; if (dx > lim) break; if (dx >= -lim) y[i] = pseudoVoigt(xArr[i], a, pico.x, fP, e); }
        // Se calculan las alturas de la campana usando los nuevos datos limpios, solo cerca del centro.
    return y;
        // Se devuelve la curva del pico purificado.
}
function DeconvolucionesPurasConRango(key, picos, etiquetaBase, color) {
    // Se crea una función para graficar los picos purificados por separado, usando un rango elegido por el usuario.
    if (!picos?.length) return alert("No hay picos.");
        // Se verifica que haya picos en la memoria.
    if (picos[0].fwhmMuestra === undefined) return alert("Ejecuta la Resta Instrumental primero.");
        // Se bloquea la función y se avisa si el usuario aún no ha realizado la resta del error del equipo.
    if (graficasVisibles[key]) { grafica.data.datasets = grafica.data.datasets.filter(ds => !ds.label.startsWith(etiquetaBase)); grafica.update(); graficasVisibles[key] = false; return; }
        // Si ya están visibles en pantalla, se borran todas las curvas de esta opción y se termina.
    const pts = prompt(`¿Qué rango de picos quieres graficar? 1-${picos.length}:`, `1-${picos.length}`).split("-").map(v => parseInt(v, 10) - 1);
        // Se pregunta el rango de picos que se quieren ver y se convierte la respuesta a números.
    let [i, f] = [pts[0], pts[1] ?? pts[0]];
        // Se identifica el inicio y el final de la selección.
    if (i > f) [i, f] = [f, i];
        // Si el usuario los escribió al revés, se ordenan de menor a mayor.
    i = Math.max(0, Math.min(i || 0, picos.length - 1)); f = Math.max(0, Math.min(f || 0, picos.length - 1));
        // Se asegura que los límites elegidos estén dentro de la cantidad real de picos.
    picos.forEach((p, idx) => {
        // Se revisa cada pico de la lista.
        if (idx >= i && idx <= f) {
            // Si el pico está dentro de los elegidos, se calcula su forma limpia.
            const yT = generarCurvaPicoPuro(datosActuales.x, p);
                // Se obtiene la línea del pico puro.
            grafica.data.datasets.push({ label: `${etiquetaBase} (Pico ${idx + 1})`, type: "line", data: Array.from(datosActuales.x).map((x, j) => ({ x: Number(x), y: Number(yT[j]) })), borderColor: color, backgroundColor: color, borderWidth: 1, borderDash: [2, 4], pointRadius: 0, fill: false, tension: 0 });
                // Se agrega a la gráfica con un estilo de línea intermitente.
        }
    });
    grafica.update(); graficasVisibles[key] = true;
        // Se redibuja la gráfica y se marca que esta opción ya está activa.
}
let graficaResiduos = null, graficaMetricas = null;
    // Se crean variables en blanco para guardar las gráficas de residuos y la de barras.
function inicializarGraficasSecundarias() {
    // Se crea una función para configurar y arrancar las gráficas desde que empieza el programa.
    const cR = document.getElementById('graficaResiduos'), cM = document.getElementById('graficaMetricas');
        // Se buscan los cuadros en la página donde se van a pintar estas gráficas.
    if (!cR || !cM) return;
        // Si no existen esos cuadros en la pantalla, se detiene la función.
    graficaResiduos = new Chart(cR.getContext('2d'), { type: 'line', data: { datasets: [] }, options: { responsive: true, maintainAspectRatio: false, interaction: { intersect: false, mode: 'nearest' }, plugins: { zoom: { zoom: { wheel: { enabled: true }, pinch: { enabled: true } }, pan: { enabled: true } }, legend: { position: "top" } }, scales: { x: { type: 'linear', title: { display: true, text: '2θ.' }, grid: { color: '#e8e8e8' } }, y: { title: { display: true, text: 'Residuos.' }, grid: { color: '#e8e8e8' } } } } });
        // Se arma la gráfica de residuos, poniéndole controles de acercamiento y nombres a los ejes.
    graficaMetricas = new Chart(cM.getContext('2d'), { type: 'bar', data: { labels: ['LM', 'PSO', 'GA'], datasets: [] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } }, scales: { x: { grid: { display: false } }, y: { beginAtZero: true, title: { display: true, text: 'Magnitud.' }, grid: { color: '#e8e8e8' } } } } });
        // Se arma la gráfica de barras para comparar métricas, con el cero como inicio obligatorio.
}
inicializarGraficasSecundarias();
    // Se ejecuta la función de inmediato para que las gráficas secundarias queden listas para usarse.
function actualizarGraficaResiduos(nombre, picos, color) {
    // Se crea una función para graficar la línea de error siendo la diferencia entre lo real y el ajuste matemático.
    if (!datosActuales?.y || !picos?.length) return alert(`Optimiza ${nombre} primero.`);
        // Se revisa que haya datos reales y un modelo calculado para poder hacer la resta.
    const et = `${nombre}`, ds = graficaResiduos.data.datasets, idx = ds.findIndex(d => d.label === et);
        // Se nombra la línea y se busca si ya estaba dibujada en la gráfica de residuos.
    if (idx !== -1) ds.splice(idx, 1);
        // Si la línea ya estaba, significa que el usuario quiere apagarla, así que se borra.
    else {
        // Si no estaba, se procede a calcularla.
        const yC = new Float64Array(datosActuales.x.length); generarCurvaTeoricaMutada(datosActuales.x, picos, yC);
            // Se calcula la forma completa del modelo matemático.
        ds.push({ label: et, borderColor: color, backgroundColor: color, borderWidth: 1, pointRadius: 0, fill: false, tension: 0, data: Array.from(datosActuales.x).map((x, i) => ({ x: Number(x), y: datosActuales.y[i] - yC[i] })) });
            // Se hace la resta punto por punto con el dato real menos el dato del modelo y se dibuja esa diferencia.
    }
    graficaResiduos.update();
        // Se refresca la gráfica de abajo para que aparezca o desaparezca la línea.
}

// ==================================================
// Gráfica De Datos Crudos Del Estándar.
// ==================================================
document.getElementById("grafEstandar").addEventListener("click", () => { 
    // Se configura el botón para mostrar la lectura original del material de referencia (estándar).
    if (!enMenuGraficas) menuGraf.style.display = "none";
        // Si el menú esta abierto, se oculta tras hacer clic.
    if (!estandarProcesado) return alert("No hay datos del estándar cargados."); 
        // Se detiene si el archivo del estándar no se ha cargado.
    toggleGrafica("estandar", estandarProcesado, "Estándar", "gray");
        // Se llama a la función para prender o apagar esta gráfica.
});

// ==================================================
// Gráfica De Picos Del Estándar.
// ==================================================
document.getElementById("grafPicosEstandarDet").addEventListener("click", () => {
    // Se configura el botón para mostrar los picos que el programa encontró en el estándar de forma inicial.
    if (!enMenuGraficas) menuGraf.style.display = "none";
        // Se esconde el menú.
    if (!window.picosEstandar) return alert("No se han detectado picos en el estándar.");
        // Se verifica que la detección de picos ya se haya hecho.
    PicosConLineas("picosEstandarDet", window.picosEstandar, "Picos Estándar", "rgb(0, 0, 0)");
        // Se grafican los puntos con la opción de líneas verticales.
});

// ==================================================
// Gráfica De Picos De Levenberg-Marquardt Del Estándar.
// ==================================================
document.getElementById("grafPicosLMEstandar").addEventListener("click", () => {
    // Se configura el botón para graficar los picos del estándar ajustados con el modelo LM.
    if (!enMenuGraficas) menuGraf.style.display = "none";
        // Se oculta la caja del menú.
    if (!window.picosEstandarLM) return alert("No hay picos LM calculados para el estándar.");
        // Se avisa si este cálculo aún no se ha ejecutado.
    PicosConLineas("picosLMEstandar", window.picosEstandarLM, "Picos LM Estándar", "rgb(245, 165, 23)");
        // Se dibujan los picos.
});

// ==================================================
// Gráfica De Picos De PSO Del Estándar.
// ==================================================
document.getElementById("grafPicosPSOEstandar").addEventListener("click", () => {
    // Se configura el botón para ver los picos del estándar optimizados con el enjambre de partículas (PSO).
    if (!enMenuGraficas) menuGraf.style.display = "none";
        // Se oculta el menú flotante.
    if (!window.picosEstandarPSO) return alert("No hay picos PSO calculados para el estándar.");
        // Se detiene si el proceso PSO no se ha hecho.
    PicosConLineas("picosPSOEstandar", window.picosEstandarPSO, "Picos PSO Estándar", "rgb(46, 125, 50)");
        // Se agregan los puntos a la gráfica principal.
});

// ==================================================
// Gráfica De Picos Del Algoritmo Genético Del Estándar.
// ==================================================
document.getElementById("grafPicosGAEstandar").addEventListener("click", () => {
    // Se configura el botón para graficar los picos que resolvió el algoritmo genético (GA) en el estándar.
    if (!enMenuGraficas) menuGraf.style.display = "none";
        // Se cierra el menú de opciones.
    if (!window.picosEstandarGA) return alert("No hay picos GA calculados para el estándar.");
        // Se exige haber calculado el algoritmo GA antes.
    PicosConLineas("picosGAEstandar", window.picosEstandarGA, "Picos GA Estándar", "rgb(106, 27, 154)");
        // Se despliegan los puntos resultantes.
});

// ==================================================
// Gráfica Del Ajuste Levenberg-Marquardt Del Estándar.
// ==================================================
document.getElementById("grafLMEstandar").addEventListener("click", () => {
    // Se configura el botón para ver la línea teórica completa del ajuste LM sobre el estándar.
    if (!enMenuGraficas) menuGraf.style.display = "none";
        // Se esconde el menú.
    if (!estandarProcesado || !window.picosEstandarLM) return alert("No hay ajuste LM calculado para el estándar.");
        // Se revisa que existan los picos calculados.
    const curvaTeorica = new Float64Array(estandarProcesado.x.length);
        // Se prepara el espacio para la curva teórica.
    generarCurvaTeoricaMutada(estandarProcesado.x, window.picosEstandarLM, curvaTeorica);
        // Se ensambla la línea sumando todos los picos calculados.
    toggleGrafica("ajusteLMEstandar", { x: estandarProcesado.x, y: Array.from(curvaTeorica) }, "Ajuste LM Estándar", "rgb(251, 192, 45)");
        // Se enciende o se apaga esta línea en la pantalla.
});

// ==================================================
// Gráfica Del Ajuste PSO Del Estándar.
// ==================================================
document.getElementById("grafPSOEstandar").addEventListener("click", () => {
    // Se configura el botón para mostrar la curva total que generó el modelo PSO para el estándar.
    if (!enMenuGraficas) menuGraf.style.display = "none";
        // Se oculta el panel.
    if (!estandarProcesado || !window.picosEstandarPSO) return alert("No hay ajuste PSO calculado para el estándar.");
        // Se verifica que el modelo PSO ya se haya completado.
    const curvaTeorica = new Float64Array(estandarProcesado.x.length);
        // Se hace un espacio en blanco.
    generarCurvaTeoricaMutada(estandarProcesado.x, window.picosEstandarPSO, curvaTeorica);
        // Se rellenan los datos de la curva matemática.
    toggleGrafica("ajustePSOEstandar", { x: estandarProcesado.x, y: Array.from(curvaTeorica) }, "Ajuste PSO Estándar", "rgb(0, 200, 83)");
        // Se manda a dibujar.
});

// ==================================================
// Gráfica Del Ajuste Del Algoritmo Genético Del Estándar.
// ==================================================
document.getElementById("grafGAEstandar").addEventListener("click", () => {
    // Se configura el botón para graficar la curva global del ajuste genético sobre el estándar.
    if (!enMenuGraficas) menuGraf.style.display = "none";
        // Se retira el menú de la vista.
    if (!estandarProcesado || !window.picosEstandarGA) return alert("No hay ajuste GA calculado para el estándar.");
        // Se detiene si faltan los datos.
    const curvaTeorica = new Float64Array(estandarProcesado.x.length);
        // Se alista la variable para guardar la línea.
    generarCurvaTeoricaMutada(estandarProcesado.x, window.picosEstandarGA, curvaTeorica);
        // Se genera la línea completa basada en los picos GA.
    toggleGrafica("ajusteGAEstandar", { x: estandarProcesado.x, y: Array.from(curvaTeorica) }, "Ajuste GA Estándar", "rgb(156, 39, 176)");
        // Se alterna su aparición en el cuadro principal.
});

// ==================================================
// Gráfica De Descomposición De Perfiles Levenberg-Marquardt Del Estándar.
// ==================================================
document.getElementById("grafDeconvLMEstandar").addEventListener("click", () => {
    // Se configura el botón para ver las campanas individuales de cada pico del modelo LM (estándar).
    if (!enMenuGraficas && typeof menuGraf !== 'undefined') menuGraf.style.display = "none";
        // Se cierra el menú de opciones gráficas.
    if (!estandarProcesado || !window.picosEstandarLM) return alert("No hay ajuste LM calculado para el estándar.");
        // Se comprueba que el ajuste se haya realizado.
    DeconvolucionesConRango("deconvLMEstandar", window.picosEstandarLM, "Descomposición LM Estándar", "rgb(255, 215, 0)", estandarProcesado);
        // Se llama a la función que dibuja los picos separados, pidiendo el rango al usuario.
});

// ==================================================
// Gráfica De Descomposición De Perfiles PSO Del Estándar.
// ==================================================
document.getElementById("grafDeconvPSOEstandar").addEventListener("click", () => {
    // Se configura el botón para separar y graficar las curvas del modelo PSO aplicadas al estándar.
    if (!enMenuGraficas && typeof menuGraf !== 'undefined') menuGraf.style.display = "none";
        // Se esconde la caja de botones.
    if (!estandarProcesado || !window.picosEstandarPSO) return alert("No hay ajuste PSO calculado para el estándar.");
        // Se revisa la disponibilidad de datos.
    DeconvolucionesConRango("deconvPSOEstandar", window.picosEstandarPSO, "Descomposición PSO Estándar", "rgb(0, 230, 118)", estandarProcesado);
        // Se dibujan las campanas seleccionadas.
});

// ==================================================
// Gráfica De Descomposición De Perfiles Del Algoritmo Genético Del Estándar.
// ==================================================
document.getElementById("grafDeconvGAEstandar").addEventListener("click", () => {
    // Se configura el botón para desglosar en pantalla las curvas generadas por el algoritmo genético para el estándar.
    if (!enMenuGraficas && typeof menuGraf !== 'undefined') menuGraf.style.display = "none";
        // Se oculta el menú.
    if (!estandarProcesado || !window.picosEstandarGA) return alert("No hay ajuste GA calculado para el estándar.");
        // Se valida que existan los resultados genéticos.
    DeconvolucionesConRango("deconvGAEstandar", window.picosEstandarGA, "Descomposición GA Estándar", "rgb(186, 104, 200)", estandarProcesado);
        // Se mandan a trazar las líneas de los picos solicitados.
});

// ==================================================
// Gráfica De Datos Crudos De la Muestra.
// ==================================================
document.getElementById("grafMuestra").addEventListener("click", () => { 
    // Se configura el botón para mostrar los datos originales tal y como salieron del equipo para la muestra problema.
    if (!enMenuGraficas) menuGraf.style.display = "none";
        // Se limpia la vista quitando el menú.
    if (!muestraProcesada) return alert("No hay datos de la muestra cargados."); 
        // Se bloquea si el usuario no ha subido su archivo.
    toggleGrafica("muestra", muestraProcesada, "Muestra", "blue");
        // Se enciende o apaga la línea azul principal.
});

// ==================================================
// Gráfica De Datos Actuales.
// ==================================================
document.getElementById("grafCorregida").addEventListener("click", () => { 
    // Se configura el botón para ver el estado actual de los datos (por ejemplo, después de quitarle el fondo).
    if (!enMenuGraficas) menuGraf.style.display = "none";
        // Se retira el cuadro de botones.
    if (!datosActuales) return alert("No hay datos cargados.");
        // Se confirma que el programa tenga datos para graficar.
    toggleGrafica("datosActuales", datosActuales, "Datos Actuales", "red");
        // Se alterna la visibilidad de los datos corregidos.
});

// ==================================================
// Gráfica De Picos De la Muestra.
// ==================================================
document.getElementById("grafPicosMuestraDet").addEventListener("click", () => {
    // Se configura el botón para ver los puntos en la cima de los picos que el programa detectó solos.
    if (!enMenuGraficas) menuGraf.style.display = "none";
        // Se oculta la ventana flotante.
    if (!window.picosMuestra) return alert("No se han detectado picos en la muestra.");
        // Se requiere haber ejecutado la búsqueda de picos.
    PicosConLineas("picosMuestraDet", window.picosMuestra, "Picos Muestra", "rgb(0, 0, 0)");
        // Se marcan esos puntos iniciales en la gráfica.
});

// ==================================================
// Gráfica De Picos De Levenberg-Marquardt De la Muestra.
// ==================================================
document.getElementById("grafPicosLM").addEventListener("click", () => {
    // Se configura el botón para marcar dónde quedaron los centros de los picos después de afinarlos con LM.
    if (!enMenuGraficas) menuGraf.style.display = "none";
        // Se contrae el menú.
    if (!window.picosMuestraLM) return alert("No hay picos LM calculados en la muestra.");
        // Se detiene si el modelo no corrió.
    PicosConLineas("picosLM", window.picosMuestraLM, "Picos LM Muestra", "rgb(245, 165, 23)");
        // Se posicionan los puntos.
});

// ==================================================
// Gráfica De Picos De PSO De la Muestra.
// ==================================================
document.getElementById("grafPicosPSO").addEventListener("click", () => {
    // Se configura el botón para dibujar los máximos calculados mediante las partículas PSO.
    if (!enMenuGraficas) menuGraf.style.display = "none";
        // Se quita el panel.
    if (!window.picosMuestraPSO) return alert("No hay picos PSO calculados en la muestra.");
        // Se condiciona a la existencia de los resultados PSO.
    PicosConLineas("picosPSO", window.picosMuestraPSO, "Picos PSO Muestra", "rgb(46, 125, 50)");
        // Se grafican los puntos.
});

// ==================================================
// Gráfica De Picos Del Algoritmo Genético De la Muestra.
// ==================================================
document.getElementById("grafPicosGA").addEventListener("click", () => {
    // Se configura el botón para mostrar los picos encontrados por la evolución del algoritmo genético.
    if (!enMenuGraficas) menuGraf.style.display = "none";
        // Se repliega el listado de botones.
    if (!window.picosMuestraGA) return alert("No hay picos GA calculados en la muestra.");
        // Se frena la instrucción si la optimización no existe.
    PicosConLineas("picosGA", window.picosMuestraGA, "Picos GA Muestra", "rgb(106, 27, 154)");
        // Se fijan los puntos en la pantalla.
});

// ==================================================
// Gráfica Del Ajuste Levenberg-Marquardt De La Muestra.
// ==================================================
document.getElementById("grafLM").addEventListener("click", () => {
    // Se configura el botón para trazar la línea envolvente teórica de la muestra calculada por LM.
    if (!enMenuGraficas) menuGraf.style.display = "none";
        // Se escamotea el menú.
    if (!datosActuales || !window.picosMuestraLM) return alert("No hay datos de ajuste LM en la muestra.");
        // Se revisa el estado de los datos del ajuste.
    const curvaTeoricaLM = new Float64Array(datosActuales.x.length);
        // Se reserva espacio para crear la línea.
    generarCurvaTeoricaMutada(datosActuales.x, window.picosMuestraLM, curvaTeoricaLM);
        // Se sintetiza la curva unificando todos los picos LM.
    toggleGrafica("ajusteLM", { x: datosActuales.x, y: Array.from(curvaTeoricaLM) }, "Ajuste LM Muestra", "rgb(251, 192, 45)");
        // Se alterna su aparición.
});

// ==================================================
// Gráfica Del Ajuste PSO De La Muestra.
// ==================================================
document.getElementById("grafPSO").addEventListener("click", () => {
    // Se configura el botón para dibujar la simulación completa de la muestra creada por PSO.
    if (!enMenuGraficas) menuGraf.style.display = "none";
        // Se pliega el menú.
    if (!datosActuales || !window.picosMuestraPSO) return alert("No hay ajuste PSO calculado en la muestra.");
        // Se demanda la presencia del ajuste PSO en memoria.
    const yTeoricaPSO = new Float64Array(datosActuales.x.length);
        // Se prepara el arreglo vacío.
    generarCurvaTeoricaMutada(datosActuales.x, window.picosMuestraPSO, yTeoricaPSO);
        // Se calcula la silueta superponiendo los picos.
    toggleGrafica("ajustePSO", { x: datosActuales.x, y: Array.from(yTeoricaPSO) }, "Ajuste PSO Muestra", "rgb(0, 200, 83)");
        // Se activa o desactiva la curva en el lienzo.
});

// ==================================================
// Gráfica Del Ajuste Del Algoritmo Genético De La Muestra.
// ==================================================
document.getElementById("grafGA").addEventListener("click", () => {
    // Se configura el botón para ver la línea teórica final obtenida genéticamente para la muestra.
    if (!enMenuGraficas) menuGraf.style.display = "none";
        // Se despeja la zona de dibujo.
    if (!datosActuales || !window.picosMuestraGA) return alert("No hay ajuste GA calculado en la muestra.");
        // Se verifica que la mutación haya terminado con éxito.
    const yTeoricaGA = new Float64Array(datosActuales.x.length);
        // Se crea el vector receptor.
    generarCurvaTeoricaMutada(datosActuales.x, window.picosMuestraGA, yTeoricaGA);
        // Se arma la curva.
    toggleGrafica("ajusteGA", { x: datosActuales.x, y: Array.from(yTeoricaGA) }, "Ajuste GA Muestra", "rgb(156, 39, 176)");
        // Se cambia el estado de visibilidad de la línea.
});

// ==================================================
// Gráfica De Descomposición De Perfiles Levenberg-Marquardt De La Muestra.
// ==================================================
document.getElementById("grafDeconvLM").addEventListener("click", () => {
    // Se configura el botón para observar las campanas individuales del modelo LM en la muestra principal.
    if (!enMenuGraficas && typeof menuGraf !== 'undefined') menuGraf.style.display = "none";
        // Se apaga el recuadro flotante.
    if (!datosActuales || !window.picosMuestraLM) return alert("No hay ajuste LM calculado en la muestra.");
        // Se comprueba que existan datos que desglosar.
    DeconvolucionesConRango("deconvLM", window.picosMuestraLM, "Descomposición LM Muestra", "rgb(255, 215, 0)");
        // Se pide el rango y se dibujan las curvas separadas.
});

// ==================================================
// Gráfica De Descomposición De Perfiles PSO De La Muestra.
// ==================================================
document.getElementById("grafDeconvPSO").addEventListener("click", () => {
    // Se configura el botón para ver cada pico PSO de la muestra dibujado independientemente.
    if (!enMenuGraficas && typeof menuGraf !== 'undefined') menuGraf.style.display = "none";
        // Se esconde el menú.
    if (!datosActuales || !window.picosMuestraPSO) return alert("No hay ajuste PSO calculado en la muestra.");
        // Se bloquea el paso si falta información.
    DeconvolucionesConRango("deconvPSO", window.picosMuestraPSO, "Descomposición PSO Muestra", "rgb(0, 230, 118)");
        // Se lanza la función trazadora de curvas.
});

// ==================================================
// Gráfica De Descomposición De Perfiles Del Algoritmo Genético De La Muestra.
// ==================================================
document.getElementById("grafDeconvGA").addEventListener("click", () => {
    // Se configura el botón para diseccionar y graficar la aportación de cada pico genético a la muestra.
    if (!enMenuGraficas && typeof menuGraf !== 'undefined') menuGraf.style.display = "none";
        // Se anula la visión del menú.
    if (!datosActuales || !window.picosMuestraGA) return alert("No hay ajuste GA calculado en la muestra.");
        // Se revisa la validez de los datos.
    DeconvolucionesConRango("deconvGA", window.picosMuestraGA, "Descomposición GA Muestra", "rgb(186, 104, 200)");
        // Se pinta la colección de picos filtrados por el usuario.
});

// ==================================================
// Gráfica De Deconvolución General De Levenberg-Marquardt.
// ==================================================
document.getElementById("grafPerfilPuroLM").addEventListener("click", () => {
    // Se configura el botón para mostrar la curva total LM de la muestra pero ya sin la interferencia del equipo.
    if (!enMenuGraficas && typeof menuGraf !== 'undefined') menuGraf.style.display = "none";
        // Se ocultan las opciones.
    if (!datosActuales || !window.picosMuestraLM) return alert("No hay datos de ajuste LM.");
        // Se valida que haya un ajuste activo.
    if (window.picosMuestraLM[0].fwhmMuestra === undefined) return alert("Debes ejecutar la Resta Instrumental primero.");
        // Es indispensable que el error instrumental haya sido restado antes de ver esto.
    const curvaTotal = generarCurvaTotalPura(datosActuales.x, window.picosMuestraLM);
        // Se suman todos los picos puros para hacer una sola línea de la muestra ideal.
    toggleGrafica("perfilPuroTotalLM", { x: datosActuales.x, y: Array.from(curvaTotal) }, "Deconvolución LM", "rgb(225, 215, 8)");
        // Se muestra u oculta esta línea.
});

// ==================================================
// Gráfica De Deconvolución General De PSO.
// ==================================================
document.getElementById("grafPerfilPuroPSO").addEventListener("click", () => {
    // Se configura el botón para prender la gráfica del material puro deducido por PSO.
    if (!enMenuGraficas && typeof menuGraf !== 'undefined') menuGraf.style.display = "none";
        // Se limpia la zona.
    if (!datosActuales || !window.picosMuestraPSO) return alert("No hay datos de ajuste PSO.");
        // Se chequea que la rutina PSO esté en la memoria.
    if (window.picosMuestraPSO[0].fwhmMuestra === undefined) return alert("Debes ejecutar la Resta Instrumental primero.");
        // Se prohíbe graficar si no se ha limpiado el efecto de la máquina.
    const curvaTotal = generarCurvaTotalPura(datosActuales.x, window.picosMuestraPSO);
        // Se computa la envolvente total purificada.
    toggleGrafica("perfilPuroTotalPSO", { x: datosActuales.x, y: Array.from(curvaTotal) }, "Deconvolución PSO", "rgb(109, 217, 11)");
        // Se manda al lienzo.
});

// ==================================================
// Gráfica De Deconvolución General Del Algoritmo Genético.
// ==================================================
document.getElementById("grafPerfilPuroGA").addEventListener("click", () => {
    // Se configura el botón para visualizar el resultado genético libre de distorsiones externas.
    if (!enMenuGraficas && typeof menuGraf !== 'undefined') menuGraf.style.display = "none";
        // Se cierra la caja desplegable.
    if (!datosActuales || !window.picosMuestraGA) return alert("No hay datos de ajuste GA.");
        // Se verifica que la data genética no esté vacía.
    if (window.picosMuestraGA[0].fwhmMuestra === undefined) return alert("Debes ejecutar la Resta Instrumental primero.");
        // Se exige el descuento instrumental previo.
    const curvaTotal = generarCurvaTotalPura(datosActuales.x, window.picosMuestraGA);
        // Se aglutinan los picos depurados genéticamente.
    toggleGrafica("perfilPuroTotalGA", { x: datosActuales.x, y: Array.from(curvaTotal) }, "Deconvolución GA", "rgb(200, 170, 205)");
        // Se cambia el estado del botón en la gráfica.
});

// ==================================================
// Gráfica De Deconvolución Por Picos De Levenberg-Marquardt.
// ==================================================
document.getElementById("grafDeconvPuraLM").addEventListener("click", () => {
    // Se configura el botón para ver los picos separados, delgados y reales (puros) que dictó LM.
    if (!enMenuGraficas && typeof menuGraf !== 'undefined') menuGraf.style.display = "none";
        // Se aparta el menú de control.
    if (!datosActuales || !window.picosMuestraLM) return alert("No hay ajuste LM calculado.");
        // Se previene un error por datos faltantes.
    DeconvolucionesPurasConRango("deconvPuraLM", window.picosMuestraLM, "Deconvolución LM", "rgb(255, 244, 10)");
        // Se ejecuta la rutina que grafica picos limpios por separado pidiendo el rango.
});

// ==================================================
// Gráfica De Deconvolución Por Picos De PSO.
// ==================================================
document.getElementById("grafDeconvPuraPSO").addEventListener("click", () => {
    // Se configura el botón para desmenuzar visualmente los picos puros logrados por PSO.
    if (!enMenuGraficas && typeof menuGraf !== 'undefined') menuGraf.style.display = "none";
        // Se retira el panel visualmente.
    if (!datosActuales || !window.picosMuestraPSO) return alert("No hay ajuste PSO calculado.");
        // Se asegura que haya modelo calculable.
    DeconvolucionesPurasConRango("deconvPuraPSO", window.picosMuestraPSO, "Deconvolución PSO", "rgb(128, 265, 13)");
        // Se dibujan las campanas sin el error instrumental.
});

// ==================================================
// Gráfica De Deconvolución Por Picos Del Algoritmo Genético.
// ==================================================
document.getElementById("grafDeconvPuraGA").addEventListener("click", () => {
    // Se configura el botón para graficar en solitario los picos prístinos que propuso el GA.
    if (!enMenuGraficas && typeof menuGraf !== 'undefined') menuGraf.style.display = "none";
        // Se esconde el elemento HTML.
    if (!datosActuales || !window.picosMuestraGA) return alert("No hay ajuste GA calculado.");
        // Se cerciora de tener picos de donde tirar líneas.
    DeconvolucionesPurasConRango("deconvPuraGA", window.picosMuestraGA, "Deconvolución GA", "rgb(235, 200, 241)");
        // Se invocan las funciones de trazado.
});

// ==================================================
// Gráfica De Residuos De Levenberg-Marquardt.
// ==================================================
document.getElementById("grafResiduosLM").addEventListener("click", () => {  
    // Se configura el botón que prende o apaga la línea de errores (residuos) del método LM en la gráfica de abajo.
    actualizarGraficaResiduos("LM", window.picosMuestraLM, "rgb(255, 175, 33)");
        // Se envía la orden con el nombre y color de la línea correspondiente.
});

// ==================================================
// Gráfica De Residuos De PSO.
// ==================================================
document.getElementById("grafResiduosPSO").addEventListener("click", () => {
    // Se configura el botón para mostrar qué tanto se equivocó la simulación PSO respecto a lo real.
    actualizarGraficaResiduos("PSO", window.picosMuestraPSO, "rgb(56, 135, 60)");
        // Se ordena calcular y mostrar esa diferencia.
});

// ==================================================
// Gráfica De Residuos Del Algoritmo Genético.
// ==================================================
document.getElementById("grafResiduosGA").addEventListener("click", () => {
    // Se configura el botón para poner en pantalla la desviación calculada por el algoritmo genético.
    actualizarGraficaResiduos("GA", window.picosMuestraGA, "rgb(116, 37, 164)");
        // Se dispara la actualización en el lienzo secundario.
});

// ==================================================
// Gráfica De Métricas.
// ==================================================
document.getElementById("btnGraficarMetricas").addEventListener("click", () => {
    // Se configura el botón principal que genera las barras para ver cuál ajuste matemático fue el mejor.
    if (!window.picosMuestraLM && !window.picosMuestraPSO && !window.picosMuestraGA) {
        // Se verifica que por lo menos un modelo haya sido procesado.
        return alert("Primero ejecuta al menos una optimización (LM, PSO o GA) antes de realizar la comparación de modelos.");
            // Si todo está vacío, no se puede hacer comparativa y se avisa.
    }
    if (!datosActuales?.y?.length) return alert("Faltan datos de la muestra.");
        // Se comprueba que existan datos originales para poder calificarlos.
    const { x, y } = datosActuales;
        // Se extraen los valores originales para usarlos en el examen.
    const evaluarMetricas = (picos) => {
        // Se crea una función pequeña interna que sirve como examinador de los picos.
        if (!picos || picos.length === 0) return { rwp: 0, gof: 0 };
            // Si a la función se le pasa un modelo vacío, devuelve cero calificación.
        const yCalc = new Float64Array(x.length);
            // Se prepara una hoja en blanco para el examen.
        generarCurvaTeoricaMutada(x, picos, yCalc);
            // Se dibuja la respuesta del modelo en la hoja en blanco.
        const Rwp = calcularRwp(y, yCalc), Rexp = calcularRexp(y, picos.length * 4);
            // Se sacan las calificaciones comparando lo que hizo el modelo con lo real.
        return { rwp: Rwp, gof: Rexp === 0 ? 0 : (Rwp / Rexp) ** 2 };
            // Se devuelven las notas de calidad (porcentaje de error y bondad de ajuste).
    };
    const metLM = evaluarMetricas(window.picosMuestraLM), metPSO = evaluarMetricas(window.picosMuestraPSO), metGA = evaluarMetricas(window.picosMuestraGA);
        // Se mandan a examinar los tres modelos al mismo tiempo y se guardan sus notas.
    graficaMetricas.data.datasets = [
        // Se rellenan las barras de la gráfica con las calificaciones obtenidas.
        { label: 'Rwp (%)', data: [metLM.rwp, metPSO.rwp, metGA.rwp], backgroundColor: 'rgba(54, 162, 235, 0.7)', borderColor: 'rgba(54, 162, 235, 1)',  borderWidth: 1 },
            // Se agrupan los errores Rwp en barras azules.
        { label: 'GoF', data: [metLM.gof, metPSO.gof, metGA.gof], backgroundColor: 'rgba(235, 54, 54, 0.7)', borderColor: 'rgba(235, 54, 54, 1)', borderWidth: 1 }
            // Se agrupan las puntuaciones GoF en barras rojas a un lado.
    ];
    graficaMetricas.update();
        // Se actualiza la imagen de la gráfica de barras.
    log("Gráfica de métricas comparativas actualizada exitosamente.");
        // Se deja registro de que el boletín de calificaciones se creó con éxito.
});


// ==================================================
// Menú De Manejo De Datos.
// ==================================================
const menuManejo = document.getElementById("menuManejo"); 
    // Se localiza en la interfaz el contenedor visual del menú de manejo de datos.
document.getElementById("btnManejo").addEventListener("click", () => { 
    // Se programa el botón correspondiente al manejo de datos para que se muestre o cierre el menú al ser presionado.
    alternarMenu(menuManejo); 
        // Se ordena mostrar u ocultar este menú utilizando la función de control que se creó previamente.
});

// ==================================================
// Corrección Del Desplazamiento.
// ==================================================
document.getElementById("corrCero").addEventListener("click", () => {
    // Se programa el botón de corrección del desplazamiento.
    menuManejo.style.display = "none"; 
        // Se oculta visualmente el menú de manejo de datos para despejar la interfaz de la pantalla.
    if (!datosActuales) return alert("No hay datos cargados.");
        // Se detiene el proceso y se muestra una advertencia si el sistema detecta que no hay información disponible.
    const textoPosicionReal = prompt("Introduce la posición 2θ REAL del pico de referencia:");
        // Se solicita al usuario que escriba el valor exacto y verdadero donde debería estar el punto de referencia.
    if (textoPosicionReal === null) return; 
        // Se cancela la operación inmediatamente si el usuario decide cerrar la ventana de solicitud de texto.
    const posicionReal = parseFloat(textoPosicionReal.replace(',', '.'));
        // Se convierte el texto introducido en un formato numérico, cambiando las comas por puntos si es necesario.
    const textoPosicionMedida = prompt("Introduce la posición 2θ que se ve en el gráfico para EL MISMO pico:");
        // Se solicita al usuario que escriba el valor donde actualmente aparece ese mismo punto en la gráfica.
    if (textoPosicionMedida === null) return; 
        // Se cancela la operación inmediatamente si el usuario decide cerrar esta segunda ventana de solicitud.
    const posicionMedida = parseFloat(textoPosicionMedida.replace(',', '.'));
        // Se convierte este segundo texto en un formato numérico adecuado para realizar cálculos matemáticos.
    if (isNaN(posicionReal) || isNaN(posicionMedida)) {
        // Se evalúa si alguno de los dos valores introducidos carece de un formato numérico válido.
        return alert("Valores inválidos. La corrección no se aplicó.");
            // Se interrumpe el proceso y se avisa al usuario que los datos proporcionados no sirven para el cálculo.
    }
    const desplazamiento = posicionMedida - posicionReal;
        // Se calcula la diferencia exacta entre la posición medida y la posición real para conocer el error.
    const corr = corregirCero(datosActuales, desplazamiento);
        // Se aplica la corrección a todos los datos actuales utilizando el error que acaba de ser calculado.
    if (Math.abs(desplazamiento) > 5) { 
        // Se verifica si el error calculado es mayor a cinco unidades, lo cual se considera una anomalía importante.
        const ok = confirm(`El desplazamiento calculado es ${desplazamiento.toFixed(4)}° es un desplazamiento grande. ¿Deseas aplicar igual la corrección?`);
            // Se pide al usuario una confirmación extra para aplicar el cambio, advirtiendo sobre el tamaño del error.
        if (!ok) return;
            // Se cancela la corrección por completo si el usuario rechaza continuar tras leer la advertencia.
    }
    datosActuales = corr;
        // Se reemplaza la información anterior con los nuevos datos que ya incluyen la corrección matemática.
    graficar(datosActuales, `Desplazamiento corregido = ${desplazamiento.toFixed(4)}°`, "blue");
        // Se dibuja nuevamente la gráfica utilizando los datos corregidos y mostrando el valor del ajuste realizado.
    log(`Corrección del desplazamiento aplicada. Error = ${desplazamiento.toFixed(4)}°`);
        // Se registra en el historial del sistema que el ajuste fue exitoso y se anota el valor del error corregido.
});
function corregirCero(data, desplazamiento) {
    // Se define un bloque de instrucciones encargado de restar el error calculado a cada posición horizontal.
    const xcorr = data.x.map(v => v - desplazamiento);
        // Se crea una nueva lista de valores horizontales restando el valor del desplazamiento a cada punto original.
    return { x: xcorr, y: [...data.y] };
        // Se entrega un nuevo conjunto de datos que combina los valores horizontales corregidos con los valores verticales originales.
}

// ==================================================
// Eliminación De Picos Espurios.
// ==================================================
document.getElementById("elimEspurios").addEventListener("click", () => {
    // Se programa el botón de eliminación de picos falsos.
    if (typeof menuManejo !== 'undefined') menuManejo.style.display = "none";
        // Se oculta el menú de manejo de datos.
    if (!datosActuales) return alert("No hay datos cargados.");
        // Se detiene el proceso y se muestra una advertencia si no se detecta información para analizar.
    const resultado = eliminarPicosEspurios(datosActuales, {
        // Se inicia el proceso de limpieza de datos.
        ventana: 5,
            // Se establece un grupo de revisión de cinco puntos seguidos para comparar cada valor.
        umbralSigma: 6,
            // Se define un límite de diferencia para considerar un punto como un error.
        reemplazarConMediana: true
            // Se indica que los errores encontrados deben ser reemplazados por el valor central de su grupo.
    });
        // Se cierra el bloque de opciones del proceso de limpieza.
    datosActuales = resultado.datos;
        // Se actualiza la información del sistema con los nuevos datos que ya no contienen los errores.
    graficar(datosActuales, "Picos espurios eliminados", "blue");
        // Se dibuja la gráfica nuevamente utilizando la información limpia y trazando la línea en color azul.
    const mensaje = `Eliminación aplicada: ${resultado.contador} picos espurios eliminados.`;
        // Se prepara un texto informativo que detalla la cantidad exacta de errores que fueron borrados.
    console.log(`[DRX-Clean] ${mensaje}`);
        // Se envía el texto informativo a la consola interna del navegador para fines de revisión.
    if (typeof log === 'function') log(mensaje);
        // Se registra el texto informativo en el historial visible del sistema.
});
function eliminarPicosEspurios(datos, opciones = {}) {
    // Se define un bloque de instrucciones para detectar y borrar puntos falsos o errores en la lectura.
    const {
        // Se extraen las opciones de configuración.
        ventana = 5,           
            // Se toma el tamaño del grupo de revisión, usando cinco como valor.
        umbralSigma = 6,       
            // Se toma el límite de tolerancia, usando seis como valor.
        reemplazarConMediana = true 
            // Se toma la decisión de reemplazo, usando el valor central.
    } = opciones;
        // Se cierra el bloque de extracción de opciones.
    const x = datos.x;
        // Se extrae y se guarda la lista completa de las posiciones horizontales originales.
    const yOriginal = datos.y;
        // Se extrae y se guarda la lista completa de las posiciones verticales originales.
    const yFiltrado = [...yOriginal];
        // Se crea una copia exacta de las posiciones verticales para poder modificarla sin alterar la original.
    let contador = 0;
        // Se inicia un contador en cero para llevar el registro de cuántos errores se van encontrando y corrigiendo.
    const mitad = Math.floor(ventana / 2);
        // Se calcula la mitad del tamaño del grupo de revisión para saber cuántos puntos revisar a cada lado.
    function calcularMediana(lista) {
        // Se crea una herramienta para encontrar el número que queda exactamente en el medio de una lista.
        const a = [...lista].sort((n1, n2) => n1 - n2);
            // Se hace una copia de la lista recibida y se ordenan sus números de menor a mayor.
        const m = Math.floor(a.length / 2);
            // Se encuentra la posición exacta que divide a la lista ordenada en dos partes iguales.
        return a.length % 2 ? a[m] : 0.5 * (a[m - 1] + a[m]);
            // Se entrega el número del medio si la cantidad es impar, o el promedio de los dos centrales si es par.
    }
    for (let i = mitad; i < yOriginal.length - mitad; i++) {
        // Se inicia un recorrido por todos los puntos, dejando un margen a los lados para poder formar los grupos de revisión.
        const entorno = yOriginal.slice(i - mitad, i + mitad + 1);
            // Se aísla el pequeño grupo de puntos vecinos que rodean al punto que se está evaluando en este momento.
        const mediana = calcularMediana(entorno);
            // Se calcula cuál es el valor central de este grupo de vecinos.
        const desviaciones = entorno.map(v => Math.abs(v - mediana));
            // Se mide qué tan lejos está cada vecino de ese valor central calculado.
        const mad = calcularMediana(desviaciones) || 0.6745; 
            // Se encuentra la diferencia típica del grupo, usando un valor de seguridad si el resultado llega a ser cero.
        const esOutlier = Math.abs(yOriginal[i] - mediana) > umbralSigma * (mad / 0.6745);
            // Se evalúa si el punto actual está exageradamente lejos del valor central comparado con la diferencia típica.
        const d2 = Math.abs(yOriginal[i + 1] - 2 * yOriginal[i] + yOriginal[i - 1]);
            // Se calcula qué tan afilado o puntiagudo es el punto actual comparándolo con sus dos vecinos más cercanos.
        const esAgudo = d2 > Math.max((yOriginal[i] - mediana) * 0.8, mad);
            // Se determina si la forma del punto es demasiado afilada para ser considerada un dato real.
        const esAislado = yOriginal[i] > 1.5 * yOriginal[i - 1] && 
            // Se revisa si el punto es mucho más alto que su vecino izquierdo.
                        yOriginal[i] > 1.5 * yOriginal[i + 1];
                            // Se revisa si el punto es mucho más alto que su vecino derecho.
        const picoRealPosible = yOriginal[i - 1] > 0.85 * yOriginal[i] || 
            // Se comprueba si el vecino izquierdo es lo suficientemente alto para sugerir que es un pico verdadero.
                        yOriginal[i + 1] > 0.85 * yOriginal[i];
                            // Se comprueba si el vecino derecho es lo suficientemente alto para sugerir que es un pico verdadero.
        if (esOutlier && esAgudo && esAislado && !picoRealPosible) {
            // Se verifica si el punto cumple con todas las condiciones de error: anormal, afilado, solitario y sin soporte.
                        yFiltrado[i] = reemplazarConMediana 
                            // Se decide cómo reparar el error encontrado en la lista copiada.
                        ? mediana 
                            // Se sustituye el valor erróneo por el valor central del grupo si esa fue la opción elegida.
                    : 0.5 * (yOriginal[i - 1] + yOriginal[i + 1]);
                        // Se sustituye el valor erróneo por el promedio de sus dos vecinos más cercanos como alternativa.
            contador++;
                // Se suma uno al registro de errores encontrados y corregidos exitosamente.
        }
    }
    return {
        // Se prepara el paquete de información final que será devuelto al terminar el recorrido.
        datos: { x, y: yFiltrado },
            // Se incluyen las posiciones horizontales intactas y las posiciones verticales ya corregidas.
        contador: contador
            // Se incluye el número total de errores que fueron eliminados durante el proceso.
    };
}

// ==================================================
// Rebinning.
// ==================================================
document.getElementById("rebinning").addEventListener("click", () => {
    // Se configura el botón de Rebinning.
    menuManejo.style.display = "none";
        // Se oculta visualmente el menú de manejo de datos para limpiar la vista en la pantalla.
    if (!datosActuales) {
        // Se verifica la existencia de información en el sistema antes de iniciar el cálculo.
        alert("No hay datos cargados.");
            // Se advierte al usuario mediante una alerta que es necesario cargar información primero.
        return;
            // Se detiene la ejecución del proceso al no contar con los datos necesarios.
    }
    const paso = parseFloat(
        // Se inicia la conversión a formato numérico del valor que proporcionará el usuario.
    prompt("Ingresa el paso de rebinning Δ2θ (ej. 0.02):", "0.02")
        // Se solicita al usuario que introduzca el nuevo tamaño del intervalo para agrupar los datos.
    );
        // Se cierra la instrucción de captura y conversión del nuevo tamaño de intervalo.
    if (isNaN(paso) || paso <= 0) {
        // Se evalúa si el texto introducido carece de un formato numérico válido o si es menor o igual a cero.
    alert("Paso inválido.");
        // Se muestra una advertencia en la pantalla indicando que el valor introducido no es aceptable.
    return;
        // Se interrumpe el procedimiento debido a la invalidez del número proporcionado.
    }
    const reagrupado = rebinningConservativo(datosActuales, paso);
        // Se ejecuta la función matemática que reagrupará la información utilizando el nuevo intervalo.
    datosActuales = reagrupado;
        // Se actualiza la memoria del sistema reemplazando la información anterior con los nuevos datos agrupados.
    graficar(datosActuales, `Rebinning Δ2θ = ${paso}`, "blue");
        // Se dibuja la gráfica nuevamente utilizando los datos reagrupados y trazando la línea en color azul.
    log(`Rebinning aplicado con paso Δ2θ = ${paso}.`);
        // Se registra en el historial del sistema que el proceso de reagrupación se completó con éxito.
});
function rebinningConservativo(datos, paso) {
    // Se define un bloque de instrucciones encargado de redistribuir los puntos en intervalos de tamaño constante.
    const { x, y } = datos;
        // Se extraen y se separan las listas de posiciones horizontales y verticales de la información recibida.
    const xMin = x[0];
        // Se extrae y se guarda el primer valor horizontal, el cual representa el inicio de la gráfica.
    const xMax = x[x.length - 1];
        // Se extrae y se guarda el último valor horizontal, el cual representa el final de la gráfica.
    const numIntervalos = Math.floor((xMax - xMin) / paso) + 1;
        // Se calcula la cantidad total de nuevos intervalos que caben entre el inicio y el final de la gráfica.
    const xNuevo = new Float64Array(numIntervalos);
        // Se crea una nueva lista vacía para guardar las nuevas posiciones horizontales.
    const yNuevo = new Float64Array(numIntervalos);
        // Se crea una nueva lista vacía para guardar las nuevas posiciones verticales.
    for (let i = 0; i < numIntervalos; i++) {
        // Se inicia un ciclo que preparará cada uno de los nuevos intervalos calculados.
        xNuevo[i] = xMin + i * paso;
            // Se asigna a cada nuevo intervalo su posición horizontal exacta sumando el tamaño del paso de forma progresiva.
        yNuevo[i] = 0.0;
            // Se establece la cantidad inicial de la posición vertical de cada intervalo en cero.
    }
    let j = 0;
        // Se crea un contador numérico que iniciará en cero para rastrear la posición en los datos originales.
    for (let i = 0; i < numIntervalos; i++) {
        // Se inicia un ciclo principal que recorrerá cada uno de los nuevos intervalos recién creados.
        const intervaloMin = xNuevo[i] - paso / 2;
            // Se calcula el límite izquierdo exacto del nuevo intervalo actual.
        const intervaloMax = xNuevo[i] + paso / 2;
            // Se calcula el límite derecho exacto del nuevo intervalo actual.
        while (
            // Se inicia un ciclo interno para encontrar desde qué punto original se debe empezar a leer.
            j < x.length - 1 &&
                // Se verifica que el contador no haya superado la cantidad total de datos originales.
            x[j] + (x[j + 1] - x[j]) / 2 < intervaloMin
                // Se comprueba si el punto original actual se encuentra completamente antes del inicio del nuevo intervalo.
        ) {
            j++;
                // Se avanza al siguiente punto original si el actual se quedó rezagado respecto al nuevo intervalo.
    }
    let k = j;
        // Se crea un segundo contador temporal para explorar los puntos originales que caen dentro del nuevo intervalo.
    while (k < x.length - 1) {
        // Se inicia un ciclo interno que evaluará los puntos originales mientras no se alcance el final de la lista.
        const dx = x[k + 1] - x[k];
            // Se calcula la distancia exacta que existe entre el punto original actual y el siguiente.
        const origMin = x[k] - dx / 2;
            // Se calcula el límite izquierdo del área que representa el punto original actual.
        const origMax = x[k] + dx / 2;
            // Se calcula el límite derecho del área que representa el punto original actual.
        const cruceMin = Math.max(intervaloMin, origMin);
            // Se determina el inicio del área donde el punto original y el nuevo intervalo se cruzan.
        const cruceMax = Math.min(intervaloMax, origMax);
            // Se determina el final del área donde el punto original y el nuevo intervalo se cruzan.
        if (cruceMax <= cruceMin) {
            // Se verifica si el punto original actual se encuentra completamente fuera del nuevo intervalo.
            if (origMin > intervaloMax) break;
                // Se interrumpe la exploración si el punto original ya superó por completo al nuevo intervalo.
            k++;
                // Se avanza al siguiente punto original si el actual quedó atrás del nuevo intervalo sin tocarlo.
            continue;
                // Se omite el resto del código y se reinicia el ciclo de exploración con el siguiente punto.
        }
        const fraccion = (cruceMax - cruceMin) / dx;
            // Se calcula qué porción o porcentaje del área del punto original quedó dentro del nuevo intervalo.
        yNuevo[i] += y[k] * fraccion;
            // Se suma al nuevo intervalo la porción proporcional correspondiente de la altura del punto original.
        k++;
            // Se avanza al siguiente punto original para comprobar si también forma parte del nuevo intervalo.
        }
    }
    return {
        // Se prepara el paquete con la información final para ser entregada al concluir el proceso.
        x: Array.from(xNuevo),
            // Se convierte la lista eficiente de nuevas posiciones horizontales a un formato estándar.
        y: Array.from(yNuevo)
            // Se convierte la lista eficiente de nuevas posiciones verticales a un formato estándar.
    };
}

// ==================================================
// Eliminación De Kα₂.
// ==================================================
document.getElementById("elimKa2").addEventListener("click", () => {
    // Se configura el botón de eliminación de Kα₂.
    menuManejo.style.display = "none";
        // Se oculta el menú de manejo de datos de la vista del usuario para despejar la pantalla.
    if (!datosActuales) return alert("No hay datos cargados.");
        // Se detiene la ejecución y se muestra una advertencia si el sistema no detecta información previa.
    const fuente = prompt("¿Qué fuente de radiación usas? (Cu, Co o Fe)").trim().toLowerCase();
        // Se solicita al usuario que indique el material de origen, eliminando espacios y usando minúsculas.
    let lambda1, lambda2, proporcion = 0.5;
        // Se preparan tres espacios en memoria para guardar las medidas de las ondas y su proporción matemática.
    switch (fuente) {
        // Se inicia un bloque de opciones múltiples basado en el material elegido por el usuario.
        case "cu":
            // Se define el caso específico si el usuario seleccionó cobre.
            lambda1 = 1.5406; lambda2 = 1.5444; break;
                // Se asignan los valores correspondientes al cobre y se finaliza este caso.
        case "co":
            // Se define el caso específico si el usuario seleccionó cobalto.
            lambda1 = 1.78897; lambda2 = 1.79285; break;
                // Se asignan los valores correspondientes al cobalto y se finaliza este caso.
        case "fe":
            // Se define el caso específico si el usuario seleccionó hierro.
            lambda1 = 1.93604; lambda2 = 1.93998; break;
                // Se asignan los valores correspondientes al hierro y se finaliza este caso.
        default:
            // Se establece una acción por defecto en caso de que el usuario haya escrito algo irreconocible.
            alert("Fuente no reconocida. Se usará Cu por defecto.");
                // Se muestra una advertencia indicando el error y avisando que se utilizarán los valores del cobre.
            lambda1 = 1.5406; lambda2 = 1.5444;
                // Se asignan los valores del cobre como medida de seguridad para evitar fallos del sistema.
    }
    datosActuales = eliminarKa2(datosActuales, lambda1, lambda2, proporcion);
        // Se ejecuta la operación matemática para limpiar los datos y se guarda el resultado reemplazando los anteriores.
    graficar(datosActuales, "Eliminación de Kα₂", "blue");
        // Se dibuja la gráfica nuevamente con la información limpia y se traza la línea de color azul.
    log("Eliminación de Kα₂ aplicada.");
        // Se registra en el historial del sistema que la operación de limpieza concluyó de manera exitosa.
});
function eliminarKa2(data, lambda1, lambda2, proporcion) {
    // Se define un bloque de instrucciones especializado en calcular y restar la señal secundaria sobrante.
    const x = data.x;
        // Se extrae la lista completa de posiciones horizontales para utilizarla en el cálculo.
    const y = data.y;
        // Se extrae la lista completa de posiciones verticales originales correspondientes a las alturas.
    const yCorregidaArreglo = [];
        // Se prepara una lista vacía para ir guardando paso a paso las nuevas alturas ya corregidas.
    for (let i = 0; i < x.length; i++) {
        // Se inicia un ciclo que analizará matemáticamente cada uno de los puntos registrados, uno por uno.
    const anguloTheta = (x[i] / 2) * Math.PI / 180;
        // Se convierte la posición horizontal de grados a radianes y se divide a la mitad para las fórmulas geométricas.
    const senoTheta2 = (lambda1 / lambda2) * Math.sin(anguloTheta);
        // Se calcula el valor proporcional correspondiente a la ubicación de la señal secundaria no deseada.
    if (senoTheta2 > 1) {
        // Se verifica que el resultado del cálculo sea válido y posible dentro de las reglas de la geometría.
        yCorregidaArreglo.push(y[i]);
            // Se guarda la altura original intacta si el cálculo anterior resulta matemáticamente imposible.
        continue;
            // Se interrumpe el cálculo para este punto específico y se avanza directamente al siguiente punto de la lista.
    }
    const anguloTheta2 = Math.asin(senoTheta2);
        // Se realiza la operación matemática inversa para encontrar el ángulo exacto de la señal secundaria.
    const dosTheta2 = 2 * anguloTheta2 * 180 / Math.PI;
        // Se convierte el ángulo recién calculado de regreso a grados y se duplica para ajustarlo a la escala normal.
    const y2 = interpolarBinario(x, yCorregidaArreglo, dosTheta2, i);
        // Se utiliza una herramienta de búsqueda para estimar la altura que tenía la gráfica en ese ángulo pasado.
    const intCorregida = Math.max(0, y[i] - proporcion * y2);
        // Se resta la porción de la señal secundaria y se asegura que el resultado de la altura nunca sea negativo.
    yCorregidaArreglo.push(intCorregida);
        // Se añade esta nueva altura completamente limpia a la lista de resultados corregidos.
    }
    return { x: [...x], y: yCorregidaArreglo };
        // Se entrega el paquete final con las posiciones horizontales originales y las alturas totalmente corregidas.
}
function interpolarBinario(xArr, yArr, xBuscado, maxIdx) {
    // Se define una herramienta de búsqueda para calcular valores intermedios en el trazo de la gráfica.
    if (maxIdx === 0) return 0;
        // Se devuelve un valor nulo si el sistema detecta que aún no hay puntos procesados donde buscar.
    if (xBuscado < xArr[0]) return 0;
        // Se devuelve un valor nulo si la posición que se busca se encuentra antes del primer punto registrado.
    if (xBuscado >= xArr[maxIdx - 1]) return yArr[maxIdx - 1];
        // Se devuelve el último valor conocido si la posición buscada sobrepasa el límite de los puntos ya procesados.
    let inicio = 0;
        // Se marca la primera posición disponible como el punto de inicio para el rango de búsqueda.
    let fin = maxIdx - 1;
        // Se marca la última posición disponible como el punto final para el rango de búsqueda.
    while (inicio <= fin) {
        // Se inicia un ciclo de búsqueda que irá reduciendo el rango a la mitad continuamente hasta hallar el punto.
        let medio = Math.floor((inicio + fin) / 2);
            // Se calcula y se selecciona la posición que se encuentra exactamente en el medio del rango de búsqueda actual.
        if (xArr[medio] === xBuscado) return yArr[medio];
            // Se entrega la altura exacta si el punto medio coincide perfectamente con la posición que se estaba buscando.
        if (xArr[medio] < xBuscado) inicio = medio + 1;
            // Se descarta la mitad inferior del rango si el punto buscado es numéricamente mayor que el valor medio.
        else fin = medio - 1;
            // Se descarta la mitad superior del rango si el punto buscado es numéricamente menor que el valor medio.
    }
    const i = fin;
        // Se guarda la posición del punto inferior más cercano a la ubicación exacta que se deseaba encontrar.
    const t = (xBuscado - xArr[i]) / (xArr[i + 1] - xArr[i]);
        // Se calcula matemáticamente el porcentaje de separación que existe entre los dos puntos conocidos más cercanos.
    return yArr[i] + t * (yArr[i + 1] - yArr[i]);
        // Se calcula y se entrega la altura estimada utilizando el porcentaje de separación obtenido en el paso anterior.
}

// ==================================================
// Resta De Fondo (ALS).
// ==================================================
document.getElementById("restaFondoALS").addEventListener("click", () => {
    // Se configura el botón de resta de fondo.
    if (!datosActuales) {
        // Se comprueba si existe información cargada en el sistema antes de comenzar.
        alert("No hay datos cargados.");
            // Se muestra un mensaje de alerta indicando que falta información para procesar.
        return;
            // Se detiene el proceso por completo si no hay datos disponibles en este momento.
    }
    const textoLambda = prompt(
        // Se solicita al usuario que introduzca el valor de suavizado deseado en la ventana emergente.
        "λ (Suavizado):\n1e5 (flexible) a 1e8 (rígido)",
        "1e6"
    );
    const textoP = prompt(
        // Se pide al usuario que introduzca el valor de asimetría necesario para el cálculo matemático.
        "p (Asimetría):\n0.001 – 0.01\n(0.001 estándar para DRX)",
        "0.001"
    );
    if (textoLambda === null || textoP === null) return;
        // Se cancela la operación inmediatamente si el usuario decide cerrar alguna de las ventanas de solicitud.
    const lambda = parseFloat(textoLambda);
        // Se convierte el texto introducido para el suavizado a un formato numérico procesable.
    const p = parseFloat(textoP);
        // Se convierte el texto introducido para la asimetría a un formato numérico procesable.
    if (
        // Se inicia la verificación de que ambos valores sean números correctos y aceptables.
        isNaN(lambda) || lambda <= 0 ||
        isNaN(p) || p <= 0 || p >= 1
    ) {
        alert("Valores inválidos para λ o p.");
            // Se advierte al usuario si alguno de los números introducidos no cumple con los límites establecidos.
        return;
            // Se interrumpe el cálculo debido a la invalidez de los valores proporcionados.
    }
    const maxY = Math.max(...datosActuales.y);
        // Se busca y se guarda el valor más alto de todas las alturas registradas en la gráfica.
    if (maxY === 0) {
        // Se revisa si la altura máxima es cero, lo cual indicaría un fallo severo en los datos originales.
        alert("La intensidad máxima es cero. No se puede normalizar.");
            // Se advierte al usuario que el cálculo matemático no puede continuar con una altura máxima nula.
        return;
            // Se aborta el proceso por completo ante la falta de alturas válidas para evaluar.
    }
    const yNorm = datosActuales.y.map(v => v / maxY);
        // Se dividen todas las alturas entre la altura máxima para estandarizar sus valores y facilitar el cálculo.
    const resultado = restarFondoALS_Penta(
        // Se ejecuta la fórmula matemática que calculará la línea base del fondo de la gráfica.
        { x: datosActuales.x, y: yNorm },
        lambda,
        p,
        15
    );
    const lineaBaseFinal = resultado.baseline.map(v => v * maxY);
        // Se regresa la línea base recién calculada a su escala original, multiplicándola por la altura máxima.
    const yCorregida = datosActuales.y.map(
        // Se crea una nueva lista de alturas restando la forma de la línea base a los valores originales.
        (v, i) => Math.max(0, v - lineaBaseFinal[i])
            // Se asegura mediante una comprobación matemática que el resultado de esta resta nunca produzca alturas negativas.
    );
    datosActuales.y = yCorregida;
        // Se reemplazan las alturas originales de la memoria con las nuevas alturas ya limpias del fondo.
    graficar(datosActuales, "Datos Corregidos (ALS)", "blue");
        // Se dibuja la gráfica nuevamente en la pantalla utilizando las alturas corregidas y una línea de color azul.
    log(`ALS aplicado (pentadiagonal): λ=${lambda}, p=${p}, Imax=${maxY}`);
        // Se guarda un registro escrito en el sistema confirmando que la limpieza de fondo se realizó de manera exitosa.
});
function restarFondoALS_Penta(datos, lambda, p, iteraciones) {
    // Se define un bloque de instrucciones encargado de estimar la forma general del fondo de la gráfica.
    const y = datos.y;
        // Se extraen las alturas ya estandarizadas para utilizarlas a lo largo del proceso matemático.
    const n = y.length;
        // Se cuenta y se guarda la cantidad total de puntos que serán procesados en esta función.
    let w = new Array(n).fill(1);
        // Se prepara una lista de pesos iniciales, asignando un nivel de importancia equivalente a cada punto.
    let z = new Array(n).fill(0);
        // Se prepara una lista vacía que servirá para ir construyendo la forma de la línea del fondo paso a paso.
    for (let k = 0; k < iteraciones; k++) {
        // Se inicia un ciclo que repetirá todas las operaciones matemáticas varias veces para afinar la precisión.
        z = resolverALS_Pentadiagonal(y, w, lambda);
            // Se calcula una nueva estimación de la línea de fondo utilizando la información y los pesos actuales.
        for (let i = 0; i < n; i++) {
            // Se revisan absolutamente todos los puntos para poder ajustar sus pesos individualmente.
            w[i] = (y[i] > z[i]) ? p : (1 - p);
                // Se asigna un peso diferente dependiendo de si el punto original se encuentra por encima o por debajo de la línea estimada.
        }
    }
    return { baseline: z };
        // Se entrega el resultado de la línea de fondo definitiva después de completar todas las repeticiones de mejora.
}
function resolverALS_Pentadiagonal(y, w, lambda) {
    // Se define un bloque de instrucciones para organizar adecuadamente las ecuaciones necesarias para este método.
    const n = y.length;
        // Se obtiene el número total de alturas para preparar el tamaño exacto de las listas matemáticas de apoyo.
    const a = new Array(n).fill(0); 
        // Se crea la primera lista de apoyo, llenándola de ceros inicialmente, para la resolución de las ecuaciones.
    const b = new Array(n).fill(0); 
        // Se crea la segunda lista de apoyo para organizar y trasladar los números durante el cálculo.
    const c = new Array(n).fill(0); 
        // Se crea la tercera lista central de apoyo, la cual soportará las operaciones matemáticas principales.
    const d = new Array(n).fill(0); 
        // Se crea la cuarta lista de apoyo que ayudará a equilibrar la estructura de las ecuaciones.
    const e = new Array(n).fill(0); 
        // Se crea la quinta y última lista de apoyo requerida por esta técnica matemática en particular.
    const ladoDerecho = new Array(n).fill(0);
        // Se prepara una lista especial para almacenar los resultados objetivo que espera alcanzar cada ecuación.
    for (let i = 0; i < n; i++) {
        // Se inicia un ciclo principal diseñado para llenar todas las listas de apoyo con sus valores definitivos.
        if (i === 0 || i === n - 1) {
            // Se asignan reglas matemáticas de cálculo especiales exclusivas para el primer y el último punto de la gráfica.
            c[i] = w[i] + lambda;
                // Se calcula el valor central para los extremos utilizando el suavizado.
        } else if (i === 1 || i === n - 2) {
            // Se asignan reglas matemáticas distintas para tratar el segundo y el penúltimo punto de manera diferente.
            c[i] = w[i] + 5 * lambda;
                // Se calcula el valor central para estos puntos intermedios otorgándoles una mayor influencia del suavizado.
        } else {
            // Se establecen las reglas de cálculo generales que se aplicarán a la gran mayoría de los puntos restantes.
            c[i] = w[i] + 6 * lambda;
                // Se calcula el valor central estándar aplicando el nivel máximo de influencia del suavizado permitido.
        }
        if (i < n - 1) {
            // Se rellenan los valores de la cuarta lista de apoyo siempre y cuando el contador no haya llegado al último punto.
            d[i] = (i === 0 || i === n - 2) ? -2 * lambda : -4 * lambda;
                // Se asignan valores negativos dependientes de su ubicación para mantener el equilibrio en las fórmulas.
        }
        if (i < n - 2) {
            // Se rellenan los valores de la quinta lista de apoyo deteniendo el proceso dos posiciones antes de llegar al final.
            e[i] = lambda;
            // Se transfiere el valor inalterado del suavizado hacia esta lista de apoyo específica.
        }
        if (i >= 1) b[i] = d[i - 1];
            // Se copia información de la cuarta lista hacia la segunda para crear enlaces entre las distintas ecuaciones.
        if (i >= 2) a[i] = e[i - 2];
            // Se copia información de la quinta lista hacia la primera para terminar de enlazar toda la estructura matemática.
        ladoDerecho[i] = w[i] * y[i];
            // Se multiplica el nivel de importancia actual por la altura estandarizada para definir la meta de la ecuación.
    }
    return resolverPentadiagonal_Thomas(a, b, c, d, e, ladoDerecho);
        // Se envía toda esta información perfectamente estructurada a un proceso acelerado para encontrar la solución del fondo.
}
function resolverPentadiagonal_Thomas(a, b, c, d, e, f) {
    // Se define un bloque de instrucciones que resuelve el complejo conjunto de ecuaciones de una forma excepcionalmente rápida.
    const n = f.length;
        // Se identifica mediante un conteo la cantidad total de ecuaciones entrelazadas que deben ser resueltas.
    const x = new Array(n);
        // Se prepara una lista completamente vacía donde se irán guardando las alturas finales correspondientes a la línea de fondo.
    for (let i = 0; i < n - 2; i++) {
        // Se inicia un proceso de reducción en cascada que simplifica progresivamente las ecuaciones de arriba hacia abajo.
        if (Math.abs(c[i]) < 1e-12) c[i] = 1e-12;
            // Se previene de manera preventiva un error grave garantizando que el sistema jamás intente realizar una división entre cero.
        let m1 = b[i + 1] / c[i];
            // Se calcula un primer factor de proporción destinado a eliminar una de las variables sobrantes del sistema actual.
        c[i + 1] -= m1 * d[i];
            // Se actualiza el valor de la lista central utilizando el primer factor de proporción que se acaba de calcular.
        d[i + 1] -= m1 * e[i];
            // Se actualiza de igual manera el valor correspondiente dentro de la cuarta lista de apoyo.
        f[i + 1] -= m1 * f[i];
            // Se ajustan los resultados meta para que mantengan la concordancia con la simplificación que se está llevando a cabo.
        let m2 = a[i + 2] / c[i];
            // Se calcula de inmediato un segundo factor de proporción que servirá para seguir reduciendo el volumen de las ecuaciones.
        b[i + 2] -= m2 * d[i];
            // Se actualiza la información dentro de la segunda lista basándose en el segundo factor recién obtenido.
        c[i + 2] -= m2 * e[i];
            // Se continúa actualizando la lista central para asegurar que la estructura general conserve su estabilidad.
        f[i + 2] -= m2 * f[i];
            // Se vuelve a ajustar la lista de resultados meta para reflejar correctamente este último nivel de reducción.
    }
    let m = b[n - 1] / c[n - 2];
        // Se realiza un cálculo de ajuste de proporción exclusivo, destinado a resolver la parte final del conjunto de listas.
    c[n - 1] -= m * d[n - 2];
        // Se aplica el último ajuste matemático que resulta necesario efectuar sobre la lista central de operaciones.
    f[n - 1] -= m * f[n - 2];
        // Se aplica el último ajuste de reducción sobre los resultados meta para finalizar la primera fase del proceso.
    x[n - 1] = f[n - 1] / c[n - 1];
        // Se calcula matemáticamente y de forma directa la respuesta definitiva que corresponde a la última posición de la gráfica.
    x[n - 2] = (f[n - 2] - d[n - 2] * x[n - 1]) / c[n - 2];
        // Se calcula la respuesta perteneciente a la penúltima posición, utilizando como apoyo la respuesta que se acaba de encontrar.
    for (let i = n - 3; i >= 0; i--) {
        // Se inicia un proceso de retroceso continuo diseñado para despejar todas las demás respuestas, avanzando desde el final hacia el principio.
        x[i] = (
            // Se plantea la operación matemática final que resolverá la ecuación específica correspondiente a la posición evaluada.
            f[i]
            - d[i] * x[i + 1]
            - e[i] * x[i + 2]
        ) / c[i];
            // Se concluye el cálculo apoyándose progresivamente en las respuestas consolidadas que ya fueron obtenidas en los ciclos anteriores.
    }
    return x;
        // Se entrega la lista completa, finalizada y ordenada de resultados, la cual representa la forma exacta de la línea base buscada.
}


// ==================================================
// Menú De Calibración Del Estándar.
// ==================================================
const menuDeCalibracionDelEstandar = document.getElementById("menuDeCalibracionDelEstandar"); 
    // Se localiza en la interfaz el contenedor visual del menú de calibración del estándar.
document.getElementById("btnDeCalibracionDelEstandar").addEventListener("click", () => { 
    // Se configura el botón correspondiente a la calibración del estándar para que se muestre o cierre el menú al ser presionado.
    alternarMenu(menuDeCalibracionDelEstandar); 
        // Se ordena mostrar u ocultar este menú utilizando la función de control que se creó previamente.
});

// ==================================================
// Detección De Picos Del Estándar.
// ==================================================
document.getElementById("btnDetectarPicosEstandar").addEventListener("click", () => {
    // Se programa el botón de detección de picos del estándar.
    if (typeof menuDeCalibracionDelEstandar !== 'undefined') menuDeCalibracionDelEstandar.style.display = "none";
        // Se oculta el menú de calibración del estándar.
    if (!estandarProcesado || !estandarProcesado.x || estandarProcesado.x.length === 0) { alert("No hay datos de estándar cargados."); return; }
        // Se verifica la existencia de los datos cargados, deteniendo el proceso y advirtiendo al usuario si carece de información.
    const umbralIntInput = prompt("Intensidad mínima del pico del estándar (ej. 50):", "50");
        // Se solicita al usuario que ingrese la altura mínima requerida para validar un pico.
    if (umbralIntInput === null) return;
        // Se cancela la operación si el usuario cierra la ventana de solicitud de texto.
    const umbralInt = parseFloat(umbralIntInput.replace(',', '.'));
        // Se convierte el texto introducido a formato numérico, reemplazando las comas por puntos.
    if (isNaN(umbralInt)) { alert("Valor numérico invalido."); return; }
        // Se evalúa si el valor convertido es un número, advirtiendo al usuario y deteniendo el cálculo si no lo es.
    const picosEstandar = detectarPicosEstandar(estandarProcesado, umbralInt);
        // Se ejecuta el proceso para buscar los picos utilizando los datos y el límite elegido.
    window.picosEstandar = picosEstandar;
        // Se guardan los picos encontrados en la memoria del sistema.
    graficarEstandarConPicos(estandarProcesado, picosEstandar);
        // Se dibuja en la pantalla la gráfica del estándar junto con las marcas de los picos.
    log(`Estándar con: ${picosEstandar.length} picos detectados.`);
        // Se registra en el historial interno la cantidad de picos que superaron la evaluación.
    picosEstandar.forEach((p, i) => log(`Pico: ${i + 1}   2θ: ${p.x.toFixed(4)}°   Intensidad: ${p.y.toFixed(0)}`));
        // Se anota en el registro la posición horizontal y vertical de cada pico detectado.
});
    // Se finaliza el bloque de instrucciones asignado al botón de detección del estándar.
function graficarEstandarConPicos(datos, picos) {
    // Se define un bloque de instrucciones para dibujar la curva del estándar junto a sus picos.
    if (typeof grafica === 'undefined' || !grafica) { alert("Gráfica principal no localizada en el entorno."); return; }
        // Se comprueba la disponibilidad del área de dibujo, deteniendo la tarea si esta no se encuentra activa.
    grafica.data.datasets = [
        // Se prepara la configuración de los grupos visuales que se mostrarán en la pantalla.
        { label: "Estándar", data: datos.x.map((xv, i) => ({ x: xv, y: datos.y[i] })), borderColor: "gray", backgroundColor: "gray", borderWidth: 1, pointRadius: 0, fill: false, tension: 0 },
            // Se configura la línea del estándar para que se muestre en color gris y sin marcas individuales.
        { label: "Picos Estándar", type: "scatter", data: picos.map(p => ({ x: p.x, y: p.y })), borderColor: "rgb(0, 0, 0)", backgroundColor: "rgb(0, 0, 0)", pointRadius: 4, showLine: false }
            // Se configuran las marcas negras sueltas que representarán a los picos encontrados.
    ];
        // Se termina de agrupar la información visual requerida para el dibujo.
    grafica.update();
        // Se ordena al sistema visual que aplique los cambios y actualice la imagen mostrada.
}
    // Se finaliza el bloque de instrucciones dedicado a la representación gráfica del estándar.
function detectarPicosEstandar(datos, umbralIntensidad) {
    // Se define un proceso de cálculo para localizar las posiciones de los picos.
    const { x, y } = datos, n = x.length;
        // Se extraen las posiciones horizontales y verticales de la información, y se cuenta la cantidad de registros.
    if (n < 5) return [];
        // Se interrumpe el cálculo entregando una lista vacía si no existe la cantidad de información requerida.
    const step = x[1] - x[0], m = Math.max(2, Math.round(0.05 / step)), norm = (2 * m - 1) * (2 * m + 1) * (2 * m + 3);
        // Se calcula la distancia entre registros, el margen de revisión y un factor matemático estabilizador.
    const sgCoefs = new Float64Array(2 * m + 1), ys = new Float64Array(n);
        // Se preparan listas numéricas para almacenar factores de corrección y las alturas estabilizadas.
    for (let j = -m; j <= m; j++) sgCoefs[j + m] = (3 * (3 * m * m + 3 * m - 1 - 5 * j * j)) / norm;
        // Se calculan y se guardan los factores de corrección que ayudarán a limpiar el ruido de la señal.
    for (let i = 0; i < n; i++) {
        // Se inicia un ciclo para revisar y estabilizar cada una de las posiciones registradas.
        let sum = 0;
            // Se establece un acumulador inicial en cero para sumar el resultado de las correcciones de la zona.
        for (let j = -m; j <= m; j++) {
            // Se inicia un ciclo para evaluar a los vecinos del punto mediante los factores de corrección.
            let idx = i + j;
                // Se calcula la posición del punto vecino que será sometido a la evaluación.
            idx = idx < 0 ? -idx : (idx >= n ? 2 * n - 2 - idx : idx);
                // Se aplica un efecto de reflejo en los bordes para evitar salidas de los límites de la lista.
            sum += y[idx] * sgCoefs[j + m];
                // Se multiplica la altura del vecino por su factor de corrección y se añade el resultado al acumulador.
        }
            // Se concluye la evaluación de los vecinos para el punto analizado.
        ys[i] = sum;
            // Se guarda el resultado de la suma como la altura estabilizada para este punto.
    }
        // Se termina el proceso de estabilización para la curva.
    const w = Math.max(1, Math.round(0.08 / step)), d2 = new Float64Array(n), picos = [];
        // Se determina el ancho de la zona a evaluar, se prepara una lista para medir la curvatura y otra para guardar resultados.
    for (let i = w; i < n - w; i++) d2[i] = ys[i - w] - 2 * ys[i] + ys[i + w];
        // Se calcula la tasa de cambio de la curva para descubrir en qué lugares la figura apunta hacia abajo.
    for (let i = w + 1; i < n - w - 1; i++) {
        // Se inicia un recorrido para encontrar las posiciones que cumplen con los criterios de un pico.
        if (d2[i] < 0 && d2[i] <= d2[i - 1] && d2[i] <= d2[i + 1]) {
            // Se verifica si la posición se encuentra en la zona curvada de una elevación.
            let left = i, right = i, maxIdx = -1;
                // Se marcan los límites iniciales y se prepara un registro para rastrear la posición de altura máxima.
            while (left > 0 && d2[left] < 0) left--;
                // Se empuja el límite izquierdo hasta que la curva deje de apuntar hacia abajo, encontrando la base.
            while (right < n - 1 && d2[right] < 0) right++;
                // Se empuja el límite derecho hasta que la curva cambie su forma, encontrando el otro extremo.
            for (let j = left + 1; j < right; j++) {
                // Se examinan las posiciones ubicadas dentro de la elevación delimitada.
                if (ys[j] >= ys[j - 1] && ys[j] > ys[j + 1]) { maxIdx = j; break; }
                    // Se localiza la posición que supera a sus vecinos, marcándola como el pico de la elevación.
            }
                // Se finaliza la búsqueda de la altura para esta elevación.
            if (maxIdx === -1) continue;
                // Se abandona la evaluación de esta zona si no se logró localizar un pico.
            const xPico = x[maxIdx], yPico = y[maxIdx], divisor = right - left === 0 ? 1 : right - left;
                // Se extraen las coordenadas del pico descubierto y se calcula el ancho de la base para evitar divisiones por cero.
            const fondo = ys[left] + ((maxIdx - left) / divisor) * (ys[right] - ys[left]);
                // Se calcula una línea de fondo debajo del pico para medir su altura relativa.
            if (yPico < umbralIntensidad || (ys[maxIdx] - fondo) < 0.03 * yPico) continue;
                // Se rechaza el pico si su altura no alcanza el límite o si es muy pequeño respecto a su línea de fondo.
            const tolerancia = 0.05 + 0.002 * xPico;
                // Se establece un margen de separación de seguridad que se ajusta a la posición horizontal.
            let esNuevo = true;
                // Se activa un indicador que asume que este pico es un hallazgo nuevo.
            for (let p of picos) {
                // Se compara el pico con el resto de los picos que ya han sido guardados en la lista.
                if (Math.abs(p.x - xPico) < tolerancia) {
                    // Se comprueba si la posición del pico choca con otra ya registrada.
                    esNuevo = false;
                        // Se apaga el indicador de novedad al confirmar que el pico entra en conflicto con uno existente.
                    if (yPico > p.y) { p.x = xPico; p.y = yPico; p.idx = maxIdx; }
                        // Se reemplaza la información almacenada con los datos del nuevo pico en caso de que este sea de mayor altura.
                    break;
                        // Se detiene la comparación contra los demás resultados, asumiendo el choque como resuelto.
                }
                    // Se concluye la prueba de conflicto de cercanía para el resultado.
            }
                // Se termina de verificar la lista de resultados para asegurar que no hay otros conflictos.
            if (esNuevo) picos.push({ x: xPico, y: yPico, idx: maxIdx });
                // Se añade el pico a la lista de resultados si mantuvo su condición de hallazgo nuevo.
        }
            // Se finaliza el bloque de pruebas para esta zona curvada hacia abajo.
    }
        // Se termina de recorrer las posiciones susceptibles de formar picos.
    return picos.sort((a, b) => a.x - b.x);
        // Se entrega la lista de resultados, ordenándola de izquierda a derecha.
}
    // Se concluye el procedimiento de cálculo destinado a identificar los picos.

// ==================================================
// FWHM Geométrico Del Estándar.
// ==================================================
document.getElementById("btnCalcularFWHMEstandar").addEventListener("click", () => {
    // Se programa el botón para calcular la anchura del estándar al ser presionado.
    if (typeof menuDeCalibracionDelEstandar !== 'undefined') menuDeCalibracionDelEstandar.style.display = "none";
        // Se oculta el menú de calibración de la vista si este se encuentra definido en el sistema.
    if (!window.picosEstandar || window.picosEstandar.length === 0) { alert("Primero debes detectar los picos del estándar."); return; }
        // Se verifica la existencia de los picos, deteniendo la orden y advirtiendo al usuario si falta información.
    window.fwhmInstrumental = calcularFWHMParaPicos(estandarProcesado, window.picosEstandar);
        // Se ejecuta el cálculo de anchura para los picos y se guarda el resultado en la memoria del sistema.
    log("Cálculo de FWHM instrumental completado.");
        // Se anota en el historial interno la conclusión del cálculo de anchura.
    window.fwhmInstrumental.forEach((r, i) => log(`Pico: ${i + 1}   2θ: ${r.x.toFixed(4)}°   FWHM: ${r.fwhm.toFixed(4)}°`));
        // Se registra en el historial la posición y la anchura de cada pico evaluado.
});
    // Se da por finalizado el bloque de instrucciones asignado a este botón.
function calcularFWHMParaPicos(datos, picos) {
    // Se define un procedimiento para medir la anchura a la mitad de la altura de los picos.
    const { x, y } = datos, resultados = [];
        // Se extraen las listas de posiciones y alturas, y se prepara una lista para los resultados.
    for (let p of picos) {
        // Se inicia un ciclo para evaluar la anchura de cada uno de los picos.
        const hm = p.y / 2;
            // Se determina el valor que corresponde a la mitad de la altura del pico en evaluación.
        let l = p.idx, r = p.idx;
            // Se establece la posición central del pico como punto de partida para buscar los bordes.
        while (l > 0 && y[l] > hm) l--;
            // Se desplaza la búsqueda hacia la izquierda mientras la curva supere la mitad calculada.
        while (r < x.length - 1 && y[r] > hm) r++;
            // Se desplaza la búsqueda hacia la derecha mientras la curva se mantenga por encima de la marca.
        const xL = y[l + 1] !== y[l] ? x[l] + (hm - y[l]) * (x[l + 1] - x[l]) / (y[l + 1] - y[l]) : x[l];
            // Se calcula la posición horizontal del borde izquierdo utilizando una relación de proporción.
        const xR = y[r] !== y[r - 1] ? x[r - 1] + (hm - y[r - 1]) * (x[r] - x[r - 1]) / (y[r] - y[r - 1]) : x[r];
            // Se calcula la ubicación horizontal del borde derecho aplicando el mismo criterio de proporción.
        const fwhm = xR - xL;
            // Se resta la posición del borde izquierdo al derecho para obtener la medida total de la anchura.
        if (fwhm > 0 && fwhm < (x[x.length - 1] - x[0])) resultados.push({ x: p.x, y: p.y, fwhm });
            // Se agrega la medida a los resultados si la anchura es un número positivo y menor a la extensión total.
        else log(`Anomalía detectada en el pico en 2θ: ${p.x}.   FWHM calculado: ${fwhm}.   Se omitirá este pico.`);
            // Se documenta una advertencia en el registro y se descarta el pico si la medida resulta ser un valor ilógico.
    }
        // Se termina de analizar y medir la anchura para todos los picos listados.
    return resultados;
        // Se devuelven las medidas de anchura obtenidas para su uso en el sistema.
}
    // Se concluye el procedimiento de cálculo de anchuras para los picos.

// ==================================================
// Función Pseudo-Voigt.
// ==================================================
function pseudoVoigt(x, amplitud, centro, fwhm, eta) {
    // Se define una fórmula matemática para trazar la forma de un pico utilizando un modelo combinado.
    if (fwhm <= 0) return 0;
        // Se devuelve un valor nulo si la anchura del pico es menor o igual a cero para evitar divisiones inválidas.
    eta = Math.max(0, Math.min(1, eta));
        // Se restringe el valor de la proporción para que permanezca siempre dentro de los límites de cero y uno.
    const dx = (x - centro) / (fwhm / 2.0), dx2 = dx * dx;
        // Se calcula la distancia desde la posición evaluada hasta el centro del pico y se multiplica por sí misma.
    return amplitud * (eta * (1 / (1 + dx2)) + (1 - eta) * Math.exp(-Math.LN2 * dx2));
        // Se calcula y se entrega la altura de la curva combinando dos ecuaciones matemáticas según la proporción asignada.
}

// ==================================================
// Suma De Múltiples Perfiles.
// ==================================================
function sumarMultiplesPicos(x, picos) {
    // Se define un procedimiento para calcular la intensidad total sumando las contribuciones de varios picos.
    let sum = 0;
        // Se prepara un acumulador numérico en cero para reunir el resultado de las sumas.
    for (let p of picos) if (Math.abs(x - p.x) <= 15 * p.fwhm) sum += pseudoVoigt(x, p.amplitud, p.x, p.fwhm, p.eta);
        // Se evalúa cada pico y se suma su intensidad al acumulador si se encuentra dentro de su margen de influencia.
    return sum;
        // Se entrega el valor de la suma total para la posición evaluada.
}
    // Se concluye el procedimiento de sumatoria de picos.
function generarCurvaTeorica(xArr, picos) {
    // Se define un proceso para construir la silueta de la gráfica teórica a partir de los picos.
    const n = xArr.length, yArr = new Float64Array(n);
        // Se cuenta la cantidad de posiciones y se prepara un arreglo numérico para almacenar las intensidades calculadas.
    for (let p of picos) {
        // Se inicia un recorrido para procesar la forma de cada pico de manera individual.
        const limite = 15 * p.fwhm;
            // Se establece un margen de influencia para el pico delimitando el área donde su intensidad es representativa.
        for (let i = 0; i < n; i++) {
            // Se inicia un ciclo para someter a evaluación todas las posiciones horizontales disponibles.
            const dif = xArr[i] - p.x;
                // Se cuantifica la separación entre la posición evaluada y el eje central del pico.
            if (dif > limite) break;
                // Se interrumpe el ciclo si la posición ya rebasó el margen derecho de influencia del pico.
            if (dif >= -limite) yArr[i] += pseudoVoigt(xArr[i], p.amplitud, p.x, p.fwhm, p.eta);
                // Se calcula y se suma la intensidad del pico a la posición en caso de hallarse dentro del margen izquierdo.
        }
            // Se finaliza el ciclo de evaluación de posiciones para la silueta de este pico.
    }
        // Se concluye el recorrido de trazado general para toda la configuración de picos.
    return yArr;
        // Se entrega el arreglo numérico con todas las intensidades, el cual conforma la curva teórica.
}
    // Se da por finalizado el proceso de construcción de la gráfica teórica.

// ==================================================
// Optimización del Estándar Por Levenberg-Marquardt.
// ==================================================
document.getElementById("btnLMEstandar").addEventListener("click", () => {
    // Se instruye al botón de calibración instrumental para desencadenar el proceso al recibir un clic.
    if (typeof menuDeCalibracionDelEstandar !== 'undefined') menuDeCalibracionDelEstandar.style.display = "none";
        // Se oculta el menú de calibración del estándar.
    if (!estandarProcesado || !window.picosEstandar || window.picosEstandar.length === 0) { alert("Faltan datos del patrón estándar o no se han detectado sus picos crudos."); return; }
        // Se escudriña la disponibilidad de los datos patronales y sus picos primarios, paralizando el acto de faltar alguno.
    const etaInput = prompt("Valor inicial de (η) para el Estándar [0 = Gauss, 1 = Lorentz]:", "0.5");
        // Se exhorta al operador a ingresar la mixtura basal de perfil que regirá la calibración del equipo.
    if (etaInput === null) return;
        // Se desestima la calibración si el operador omite la captura cerrando la ventana de diálogo.
    const etaInicial = parseFloat(etaInput.replace(',', '.'));
        // Se decodifica la cadena de texto ingresada hacia una magnitud decimal, homologando posibles caracteres de separación.
    if (isNaN(etaInicial) || etaInicial <= 0 || etaInicial >= 1) { alert("Valor de η inválido."); return; }
        // Se censura el progreso si la magnitud decodificada resulta ajena a la aritmética o escapa a sus límites lícitos.
    const iteracionesInput = prompt("Número de iteraciones para la calibración LM:", "20");
        // Se requiere al operador pautar la cantidad de embates iterativos con los que se pulirá el ajuste.
    if (iteracionesInput === null) return;
        // Se suspende el cómputo de calibración ante la evasiva del operador a suministrar este parámetro.
    const iteraciones = parseInt(iteracionesInput, 10);
        // Se destila la cifra ingresada para asegurarla como un valor íntegro cardinal de base diez.
    if (isNaN(iteraciones) || iteraciones <= 0) return;
        // Se aborta la misión de cómputo si el valor destilado resulta inoperable o absurdo.
    window.picosEstandarLM = optimizarLevenbergMarquardt(estandarProcesado.x, estandarProcesado.y, window.picosEstandar, iteraciones, etaInicial);
        // Se invoca el motor de ajuste no lineal para depurar los picos del estándar y se fijan en la memoria.
    window.fwhmInstrumental = window.picosEstandarLM.map(p => ({ x: p.x, fwhm: p.fwhm, eta: p.eta }));
        // Se extrae y se confina la firma instrumental consolidada, despojándola de atributos superfluos para usos futuros.
    const curvaTeoricaEstandar = new Float64Array(estandarProcesado.x.length);
        // Se reserva un lecho numérico estático de amplitud idéntica a la resolución del difractograma base.
    generarCurvaTeoricaMutada(estandarProcesado.x, window.picosEstandarLM, curvaTeoricaEstandar);
        // Se edifica el difractograma sintético del equipo vertiendo las contribuciones de los picos depurados sobre el lecho.
    graficarAjusteLMEstandar(estandarProcesado, curvaTeoricaEstandar, window.picosEstandarLM);
        // Se traslada la orquestación de datos originales, datos sintéticos y puntos álgidos hacia el lienzo gráfico.
    log(`Calibración instrumental LM finalizada.`);
        // Se inscribe en el bitácora del sistema la rúbrica de culminación para este trámite instrumental.
    window.fwhmInstrumental.forEach((p, i) => log(`Pico LM Estándar: ${i + 1}   2θ: ${p.x.toFixed(4)}°   FWHM_inst: ${p.fwhm.toFixed(4)}°   η_inst: ${p.eta.toFixed(3)}`));
        // Se desglosa y se inscribe individualmente la anatomía de cada aberración instrumental detectada.
});
    // Se da por clausurado el bloque de instrucciones operativas encomendado al botón de calibración.
function graficarAjusteLMEstandar(datos, yTeorica, picos) {
    // Se concibe el andamiaje gráfico destinado a plasmar la calibración del equipo radiográfico.
    if (typeof grafica === 'undefined' || !grafica) { alert("Gráfica principal no localizada."); return; }
        // Se fiscaliza la entereza del objeto gráfico en el entorno, bloqueando el trazado de presentarse corrupciones.
    grafica.data.datasets = [
        // Se orquestan los vectores de datos y sus atuendos visuales para componer la imagen final.
        { label: "Estándar", data: datos.x.map((xv, i) => ({ x: xv, y: datos.y[i] })), borderColor: "gray", backgroundColor: "gray", borderWidth: 1, pointRadius: 0, fill: false, tension: 0 },
            // Se designa la tonalidad ceniza y un trazo liso para representar los ecos crudos del estándar.
        { label: "Ajuste LM Estándar", data: datos.x.map((xv, i) => ({ x: xv, y: yTeorica[i] })), borderColor: "rgb(251, 192, 45)", backgroundColor: "rgb(251, 192, 45)", borderWidth: 1, pointRadius: 0, fill: false, tension: 0 },
            // Se inviste a la señal destilada del equipo con un tono naranja para distinguirla de la crudeza de la lectura.
        { label: "Picos LM Estándar", type: "scatter", data: picos.map(p => ({ x: p.x, y: p.amplitud })), borderColor: "rgb(245, 165, 23)", backgroundColor: "rgb(245, 165, 23)", pointRadius: 4, showLine: false }
            // Se señalan las cumbres exactas de emisión calibradas empleando discretos marcadores de azabache.
    ];
        // Se rubrica la disposición de los ensambles visuales sobre las capas del gráfico.
    grafica.update();
        // Se compela al motor de renderizado a refrescar su faz integrando la orquestación recién dispuesta.
}
    // Se pone fin a la función de engranaje gráfico estandarizado.

// ==================================================
// Optimización Del Estándar Por PSO.
// ==================================================
document.getElementById("btnPSOEstandar").addEventListener("click", () => {
    // Se asigna la instrucción al botón de calibración para ejecutar el proceso al recibir un clic.
    if (typeof menuDeCalibracionDelEstandar !== 'undefined') menuDeCalibracionDelEstandar.style.display = "none";
        // Se oculta el menú de calibración del estándar.
    if (!estandarProcesado || !window.picosEstandar || window.picosEstandar.length === 0) { alert("Faltan datos del patrón estándar o no se han detectado sus picos crudos."); return; }
        // Se verifica la disponibilidad de los datos y sus picos primarios, deteniendo la operación de faltar alguno.
    const etaInput = prompt("Valor inicial de (η) para el Estándar [0 = Gauss, 1 = Lorentz]:", "0.5");
        // Se solicita al usuario ingresar la proporción de mezcla basal que regirá la calibración del equipo.
    if (etaInput === null) return;
        // Se anula la calibración si el usuario omite la captura cerrando la ventana de diálogo.
    const etaInicial = parseFloat(etaInput.replace(',', '.'));
        // Se transforma la cadena de texto ingresada hacia una magnitud decimal, homologando caracteres de separación.
    if (isNaN(etaInicial) || etaInicial < 0 || etaInicial > 1) { alert("Valor de η inválido."); return; }
        // Se detiene el progreso si la magnitud calculada escapa a sus límites numéricos.
    const numParticulas = parseInt(prompt("Número de partículas para calibración PSO:", "50"), 10);
        // Se requiere al usuario dictar la cantidad de unidades exploradoras para el cálculo.
    if (!numParticulas || numParticulas <= 0) return;
        // Se suspende el proceso si la cantidad proporcionada carece de validez numérica.
    const iteraciones = parseInt(prompt("Iteraciones PSO para calibración:", "100"), 10);
        // Se solicita indicar la cantidad de ciclos iterativos con los que se realizará el ajuste.
    if (!iteraciones || iteraciones <= 0) return;
        // Se aborta la tarea de cálculo si el valor designado resulta inoperable.
    window.picosEstandarPSO = optimizarPSO(estandarProcesado.x, estandarProcesado.y, window.picosEstandar, iteraciones, numParticulas, etaInicial);
        // Se invoca el motor de ajuste para depurar los picos del estándar y se fijan en la memoria.
    window.fwhmInstrumental = window.picosEstandarPSO.map(p => ({ x: p.x, fwhm: p.fwhm, eta: p.eta }));
        // Se extrae y se confina la firma instrumental del sistema para usos futuros.
    const curvaTeoricaEstandar = new Float64Array(estandarProcesado.x.length);
        // Se reserva un arreglo numérico de dimensión idéntica a la resolución de la gráfica base.
    generarCurvaTeoricaMutada(estandarProcesado.x, window.picosEstandarPSO, curvaTeoricaEstandar);
        // Se edifica el trazo del equipo vertiendo las contribuciones de los picos depurados.
    graficarAjustePSOEstandar(estandarProcesado, curvaTeoricaEstandar, window.picosEstandarPSO);
        // Se traslada la orquestación de datos originales, datos teóricos y picos hacia la gráfica.
    log(`Calibración instrumental PSO finalizada.`);
        // Se inscribe en el registro la culminación de este trámite instrumental.
    window.fwhmInstrumental.forEach((p, i) => log(`Pico PSO Estándar: ${i + 1}   2θ: ${p.x.toFixed(4)}°   FWHM_inst: ${p.fwhm.toFixed(4)}°   η_inst: ${p.eta.toFixed(3)}`));
        // Se desglosa y se anota individualmente la información de cada desviación instrumental detectada.
});
    // Se concluye el bloque de instrucciones operativas encomendado al botón de calibración.
function graficarAjustePSOEstandar(datos, yTeorica, picos) {
    // Se concibe el esquema gráfico destinado a plasmar la calibración del equipo.
    if (typeof grafica === 'undefined' || !grafica) { alert("Gráfica principal no localizada."); return; }
        // Se evalúa la presencia de la gráfica en el entorno, bloqueando el trazado de presentarse alteraciones.
    grafica.data.datasets = [
        // Se organizan los vectores de datos y sus atributos visuales para componer la imagen.
        { label: "Estándar", data: datos.x.map((xv, i) => ({ x: xv, y: datos.y[i] })), borderColor: "gray", backgroundColor: "gray", borderWidth: 1, pointRadius: 0, fill: false, tension: 0 },
            // Se designa la tonalidad gris y un trazo continuo para representar los datos del estándar.
        { label: "Ajuste PSO Estándar", data: datos.x.map((xv, i) => ({ x: xv, y: yTeorica[i] })), borderColor: "rgb(0, 200, 83)", backgroundColor: "rgb(0, 200, 83)", borderWidth: 1, pointRadius: 0, fill: false, tension: 0 },
            // Se aplica a la señal calculada un tono púrpura para distinguirla de la lectura física.
        { label: "Picos PSO Estándar", type: "scatter", data: picos.map(p => ({ x: p.x, y: p.amplitud })), borderColor: "rgb(46, 125, 50)", backgroundColor: "rgb(46, 125, 50)", pointRadius: 4, showLine: false }
            // Se señalan los picos de emisión calibrados empleando marcadores circulares de color negro.
    ];
        // Se confirma la disposición de los ensambles visuales sobre las capas de la gráfica.
    grafica.update();
        // Se ordena al motor de dibujo actualizar su vista integrando la configuración dispuesta.
}
    // Se finaliza la función de esquema gráfico.

// ==================================================
// Optimización Del Estándar Por El Algoritmo Genético.
// ==================================================
document.getElementById("btnGAEstandar").addEventListener("click", () => {
    // Se configura el botón de calibración genética para iniciar la caracterización del equipo.
    if (typeof menuDeCalibracionDelEstandar !== 'undefined') menuDeCalibracionDelEstandar.style.display = "none";
        // Se oculta el menú de calibración del estándar.
    if (!estandarProcesado || !window.picosEstandar || window.picosEstandar.length === 0) { alert("Faltan datos del patrón estándar o no se han detectado sus picos crudos."); return; }
        // Se verifica la disponibilidad de la información del estándar y sus picos previos.
    const etaInput = prompt("Valor inicial de (η) para el Estándar [0 = Gauss, 1 = Lorentz]:", "0.5");
        // Se solicita la captura de la proporción de mezcla inicial para el perfil del equipo.
    if (etaInput === null) return;
        // Se interrumpe el procedimiento si se decide cancelar la ventana de captura.
    const etaInicial = parseFloat(etaInput.replace(',', '.'));
        // Se modifica el formato del texto ingresado a un valor numérico decimal válido.
    if (isNaN(etaInicial) || etaInicial < 0 || etaInicial > 1) { alert("Valor de η inválido."); return; }
        // Se evalúa el valor numérico asegurando que este no rebase las fronteras físicas.
    const tamPoblacion = parseInt(prompt("Tamaño de la población para calibración GA:", "100"), 10);
        // Se requiere el ingreso de la cantidad de entidades que conformarán la población evolutiva.
    if (!tamPoblacion || tamPoblacion <= 0) return;
        // Se cancela la operación si la cantidad poblacional proporcionada carece de validez.
    const iteraciones = parseInt(prompt("Generaciones para calibración GA:", "120"), 10);
        // Se solicita indicar la cantidad de generaciones que el algoritmo procesará.
    if (!iteraciones || iteraciones <= 0) return;
        // Se frena el avance del sistema si el número de generaciones resulta inaplicable.
    window.picosEstandarGA = optimizarGA(estandarProcesado.x, estandarProcesado.y, window.picosEstandar, iteraciones, tamPoblacion, etaInicial);
        // Se efectúa el proceso de ajuste genético sobre el patrón y se guarda en una variable temporal del equipo.
    window.fwhmInstrumental = window.picosEstandarGA.map(p => ({ x: p.x, fwhm: p.fwhm, eta: p.eta }));
        // Se extraen los rasgos óptimos del espécimen ganador para que el desacoplamiento posterior sea exacto.
    const curvaTeoricaEstandar = new Float64Array(estandarProcesado.x.length);
        // Se provee un arreglo numérico para almacenar las intensidades del ajuste instrumental.
    generarCurvaTeoricaMutada(estandarProcesado.x, window.picosEstandarGA, curvaTeoricaEstandar);
        // Se construye el trazo teórico sirviéndose de la genética ganadora sobre el estándar.
    graficarAjusteGAEstandar(estandarProcesado, curvaTeoricaEstandar, window.picosEstandarGA);
        // Se despliegan en el lienzo de dibujo los resultados gráficos frente a los datos originales del patrón.
    log(`Calibración instrumental GA finalizada.`);
        // Se inscribe en el registro del sistema que el equipo ha sido caracterizado evolutivamente.
    window.fwhmInstrumental.forEach((p, i) => log(`Pico GA Estándar: ${i + 1}   2θ: ${p.x.toFixed(4)}°   FWHM_inst: ${p.fwhm.toFixed(4)}°   η_inst: ${p.eta.toFixed(3)}`));
        // Se documentan las particularidades instrumentales resultantes de cada uno de los picos.
});
    // Se concluye el bloque de instrucciones asignado al botón de calibración genética.
function graficarAjusteGAEstandar(datos, yTeorica, picos) {
    // Se pauta la configuración para ilustrar la gráfica resultante del equipo.
    if (typeof grafica === 'undefined' || !grafica) { alert("Gráfica principal no localizada."); return; }
        // Se supervisa la existencia del lienzo de dibujo, invalidando la acción en su ausencia.
    grafica.data.datasets = [
        // Se disponen los elementos visuales que conformarán la presentación final de la calibración.
        { label: "Estándar", data: datos.x.map((xv, i) => ({ x: xv, y: datos.y[i] })), borderColor: "gray", backgroundColor: "gray", borderWidth: 1, pointRadius: 0, fill: false, tension: 0 },
            // Se especifica que los datos reales del estándar aparecerán como una línea gris ininterrumpida.
        { label: "Ajuste GA Estándar", data: datos.x.map((xv, i) => ({ x: xv, y: yTeorica[i] })), borderColor: "rgb(156, 39, 176)", backgroundColor: "rgb(156, 39, 176)", borderWidth: 1, pointRadius: 0, fill: false, tension: 0 },
            // Se señala que la curva teórica concebida por el algoritmo se trazará empleando un tono verde azulado.
        { label: "Picos GA Estándar", type: "scatter", data: picos.map(p => ({ x: p.x, y: p.amplitud })), borderColor: "rgb(106, 27, 154)", backgroundColor: "rgb(106, 27, 154)", pointRadius: 4, showLine: false }
            // Se establece que los centros optimizados se marcarán utilizando identificadores negros.
    ];
        // Se rubrica la disposición de los conjuntos visuales destinados a la ilustración.
    grafica.update();
        // Se comanda la reactualización del lienzo para plasmar los conjuntos de calibración.
}
    // Se da por finalizada la función de esquema gráfico para el estándar.


// ==================================================
// Menú De Calibración De La Muestra.
// ==================================================
const menuCalibracion = document.getElementById("menuCalibracion"); 
    // Se localiza en la interfaz el contenedor del menú de calibración de la muestra.
document.getElementById("btnCalibracion").addEventListener("click", () => alternarMenu(menuCalibracion));
    // Se configura el botón de calibración para que muestre u oculte su menú al ser presionado.
    
// ==================================================
// Detección De Picos De La Muestra.
// ==================================================
document.getElementById("btnDetectarPicosMuestra").addEventListener("click", () => {
    // Se programa el botón de detección de picos de la muestra.
    if (typeof menuCalibracion !== 'undefined') menuCalibracion.style.display = "none";
        // Se oculta el menú de calibración al iniciar el proceso para despejar la vista.
    if (!datosActuales || !datosActuales.x || datosActuales.x.length === 0) { alert("No hay datos de muestra cargados."); return; }
        // Se verifica la existencia de los datos cargados, deteniendo el proceso y advirtiendo al usuario si no hay información.
    const umbralIntInput = prompt("Intensidad mínima del pico de la muestra (ej. 50):", "50");
        // Se solicita al usuario que ingrese la altura mínima necesaria para validar un punto como pico.
    if (umbralIntInput === null) return;
        // Se cancela la operación inmediatamente si el usuario decide cerrar la ventana de solicitud de texto.
    const umbralInt = parseFloat(umbralIntInput.replace(',', '.'));
        // Se convierte el texto introducido a un formato numérico, intercambiando las posibles comas por puntos.
    if (isNaN(umbralInt)) { alert("Valor numérico invalido."); return; }
        // Se evalúa si el valor convertido es válido, advirtiendo al usuario y deteniendo el cálculo si no lo es.
    const picosMuestra = detectarPicosMuestra(datosActuales, umbralInt);
        // Se ejecuta el proceso matemático para buscar los puntos utilizando los datos actuales y el límite elegido.
    window.picosMuestra = picosMuestra;
        // Se guarda el resultado de los puntos encontrados en la memoria general del sistema.
    graficarMuestraConPicos(datosActuales, picosMuestra);
        // Se dibuja en la pantalla la gráfica de la muestra junto con las marcas de los picos.
    log(`Muestra con: ${picosMuestra.length} picos detectados.`);
        // Se registra en el historial interno la cantidad total de puntos que superaron la evaluación.
    picosMuestra.forEach((p, i) => log(`Pico: ${i + 1}   2θ: ${p.x.toFixed(4)}°   Intensidad: ${p.y.toFixed(0)}`));
        // Se anota detalladamente en el registro la posición horizontal y vertical exacta de cada punto detectado.
});
    // Se cierra el bloque de instrucciones asignado al botón de detección de la muestra.
function graficarMuestraConPicos(datos, picos) {
    // Se define un bloque de instrucciones encargado de dibujar la curva de la muestra junto a sus puntos detectados.
    if (typeof grafica === 'undefined' || !grafica) { alert("Gráfica principal no localizada en el entorno."); return; }
        // Se comprueba la disponibilidad del área de dibujo, deteniendo la tarea si esta no se encuentra activa.
    grafica.data.datasets = [
        // Se prepara la configuración de los grupos visuales que se mostrarán en la pantalla.
        { label: "Muestra", data: datos.x.map((xv, i) => ({ x: xv, y: datos.y[i] })), borderColor: "blue", backgroundColor: "blue", borderWidth: 1, pointRadius: 0, fill: false, tension: 0 },
            // Se configura la línea continua de la muestra para que se muestre en color azul y sin marcas individuales.
        { label: "Picos Muestra", type: "scatter", data: picos.map(p => ({ x: p.x, y: p.y })), borderColor: "rgb(0, 0, 0)", backgroundColor: "rgb(0, 0, 0)", pointRadius: 4, showLine: false }
            // Se configuran las marcas rojas sueltas que representarán gráficamente a los picos encontrados.
    ];
        // Se termina de agrupar la información visual requerida para el dibujo.
    grafica.update();
        // Se ordena al sistema visual que aplique los cambios y actualice la imagen mostrada en pantalla.
}
    // Se finaliza el bloque de instrucciones dedicado a la representación gráfica de la muestra.
function detectarPicosMuestra(datos, umbralIntensidad) {
    // Se define un proceso para localizar las posiciones exactas de las mayores elevaciones.
    const { x, y } = datos, n = x.length;
        // Se extraen las posiciones horizontales y verticales de la información, y se cuenta la cantidad total de registros.
    if (n < 5) return [];
        // Se interrumpe el cálculo entregando una lista vacía si no existe la cantidad mínima de información requerida.
    const step = x[1] - x[0], m = Math.max(2, Math.round(0.05 / step)), norm = (2 * m - 1) * (2 * m + 1) * (2 * m + 3);
        // Se calcula la distancia entre registros, el margen de revisión necesario y un factor matemático estabilizador.
    const sgCoefs = new Float64Array(2 * m + 1), ys = new Float64Array(n);
        // Se preparan las listas numéricas para almacenar factores de corrección y las futuras alturas estabilizadas.
    for (let j = -m; j <= m; j++) sgCoefs[j + m] = (3 * (3 * m * m + 3 * m - 1 - 5 * j * j)) / norm;
        // Se calculan y se guardan los factores de corrección matemáticos que ayudarán a limpiar el ruido de la señal.
    for (let i = 0; i < n; i++) {
        // Se inicia un ciclo principal para revisar y estabilizar cada una de las posiciones registradas.
        let sum = 0;
            // Se establece un acumulador inicial en cero para sumar el resultado de las correcciones de la zona.
        for (let j = -m; j <= m; j++) {
            // Se inicia un ciclo secundario para evaluar a los vecinos cercanos del punto actual utilizando los factores de corrección.
            let idx = i + j;
                // Se calcula la posición del punto vecino que será sometido a la evaluación matemática.
            idx = idx < 0 ? -idx : (idx >= n ? 2 * n - 2 - idx : idx);
                // Se aplica un efecto de reflejo en los bordes para evitar errores si la búsqueda sale de los límites de la lista.
            sum += y[idx] * sgCoefs[j + m];
                // Se multiplica la altura del vecino por su factor de corrección y se añade el resultado al acumulador de la zona.
        }
            // Se concluye la evaluación matemática de los vecinos para el punto que se está analizando.
        ys[i] = sum;
            // Se guarda el resultado de la suma corregida como la nueva altura definitiva y estable para este punto.
    }
        // Se termina el proceso de limpieza y estabilización para la totalidad de la curva.
    const w = Math.max(1, Math.round(0.08 / step)), d2 = new Float64Array(n), picos = [];
        // Se determina el ancho de la zona a evaluar, se prepara una lista para medir la curvatura y otra para guardar resultados.
    for (let i = w; i < n - w; i++) d2[i] = ys[i - w] - 2 * ys[i] + ys[i + w];
        // Se calcula la tasa de cambio de la curva para descubrir en qué lugares la figura apunta hacia abajo formando una cima.
    for (let i = w + 1; i < n - w - 1; i++) {
        // Se inicia un recorrido para encontrar las posiciones que cumplen estrictamente con los criterios de un pico.
        if (d2[i] < 0 && d2[i] <= d2[i - 1] && d2[i] <= d2[i + 1]) {
            // Se verifica mediante la tasa de cambio si la posición actual se encuentra en la parte más curvada de una elevación.
            let left = i, right = i, maxIdx = -1;
                // Se marcan los límites iniciales y se prepara un registro vacío para rastrear la posición de máxima altura.
            while (left > 0 && d2[left] < 0) left--;
                // Se empuja el límite izquierdo hasta que la curva deje de apuntar hacia abajo, encontrando la base de la elevación.
            while (right < n - 1 && d2[right] < 0) right++;
                // Se empuja el límite derecho hasta que la curva cambie su forma, encontrando el otro extremo de la base.
            for (let j = left + 1; j < right; j++) {
                // Se examinan todas las posiciones ubicadas dentro de la elevación delimitada.
                if (ys[j] >= ys[j - 1] && ys[j] > ys[j + 1]) { maxIdx = j; break; }
                    // Se localiza la posición exacta que supera a sus vecinos inmediatos, marcándola como la cima.
            }
                // Se finaliza la búsqueda de la altura máxima de esta elevación.
            if (maxIdx === -1) continue;
                // Se abandona la evaluación de esta zona si no se logró encontrar una cima clara que resalte sobre el resto.
            const xPico = x[maxIdx], yPico = y[maxIdx], divisor = right - left === 0 ? 1 : right - left;
                // Se extraen las coordenadas de la cima descubierta y se calcula el ancho total de la base para evitar divisiones inválidas.
            const fondo = ys[left] + ((maxIdx - left) / divisor) * (ys[right] - ys[left]);
                // Se calcula matemáticamente una línea imaginaria de fondo debajo de la cima para medir su altura real.
            if (yPico < umbralIntensidad || (ys[maxIdx] - fondo) < 0.03 * yPico) continue;
                // Se rechaza la cima si su altura no alcanza el límite exigido o si es demasiado pequeña respecto a su línea de fondo.
            const tolerancia = 0.05 + 0.002 * xPico;
                // Se establece un margen de separación de seguridad que se ajusta dependiendo de la posición horizontal del punto.
            let esNuevo = true;
                // Se activa un indicador que asume inicialmente que esta cima validada es un dato nuevo.
            for (let p of picos) {
                // Se compara la cima actual con el resto de las cimas que ya han sido guardadas en la lista de resultados.
                if (Math.abs(p.x - xPico) < tolerancia) {
                    // Se comprueba si la posición horizontal de la cima recién encontrada choca muy cerca con otra ya registrada.
                    esNuevo = false;
                        // Se apaga el indicador de novedad al confirmar que la cima descubierta entra en conflicto con una existente.
                    if (yPico > p.y) { p.x = xPico; p.y = yPico; p.idx = maxIdx; }
                        // Se reemplaza la información almacenada con los datos de la nueva cima en caso de que esta sea más alta.
                    break;
                        // Se detiene la comparación contra los demás resultados guardados, ya que el choque ha sido resuelto.
                }
                    // Se concluye la prueba de conflicto de cercanía para el resultado almacenado que fue evaluado.
            }
                // Se termina de verificar la lista de resultados para asegurar que no hay otros conflictos.
            if (esNuevo) picos.push({ x: xPico, y: yPico, idx: maxIdx });
                // Se añade definitivamente la cima a la lista de resultados.
        }
            // Se finaliza el bloque de pruebas correspondientes a esta zona curvada hacia abajo.
    }
        // Se termina de recorrer todas las posiciones susceptibles de formar picos.
    return picos.sort((a, b) => a.x - b.x);
        // Se entrega la lista final de resultados, ordenándola de izquierda a derecha.
}
    // Se concluye el procedimiento.

// ==================================================
// Optimización De La Muestra Por Levenberg-Marquardt.
// ==================================================
document.getElementById("btnLM").addEventListener("click", () => {
    // Se programa el botón de optimización para iniciar la búsqueda al ser presionado.
    if (typeof menuCalibracion !== 'undefined') menuCalibracion.style.display = "none";
        // Se oculta el menú de la vista del usuario si este se encuentra definido en el sistema.
    if (!datosActuales || !window.picosMuestra || window.picosMuestra.length === 0) { alert("Faltan datos de muestra o picos detectados."); return; }
        // Se verifica la disponibilidad de la información, deteniendo el proceso si faltan datos o picos.
    const etaInput = prompt("Valor inicial de (η) para la muestra [0 = Gauss, 1 = Lorentz]:", "0.5");
        // Se solicita la captura de la proporción de mezcla inicial para la forma de la curva.
    if (etaInput === null) return;
        // Se interrumpe el cálculo si la ventana de captura es descartada por el usuario.
    const etaInicial = parseFloat(etaInput.replace(',', '.'));
        // Se transforma el texto ingresado a un formato numérico procesable, reemplazando las comas por puntos.
    if (isNaN(etaInicial) || etaInicial <= 0 || etaInicial >= 1) { alert("Valor de η inválido."); return; }
        // Se evalúa si el valor numérico se encuentra dentro de los límites permisibles.
    const iteracionesInput = prompt("Número de iteraciones para  calibración LM:", "20");
        // Se pide al usuario la cantidad de ciclos de repetición deseados para el proceso matemático.
    if (iteracionesInput === null) return;
        // Se detiene el procedimiento si la ventana de solicitud de iteraciones es cerrada sin respuesta.
    const iteraciones = parseInt(iteracionesInput, 10);
        // Se convierte la cantidad de repeticiones proporcionada en un número entero.
    if (isNaN(iteraciones) || iteraciones <= 0) return;
        // Se cancela el cálculo si el número de repeticiones carece de un formato numérico aceptable.
    window.picosMuestraLM = optimizarLevenbergMarquardt(datosActuales.x, datosActuales.y, window.picosMuestra, iteraciones, etaInicial);
        // Se ejecuta el proceso matemático de ajuste y se guardan los resultados obtenidos en la memoria.
    const curvaTeoricaLM = new Float64Array(datosActuales.x.length);
        // Se prepara un arreglo numérico para almacenar las intensidades de la curva final.
    generarCurvaTeoricaMutada(datosActuales.x, window.picosMuestraLM, curvaTeoricaLM);
        // Se calcula la curva correspondiente a los hallazgos de la optimización y se almacena en el arreglo.
    graficarAjusteLM(datosActuales, curvaTeoricaLM, window.picosMuestraLM);
        // Se dibuja en la pantalla la comparación visual entre los datos originales y el resultado del ajuste.
    log(`Optimización Levenberg-Marquardt finalizada.`);
        // Se anota en el historial del sistema que el procedimiento de ajuste concluyó en su totalidad.
    window.picosMuestraLM.forEach((p, i) => log(`Pico LM Muestra ${i + 1}   2θ: ${p.x.toFixed(4)}°   Intensidad: ${p.amplitud.toFixed(0)}   FWHM_obs: ${p.fwhm.toFixed(4)}   η_obs = ${p.eta.toFixed(3)}`));
        // Se documentan las propiedades finales de cada uno de los picos tras ser procesados.
});
    // Se cierra el bloque de instrucciones operativas asignado al botón de optimización.
function graficarAjusteLM(datos, yTeorica, picos) {
    // Se instruye al sistema para ilustrar los trazos generados sobre la información de origen.
    if (typeof grafica === 'undefined' || !grafica) { alert("Gráfica principal no localizada en el entorno."); return; }
        // Se evalúa la presencia del área de dibujo, deteniendo la orden si no se encuentra activa.
    grafica.data.datasets = [
        // Se configuran las propiedades visuales de los componentes que se plasmarán en la gráfica.
        { label: "Muestra", data: datos.x.map((xv, i) => ({ x: xv, y: datos.y[i] })), borderColor: "blue", backgroundColor: "blue", borderWidth: 1, pointRadius: 0, fill: false, tension: 0 },
            // Se establece el trazo de la muestra original para que se muestre como una línea de color azul.
        { label: "Ajuste LM Muestra", data: datos.x.map((xv, i) => ({ x: xv, y: yTeorica[i] })), borderColor: "rgb(251, 192, 45)", backgroundColor: "rgb(251, 192, 45)", borderWidth: 1, pointRadius: 0, fill: false, tension: 0 },
            // Se establece el trazo resultante del modelo para que se muestre como una línea de color rojo.
        { label: "Picos LM Muestra", type: "scatter", data: picos.map(p => ({ x: p.x, y: p.amplitud })), borderColor: "rgb(245, 165, 23)", backgroundColor: "rgb(245, 165, 23)", pointRadius: 4, showLine: false }
            // Se establecen las marcas de posición de los picos para que destaquen como puntos de color verde.
    ];
        // Se concluye la configuración de las especificaciones gráficas en el sistema.
    grafica.update();
        // Se envía la orden de refrescar la pantalla para exhibir los cambios realizados.
}
    // Se da por finalizado el bloque destinado a la representación gráfica del ajuste.
function empaquetarParametros(picos, etaInicial) {
    // Se crea una instrucción para agrupar todas las propiedades de los picos en un arreglo unidimensional.
    const beta = new Float64Array(picos.length * 4);
        // Se prepara un espacio numérico continuo para albergar cuatro valores por cada pico proporcionado.
    for (let i = 0; i < picos.length; i++) {
        // Se inicia un ciclo para transferir los valores de las propiedades hacia el arreglo numérico.
        beta[i * 4] = picos[i].amplitud ?? picos[i].y; beta[i * 4 + 1] = picos[i].x;
            // Se colocan la intensidad y la posición horizontal del pico en las ubicaciones correlativas.
        beta[i * 4 + 2] = picos[i].fwhm || 0.1; beta[i * 4 + 3] = picos[i].eta !== undefined ? picos[i].eta : etaInicial;
            // Se colocan la anchura y la proporción de mezcla del pico en las posiciones restantes.
    }
        // Se cierra el ciclo de transferencia de los valores numéricos.
    return beta;
        // Se devuelve el arreglo con todos los valores consolidados en orden.
}
    // Se concluye el proceso de empaquetado de las propiedades de los picos.
function resolverSistemaGauss(A, b) {
    // Se expone un método numérico para hallar la solución a un sistema de ecuaciones lineales.
    const n = b.length, x = new Float64Array(n);
        // Se identifica la dimensión del sistema y se prepara un arreglo para albergar las soluciones.
    for (let i = 0; i < n; i++) {
        // Se inicia un recorrido para simplificar las ecuaciones desde la primera hasta la última fila.
        let maxRow = i;
            // Se asume inicialmente que la fila actual posee el coeficiente de mayor magnitud para la variable en curso.
        for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[maxRow][i])) maxRow = k;
            // Se busca en las filas inferiores el valor absoluto mayor para realizar un pivoteo numérico.
        [A[i], A[maxRow]] = [A[maxRow], A[i]]; [b[i], b[maxRow]] = [b[maxRow], b[i]];
            // Se intercambian las filas para posicionar el coeficiente mayor en la diagonal principal del sistema.
        if (Math.abs(A[i][i]) < 1e-12) A[i][i] = 1e-12;
            // Se aplica un umbral mínimo al elemento de la diagonal para prevenir divisiones entre valores cercanos a cero.
        for (let k = i + 1; k < n; k++) {
            // Se revisan las filas situadas por debajo para eliminar progresivamente la variable actual de sus ecuaciones.
            const factor = A[k][i] / A[i][i]; b[k] -= factor * b[i];
                // Se determina el factor de eliminación y se resta la proporción correspondiente en el vector de resultados.
            for (let j = i; j < n; j++) A[k][j] -= factor * A[i][j];
                // Se extiende la resta proporcional al resto de los coeficientes dentro de la fila en procesamiento.
        }
            // Se concluye la eliminación de la variable para las filas inferiores del sistema.
    }
        // Se finaliza la fase de escalonamiento de la matriz de ecuaciones.
    for (let i = n - 1; i >= 0; i--) {
        // Se inicia un ciclo en sentido inverso para calcular los valores definitivos de cada variable.
        let sum = 0;
            // Se establece un acumulador para recopilar las contribuciones de las variables ya conocidas.
        for (let j = i + 1; j < n; j++) sum += A[i][j] * x[j];
            // Se multiplican los coeficientes por las soluciones ya encontradas y se suman.
        x[i] = (b[i] - sum) / A[i][i];
            // Se despeja la variable actual restando el acumulador y dividiendo por el coeficiente de la diagonal.
    }
        // Se termina la fase de sustitución hacia atrás.
    return x;
        // Se devuelven las soluciones halladas para el sistema de ecuaciones.
}
    // Se concluye el método de eliminación de Gauss.
function optimizarLevenbergMarquardt(xData, yData, picosIniciales, maxIter, etaInicial) {
    // Se define el proceso iterativo que ajusta las variables de los picos minimizando los residuos.
    let beta = empaquetarParametros(picosIniciales, etaInicial), lambda = 0.001, chiSq = 0;
        // Se extraen los valores iniciales y se definen el factor de amortiguamiento y la variable de error.
    const nParams = beta.length, nData = xData.length, r = new Float64Array(nData), xMin = xData[0], xMax = xData[nData - 1];
        // Se establecen las dimensiones del problema y se preparan arreglos para los residuales y los límites.
    const picosMem = JSON.parse(JSON.stringify(picosIniciales)), yFit = new Float64Array(nData), yFitTemp = new Float64Array(nData), yFitNuevo = new Float64Array(nData);
        // Se instancia una copia de trabajo de los picos y arreglos auxiliares para computar las curvas teóricas.
    desempaquetarParametrosMutado(beta, picosMem, xMin, xMax);
        // Se transfieren los parámetros desempaquetados a la copia de trabajo de los picos.
    generarCurvaTeoricaMutada(xData, picosMem, yFit);
        // Se calcula la curva teórica inicial basándose en los parámetros de partida.
    for (let i = 0; i < nData; i++) { r[i] = yData[i] - yFit[i]; chiSq += r[i] * r[i]; }
        // Se computan los residuales iniciales restando la curva calculada de los datos, y se suma el error cuadrático.
    for (let iter = 0; iter < maxIter; iter++) {
        // Se inicia el ciclo principal de optimización que se repetirá hasta el límite establecido.
        const J = Array.from({ length: nData }, () => new Float64Array(nParams));
            // Se inicializa la matriz Jacobiana para calcular las derivadas parciales de cada parámetro.
        for (let j = 0; j < nParams; j++) {
            // Se calcula de forma numérica la derivada respecto a cada uno de los parámetros del modelo.
            let delta = 1e-6 * Math.max(Math.abs(beta[j]), 1.0);
                // Se define un incremento numérico proporcional para perturbar el parámetro en evaluación.
            if (j % 4 === 2 && beta[j] - delta <= 0) delta = Math.abs(delta);
                // Se asegura que la perturbación sobre la anchura no resulte en un valor negativo o nulo.
            if (j % 4 === 3 && (beta[j] + delta >= 1.0 || beta[j] + delta <= 0.0)) delta = -delta;
                // Se invierte la perturbación si esta provoca que la mezcla se salga de sus límites definidos.
            const betaTemp = new Float64Array(beta); betaTemp[j] += delta;
                // Se aplica el incremento a una copia temporal del vector de parámetros.
            desempaquetarParametrosMutado(betaTemp, picosMem, xMin, xMax);
                // Se transfieren los parámetros modificados a la estructura de picos de trabajo.
            generarCurvaTeoricaMutada(xData, picosMem, yFitTemp);
                // Se genera una nueva curva teórica para evaluar el impacto de la perturbación.
            for (let i = 0; i < nData; i++) J[i][j] = (yFitTemp[i] - yFit[i]) / delta;
                // Se calcula la derivada por diferencias finitas y se almacena en la matriz Jacobiana.
        }
            // Se concluye el cálculo de la matriz Jacobiana.
        const H = Array.from({ length: nParams }, () => new Float64Array(nParams)), g = new Float64Array(nParams);
            // Se preparan la matriz Hessiana aproximada y el vector del gradiente.
        for (let j = 0; j < nParams; j++) {
            // Se construyen los elementos de las matrices sumando las contribuciones de los residuales.
            let sumG = 0;
                // Se inicializa el acumulador para el componente del gradiente.
            for (let i = 0; i < nData; i++) sumG += J[i][j] * r[i];
                // Se multiplica la matriz Jacobiana transpuesta por los residuales.
            g[j] = sumG;
                // Se almacena el resultado en el vector del gradiente.
            for (let k = 0; k <= j; k++) {
                // Se calculan los elementos de la matriz Hessiana aprovechando su simetría.
                let sumH = 0;
                    // Se inicializa el acumulador para el componente de la Hessiana.
                for (let i = 0; i < nData; i++) sumH += J[i][j] * J[i][k];
                    // Se multiplica la matriz Jacobiana transpuesta por sí misma.
                H[j][k] = H[k][j] = sumH;
                    // Se almacena el resultado en ambas posiciones simétricas de la matriz.
            }
                // Se termina el cálculo de los elementos correspondientes a la fila actual.
        }
            // Se concluye la construcción de la matriz Hessiana aproximada y el gradiente.
        let stepValido = false, iterInterna = 0;
            // Se establecen banderas de control para evaluar la validez del paso de actualización.
        while (!stepValido && iterInterna < 10) {
            // Se ejecuta un ciclo interno para ajustar el factor de amortiguamiento si el paso falla.
            const H_lm = Array.from({ length: nParams }, (_, j) => {
                // Se aplica la modificación de Levenberg-Marquardt a la diagonal de la matriz Hessiana.
                const row = new Float64Array(nParams);
                    // Se crea un arreglo temporal para representar la fila modificada.
                for (let k = 0; k < nParams; k++) row[k] = H[j][k] + (j === k ? lambda * Math.max(H[j][k], 1e-6) : 0);
                    // Se incrementan los elementos de la diagonal principal según el factor de amortiguamiento.
                return row;
                    // Se devuelve la fila con la modificación incorporada.
            });
                // Se finaliza la alteración de la matriz Hessiana.
            const deltaBeta = resolverSistemaGauss(H_lm, new Float64Array(g)), betaNuevo = new Float64Array(nParams);
                // Se resuelve el sistema lineal para hallar el vector de actualización de parámetros.
            for (let j = 0; j < nParams; j++) {
                // Se suman los incrementos calculados al vector de parámetros actual evaluando el tipo de parámetro.
                const val = beta[j] + deltaBeta[j], mod = j % 4;
                    // Se extrae la suma y se identifica el tipo de parámetro mediante una operación matemática.
                betaNuevo[j] = mod === 0 ? Math.max(1e-6, val) : mod === 2 ? Math.max(1e-5, val) : mod === 3 ? Math.max(1e-6, Math.min(1 - 1e-6, val)) : val;
                    // Se imponen restricciones físicas estrictas a los parámetros antes de asignarlos de forma definitiva.
            }
                // Se concluye la aplicación de las restricciones para el nuevo conjunto de parámetros.
            const rNuevo = new Float64Array(nData);
                // Se prepara un arreglo para contener los nuevos residuales.
            desempaquetarParametrosMutado(betaNuevo, picosMem, xMin, xMax);
                // Se transfieren los parámetros actualizados a la estructura de picos temporal.
            generarCurvaTeoricaMutada(xData, picosMem, yFitNuevo);
                // Se calcula la nueva curva teórica resultante de la actualización.
            let chiSqNuevo = 0;
                // Se inicializa el acumulador para el nuevo error cuadrático.
            for (let i = 0; i < nData; i++) { rNuevo[i] = yData[i] - yFitNuevo[i]; chiSqNuevo += rNuevo[i] * rNuevo[i]; }
                // Se calculan los nuevos residuales y el error cuadrático asociado a la actualización.
            if (chiSqNuevo < chiSq) {
                // Se evalúa si el paso propuesto redujo efectivamente la magnitud del error.
                const conTol = Math.abs(chiSq - chiSqNuevo) / Math.max(chiSq, 1e-12) < 1e-6;
                    // Se verifica si la reducción relativa del error es menor a la tolerancia de convergencia.
                beta.set(betaNuevo); chiSq = chiSqNuevo; yFit.set(yFitNuevo); r.set(rNuevo); stepValido = true;
                    // Se acepta la actualización, reemplazando los parámetros y los residuales actuales.
                if (conTol) { iter = maxIter; break; }
                    // Se fuerza la terminación del ciclo principal si se alcanzó el criterio de convergencia.
                lambda = Math.max(1e-7, lambda / 10);
                    // Se disminuye el factor de amortiguamiento para favorecer el descenso numérico.
            } else {
                // Se rechaza la actualización debido a que el error aumentó o no disminuyó.
                lambda *= 10; iterInterna++;
                    // Se incrementa el factor de amortiguamiento para forzar pasos más limitados.
            }
                // Se concluye la evaluación del paso de actualización.
        }
            // Se cierra el ciclo de ajuste del factor de amortiguamiento.
        if (!stepValido) break;
            // Se interrumpe la optimización si no se logró encontrar un paso válido tras varios intentos.
    }
        // Se finalizan las iteraciones principales del algoritmo.
    desempaquetarParametrosMutado(beta, picosMem, xMin, xMax);
        // Se transfieren los parámetros óptimos finales a la estructura de picos.
    return picosMem;
        // Se devuelve la estructura de picos conteniendo los parámetros optimizados.
}
    // Se da por concluido el procedimiento de optimización no lineal.

// ==================================================
// Optimización de La Muestra Por PSO.
// ==================================================
document.getElementById("btnPSO").addEventListener("click", () => {
    // Se programa el botón de optimización para iniciar la búsqueda al ser presionado.
    if (typeof menuCalibracion !== 'undefined') menuCalibracion.style.display = "none";
        // Se oculta el menú de la vista del usuario si este existe en la interfaz.
    if (!datosActuales || !window.picosMuestra || window.picosMuestra.length === 0) { alert("Faltan datos de muestra o picos detectados."); return; }
        // Se verifica si los datos están presentes, deteniendo la orden si falta información.
    const etaInput = prompt("Valor inicial de (η) para la muestra [0 = Gauss, 1 = Lorentz]:", "0.5");
        // Se solicita la captura de la proporción de mezcla para la forma de la curva.
    if (etaInput === null) return;
        // Se interrumpe el cálculo si la ventana de captura es descartada.
    const etaInicial = parseFloat(etaInput.replace(',', '.'));
        // Se transforma el texto a formato numérico procesable, reemplazando las comas por puntos.
    if (isNaN(etaInicial) || etaInicial < 0 || etaInicial > 1) { alert("Valor de η inválido."); return; }
        // Se evalúa si la proporción pertenece a un rango válido, anulando el proceso en caso contrario.
    const numParticulas = parseInt(prompt("Número de partículas:", "50"), 10);
        // Se requiere la captura de la cantidad de unidades exploradoras para el cálculo.
    if (!numParticulas || numParticulas <= 0) return;
        // Se aborta la operación si el número proporcionado carece de validez.
    const iteraciones = parseInt(prompt("Iteraciones PSO:", "100"), 10);
        // Se solicita el registro de la cantidad de ciclos de búsqueda a realizar.
    if (!iteraciones || iteraciones <= 0) return;
        // Se detiene el sistema si los ciclos proporcionados carecen de validez numérica.
    window.picosMuestraPSO = optimizarPSO(datosActuales.x, datosActuales.y, window.picosMuestra, iteraciones, numParticulas, etaInicial);
        // Se ejecuta la búsqueda de los parámetros y se almacenan los picos resultantes en la memoria.
    const curvaTeoricaPSO = new Float64Array(datosActuales.x.length);
        // Se habilita una lista para depositar las alturas resultantes del modelo.
    generarCurvaTeoricaMutada(datosActuales.x, window.picosMuestraPSO, curvaTeoricaPSO);
        // Se traza la curva correspondiente a los hallazgos de la optimización.
    graficarAjustePSO(datosActuales, curvaTeoricaPSO, window.picosMuestraPSO);
        // Se refleja la curva teórica y las posiciones de los picos en el área de dibujo.
    log(`Optimización PSO finalizada.`);
        // Se registra la conclusión del proceso iterativo de búsqueda en el historial.
    window.picosMuestraPSO.forEach((p, i) => log(`Pico PSO Muestra: ${i + 1}   2θ: ${p.x.toFixed(4)}°   Intensidad: ${p.amplitud.toFixed(0)}   FWHM_obs: ${p.fwhm.toFixed(4)}   η_obs: ${p.eta.toFixed(3)}`));
        // Se listan y se registran las propiedades finales para cada pico procesado.
});
    // Se da por finalizado el conjunto de instrucciones asignado a este botón.
function graficarAjustePSO(datos, yTeorica, picos) {
    // Se instruye al sistema para ilustrar los trazos generados sobre la información base.
    if (typeof grafica === 'undefined' || !grafica) return;
        // Se constata la presencia de la zona de dibujo, interrumpiendo la orden si esta no figura.
    grafica.data.datasets = [
        // Se organizan las especificaciones gráficas de los componentes a ilustrar.
        { label: "Muestra", data: datos.x.map((x, i) => ({ x, y: datos.y[i] })), borderColor: "blue", backgroundColor: "blue", borderWidth: 1, pointRadius: 0, fill: false, tension: 0 },
            // Se designa el color azul y un trazo sin marcas para la línea de la muestra.
        { label: "Ajuste PSO Muestra", data: datos.x.map((x, i) => ({ x, y: yTeorica[i] })), borderColor: "rgb(0, 200, 83)", backgroundColor: "rgb(0, 200, 83)", borderWidth: 1, pointRadius: 0, fill: false, tension: 0 },
            // Se designa el color púrpura para la línea resultante del cálculo.
        { label: "Picos PSO Muestra", type: "scatter", data: picos.map(p => ({ x: p.x, y: p.amplitud })), borderColor: "rgb(46, 125, 50)", backgroundColor: "rgb(46, 125, 50)", pointRadius: 4, showLine: false  }
            // Se designan marcas de color magenta para representar los picos en pantalla.
    ];
        // Se concluye la configuración de las especificaciones gráficas.
    grafica.update();
        // Se ejecuta la renovación visual de la gráfica con las especificaciones designadas.
}
    // Se da por finalizado el bloque de directivas de representación visual.
function pseudoVoigt(x, amplitud, centro, fwhm, eta) {
    // Se define la fórmula para trazar la forma de un pico utilizando un modelo de distribución.
    if (fwhm <= 0) return 0;
        // Se devuelve un valor nulo si la anchura del pico es menor o igual a cero.
    eta = Math.max(0, Math.min(1, eta));
        // Se restringe el valor de la proporción para asegurar que permanezca dentro del rango de cero a uno.
    const dx = (x - centro) / (fwhm / 2.0), dx2 = dx * dx;
        // Se calcula la distancia desde la posición evaluada hasta el centro del pico y se multiplica por sí misma.
    return amplitud * (eta * (1 / (1 + dx2)) + (1 - eta) * Math.exp(-Math.LN2 * dx2));
        // Se calcula y se entrega la altura de la curva combinando dos funciones de distribución.
}
    // Se concluye la fórmula encargada de generar la figura del pico.
function empaquetarParametros(picos, etaInicial) {
    // Se crea una instrucción para agrupar las características de los picos en una lista numérica continua.
    const beta = new Float64Array(picos.length * 4);
        // Se prepara un espacio numérico continuo para albergar cuatro valores por cada pico.
    for (let i = 0; i < picos.length; i++) {
        // Se inicia un ciclo para transferir los valores individuales hacia la lista.
        beta[i * 4] = picos[i].amplitud ?? picos[i].y; beta[i * 4 + 1] = picos[i].x;
            // Se colocan la altura y la posición horizontal del pico en las ubicaciones designadas.
        beta[i * 4 + 2] = picos[i].fwhm || 0.1; beta[i * 4 + 3] = picos[i].eta !== undefined ? picos[i].eta : etaInicial;
            // Se colocan la anchura y la proporción de mezcla del pico en las ubicaciones restantes.
    }
        // Se cierra el ciclo de transferencia de las características.
    return beta;
        // Se devuelve la lista numérica con todos los valores consolidados.
}
    // Se concluye el proceso de empaquetado de variables en la lista.
function desempaquetarParametros(beta, xMin, xMax) {
    // Se crea una instrucción para reconstruir la estructura de los picos a partir de la lista numérica.
    const picos = [];
        // Se dispone de una lista para alojar las estructuras individuales que se irán ensamblando.
    for (let i = 0; i < beta.length; i += 4) picos.push({ amplitud: Math.max(0, beta[i]), x: Math.min(xMax, Math.max(xMin, beta[i + 1])), fwhm: Math.max(1e-5, beta[i + 2]), eta: Math.max(1e-6, Math.min(1 - 1e-6, beta[i + 3])) });
        // Se extraen los valores en grupos, se aplican límites de seguridad y se conforman los picos.
    return picos;
        // Se devuelve la lista de picos estructurada.
}
    // Se finaliza el proceso de reconstrucción de las estructuras de información.
function desempaquetarParametrosMutado(beta, picos, xMin, xMax) {
    // Se establece el procedimiento para volcar los valores numéricos sobre las propiedades de los picos.
    for (let i = 0, j = 0; i < beta.length; i += 4, j++) {
        // Se inicia un recorrido para extraer los valores agrupados de a cuatro unidades y traspasarlos a los picos.
        picos[j].amplitud = beta[i] > 0 ? beta[i] : 0;
            // Se actualiza la altura del pico asegurando que el valor no descienda de cero.
        picos[j].x = beta[i + 1] < xMin ? xMin : (beta[i + 1] > xMax ? xMax : beta[i + 1]);
            // Se actualiza la posición del pico manteniéndola siempre dentro de los bordes de la gráfica.
        picos[j].fwhm = beta[i + 2] > 1e-5 ? beta[i + 2] : 1e-5;
            // Se actualiza la anchura del pico aplicando un límite mínimo para evitar divisiones inválidas.
        picos[j].eta = beta[i + 3] <= 0 ? 1e-6 : (beta[i + 3] >= 1 ? 1 - 1e-6 : beta[i + 3]);
            // Se actualiza la proporción de mezcla manteniéndola dentro de su rango estipulado.
    }
        // Se concluye la extracción y volcado de valores para la totalidad de los picos.
}
    // Se cierra el procedimiento para desempaquetar variables numéricas.
function generarCurvaTeoricaMutada(xArr, picos, yArr) {
    // Se define el procedimiento de generación de la figura teórica, vaciando el resultado en una lista dada.
    const n = xArr.length;
        // Se obtiene la dimensión total de las posiciones a graficar.
    for (let i = 0; i < n; i++) yArr[i] = 0;
        // Se impone un ciclo para despejar todas las alturas previas contenidas en la lista de destino.
    for (let p of picos) {
        // Se abre un ciclo para sumar la silueta de cada pico a la lista.
        const limite = 15 * p.fwhm;
            // Se dictamina el radio de influencia que tendrá el pico, descartando posiciones lejanas.
        for (let i = 0; i < n; i++) {
            // Se abre un ciclo para repasar las posiciones de la lista y aplicar la suma pertinente.
            const dif = xArr[i] - p.x;
                // Se cuantifica la separación entre la posición y el centro del pico.
            if (dif > limite) break;
                // Se clausura el ciclo si la revisión rebasó el radio de influencia por la derecha.
            if (dif >= -limite) yArr[i] += pseudoVoigt(xArr[i], p.amplitud, p.x, p.fwhm, p.eta);
                // Se suma la altura generada a la lista de destino en caso de hallarse dentro del radio por la izquierda.
        }
            // Se concluye la aplicación de la suma para la silueta de este pico.
    }
        // Se cierra el ciclo general de sumatoria para toda la configuración de picos.
}
    // Se da por finalizado el procedimiento para modelar la curva.
function optimizarPSO(xData, yData, picosIniciales, maxIter, numParticulas, etaInicial) {
    // Se establece el procedimiento general para encontrar el ajuste simulando un enjambre de partículas.
    const betaInicial = empaquetarParametros(picosIniciales, etaInicial), nParams = betaInicial.length, nData = xData.length;
        // Se acopian las configuraciones base y se miden las proporciones del arreglo para estructurar la búsqueda.
    const xMin = xData[0], xMax = xData[nData - 1], limites = new Array(nParams);
        // Se delimita el dominio de los datos y se prepara un arreglo de restricciones operacionales.
    for (let i = 0; i < nParams; i += 4) {
        // Se abre un ciclo para instaurar los límites de cada parámetro de los picos.
        limites[i] = [0, betaInicial[i] * 1.5]; limites[i + 1] = [betaInicial[i + 1] - 0.2, betaInicial[i + 1] + 0.2];
            // Se marcan las fronteras de exploración para la intensidad y la posición del pico.
        limites[i + 2] = [betaInicial[i + 2] * 0.5, betaInicial[i + 2] * 2]; limites[i + 3] = [0, 1];
            // Se marcan las fronteras permisibles para la anchura y la proporción de mezcla.
    }
        // Se clausura el ciclo de delimitación de parámetros para el sistema.
    const enjambre = [], gBestPos = new Float64Array(nParams);
        // Se alista el agrupamiento de partículas y un registro para la posición global óptima hallada.
    let gBestError = Infinity;
        // Se designa un valor inicial de error infinito para garantizar su posterior reemplazo.
    for (let i = 0; i < numParticulas; i++) {
        // Se inicia la ronda de despliegue en el área de búsqueda para cada partícula.
        const pos = new Float64Array(nParams), vel = new Float64Array(nParams);
            // Se proveen arreglos numéricos para regir la ubicación y la velocidad de la partícula.
        for (let j = 0; j < nParams; j++) {
            // Se impone un ciclo para sembrar las coordenadas iniciales de búsqueda.
            const min = limites[j][0], max = limites[j][1], rango = max - min;
                // Se extraen los límites para establecer la amplitud total del espacio disponible.
            pos[j] = i === 0 ? betaInicial[j] : betaInicial[j] + (Math.random() - 0.5) * 0.2 * rango;
                // Se asignan los valores de la configuración inicial a la primera partícula y posiciones aleatorias al resto.
            vel[j] = (Math.random() - 0.5) * rango * 0.05;
                // Se confiere un impulso de movimiento inicial para originar la búsqueda.
        }
            // Se concluye la inicialización de coordenadas y velocidades para esta partícula.
        enjambre.push({ pos, vel, pBestPos: new Float64Array(pos), pBestError: Infinity });
            // Se integra la partícula al enjambre proveyéndola de su respectivo historial.
    }
        // Se cierra el bloque de preparación de parámetros para el enjambre.
    const c1 = 1.7, c2 = 1.7, wStart = 0.9, wEnd = 0.4, picosMem = JSON.parse(JSON.stringify(picosIniciales)), yFit = new Float64Array(nData);
        // Se fijan los coeficientes de aceleración y los arreglos que servirán para evaluar los resultados.
    let prevBest = Infinity;
        // Se guarda un rastreador numérico para observar si el proceso iterativo disminuye el error.
    for (let iter = 0; iter < maxIter; iter++) {
        // Se da la orden de comenzar las rondas de traslado y evaluación del ajuste.
        const w = wStart - (wStart - wEnd) * (iter / maxIter);
            // Se calcula el peso de inercia reduciéndolo progresivamente durante el proceso.
        for (let i = 0; i < numParticulas; i++) {
            // Se emprende un ciclo para corroborar el desempeño y el margen de error de cada partícula.
            const part = enjambre[i];
                // Se selecciona la partícula de la lista para proceder con su evaluación.
            desempaquetarParametrosMutado(part.pos, picosMem, xMin, xMax);
                // Se imponen las coordenadas de la partícula sobre la lista de picos alojada en memoria.
            generarCurvaTeoricaMutada(xData, picosMem, yFit);
                // Se traza la curva de intensidad dictada por dichas coordenadas abstractas.
            let chiSq = 0;
                // Se posiciona un contador en cero para calcular la suma de los residuos en la curva.
            for (let k = 0; k < nData; k++) { const obs = yData[k]; chiSq += ((obs - yFit[k]) ** 2) / (obs > 1 ? obs : 1); }
                // Se computan matemáticamente los desajustes producidos por la curva generada respecto a los datos.
            if (chiSq < part.pBestError) { part.pBestError = chiSq; part.pBestPos.set(part.pos); }
                // Se actualiza el mejor registro personal de la partícula si el margen de error cuantificado disminuye.
            if (chiSq < gBestError) { gBestError = chiSq; gBestPos.set(part.pos); }
                // Se actualiza el mejor registro global del enjambre si el error analizado resulta ser el menor.
        }
            // Se cierra la ronda de evaluación individual para las partículas.
        if (Math.abs(prevBest - gBestError) / Math.max(prevBest, 1e-12) < 1e-6) { log(`Convergencia alcanzada en iteración: ${iter}`); break; }
            // Se frena el procedimiento si el cambio en el error es inferior al umbral de tolerancia.
        prevBest = gBestError;
            // Se transfiere el nivel de error hacia la variable de rastreo para la siguiente iteración.
        for (let i = 0; i < numParticulas; i++) {
            // Se inicia un ciclo para actualizar la velocidad y la posición de cada partícula.
            const part = enjambre[i];
                // Se selecciona la partícula a modificar para proceder con el cálculo cinemático.
            for (let j = 0; j < nParams; j++) {
                // Se repasa cada parámetro del espacio de búsqueda para efectuar el traslado.
                part.vel[j] = w * part.vel[j] + c1 * Math.random() * (part.pBestPos[j] - part.pos[j]) + c2 * Math.random() * (gBestPos[j] - part.pos[j]);
                    // Se calcula la nueva velocidad sumando la inercia, la atracción personal y la atracción global.
                const vMax = (limites[j][1] - limites[j][0]) * 0.2;
                    // Se establece una velocidad límite basándose en la proporción del rango disponible.
                part.vel[j] = Math.max(-vMax, Math.min(vMax, part.vel[j]));
                    // Se restringe la magnitud de la velocidad para evitar desplazamientos descontrolados.
                part.pos[j] += part.vel[j];
                    // Se agrega la velocidad calculada a la posición actual para concretar el movimiento.
                if (part.pos[j] < limites[j][0]) { part.pos[j] = limites[j][0]; part.vel[j] *= -0.5; } 
                    // Se restringe la posición si rebasa el límite inferior y se invierte la velocidad parcialmente.
                else if (part.pos[j] > limites[j][1]) { part.pos[j] = limites[j][1]; part.vel[j] *= -0.5; }
                    // Se restringe la posición si rebasa el límite superior y se aplica un rebote en su velocidad.
            }
                // Se da por terminada la actualización de componentes vectoriales para la partícula.
        }
            // Se da por concluida la fase de movimiento del contingente en el área de búsqueda.
    }
        // Se acaban las etapas del ciclo iterativo del enjambre.
    const picosFinales = JSON.parse(JSON.stringify(picosIniciales));
        // Se clona la configuración inicial de picos para no afectar los datos de origen.
    desempaquetarParametrosMutado(gBestPos, picosFinales, xMin, xMax);
        // Se asimilan las mejores coordenadas halladas dentro de esta nueva configuración de picos.
    return picosFinales;
        // Se envían los picos estructurados al sistema como resultado de la búsqueda.
}
    // Se termina el proceso de ajuste iterativo.

// ==================================================
// Optimización de La Muestra Por El Algoritmo Genético.
// ==================================================
document.getElementById("btnGA").addEventListener("click", () => {
    // Se configura el botón de optimización genética para que inicie la ejecución al ser presionado.
    if (typeof menuCalibracion !== 'undefined') menuCalibracion.style.display = "none";
        // Se oculta de la pantalla el menú de optimización en caso de que este se encuentre activo.
    if (!datosActuales || !window.picosMuestra || window.picosMuestra.length === 0) { alert("Faltan datos de muestra o picos detectados."); return; }
        // Se comprueba la existencia de datos y picos, deteniendo la operación si no hay información disponible.
    const etaInput = prompt("Valor inicial de (η) para la muestra [0 = Gauss, 1 = Lorentz]:", "0.5");
        // Se solicita la captura manual de la proporción de mezcla para la estructura del pico.
    if (etaInput === null) return;
        // Se interrumpe el procedimiento si se decide cerrar la ventana de captura.
    const etaInicial = parseFloat(etaInput.replace(',', '.'));
        // Se modifica el formato del texto ingresado a un valor numérico decimal válido.
    if (isNaN(etaInicial) || etaInicial < 0 || etaInicial > 1) { alert("Valor de η inválido."); return; }
        // Se evalúa el valor numérico asegurando que este no rebase los límites preestablecidos.
    const tamPoblacion = parseInt(prompt("Tamaño de la población:", "100"), 10);
        // Se requiere el ingreso de la cantidad de entidades que conformarán la población a evaluar.
    if (!tamPoblacion || tamPoblacion <= 0) return;
        // Se cancela la operación si la cantidad proporcionada carece de validez funcional.
    const iteraciones = parseInt(prompt("Generaciones:", "120"), 10);
        // Se solicita indicar la cantidad de generaciones evolutivas que se llevarán a cabo.
    if (!iteraciones || iteraciones <= 0) return;
        // Se frena el avance del sistema si el número de generaciones resulta no ser aplicable.
    window.picosMuestraGA = optimizarGA(datosActuales.x, datosActuales.y, window.picosMuestra, iteraciones, tamPoblacion, etaInicial);
        // Se efectúa el proceso de ajuste evolutivo, guardando los resultados en la memoria global.
    const curvaTeoricaGA = new Float64Array(datosActuales.x.length);
        // Se provee un arreglo en blanco para almacenar las intensidades dictadas por el mejor individuo.
    generarCurvaTeoricaMutada(datosActuales.x, window.picosMuestraGA, curvaTeoricaGA);
        // Se construye el trazo teórico sirviéndose de la configuración de picos recién optimizada.
    graficarAjusteGA(datosActuales, curvaTeoricaGA, window.picosMuestraGA);
        // Se despliegan en el lienzo de dibujo los resultados gráficos frente a los datos originales.
    log(`Optimización GA finalizada.`);
        // Se inscribe en el registro del sistema que el ciclo de optimización evolutiva concluyó.
    window.picosMuestraGA.forEach((p, i) => log(`Pico GA Muestra: ${i + 1}   2θ: ${p.x.toFixed(4)}°   Intensidad: ${p.amplitud.toFixed(0)}   FWHM_obs: ${p.fwhm.toFixed(4)}   η_obs: ${p.eta.toFixed(3)}`));
        // Se documentan las particularidades resultantes de cada uno de los picos tras el proceso.
});
    // Se termina el listado de instrucciones para la acción del botón de optimización.
function graficarAjusteGA(datos, yTeorica, picos) {
    // Se pauta la configuración para ilustrar la gráfica resultante en conjunto con la de muestra.
    if (typeof grafica === 'undefined' || !grafica) return;
        // Se supervisa la existencia del lienzo de dibujo, invalidando la acción en caso de ausencia.
    grafica.data.datasets = [
        // Se disponen los elementos visuales que conformarán la presentación final de los resultados.
        { label: "Muestra", data: datos.x.map((x, i) => ({ x, y: datos.y[i] })), borderColor: "blue", backgroundColor: "blue", borderWidth: 1, pointRadius: 0 },
            // Se especifica que los datos reales de la muestra aparecerán como una línea azul ininterrumpida.
        { label: "Ajuste GA Muestra", data: datos.x.map((x, i) => ({ x, y: yTeorica[i] })), borderColor: "rgb(156, 39, 176)", backgroundColor: "rgb(156, 39, 176)", borderWidth: 1, pointRadius: 0 },
            // Se señala que la curva teórica concebida por el algoritmo se trazará empleando el color naranja.
        { label: "Picos GA Muestra", type: "scatter", data: picos.map(p => ({ x: p.x, y: p.amplitud })),  borderColor: "rgb(106, 27, 154)", backgroundColor: "rgb(106, 27, 154)", pointRadius: 4 }
            // Se establece que los puntos máximos individuales se marcarán utilizando identificadores de color verde.
    ];
        // Se rubrica la disposición de los conjuntos visuales destinados a la ilustración.
    grafica.update();
        // Se comanda la reactualización del lienzo para plasmar los conjuntos recientemente dispuestos.
}
    // Se da por concluido el bloque que norma el comportamiento de la ilustración.
function optimizarGA(xData, yData, picosIniciales, maxIter, tamPoblacion, etaInicial) {
    // Se implanta el procedimiento evolutivo a fin de hallar la combinación paramétrica más acertada.
    const betaInicial = empaquetarParametros(picosIniciales, etaInicial), nParams = betaInicial.length, nData = xData.length;
        // Se compilan los parámetros originales y se contabiliza el número de variables a examinar.
    const xMin = xData[0], xMax = xData[nData - 1], limites = new Array(nParams);
        // Se deducen las fronteras del dominio de análisis y se perfilan las capacidades de mutación.
    for (let i = 0; i < nParams; i += 4) {
        // Se desencadena un bucle para determinar el espectro de alteración para cada parámetro.
        limites[i] = [0, betaInicial[i] * 3]; limites[i + 1] = [betaInicial[i + 1] - 0.5, betaInicial[i + 1] + 0.5];
            // Se fijan las barreras permisibles tanto para la intensidad como para el epicentro del pico.
        limites[i + 2] = [0.001, betaInicial[i + 2] * 2.5]; limites[i + 3] = [0, 1];
            // Se asientan las delimitaciones concernientes a la magnitud del ancho y la proporción de la mezcla.
    }
        // Se consuma el ciclo de demarcación de fronteras operativas para las variables.
    let poblacion = Array.from({ length: tamPoblacion }, (_, i) => {
        // Se gesta la dotación inicial de individuos o posibles soluciones que compondrán la población.
        const genes = new Float64Array(nParams);
            // Se destina un arreglo numérico para custodiar la información genética de la unidad.
        for (let j = 0; j < nParams; j++) {
            // Se activa un recorrido para poblar el código genético acatando las restricciones del espectro.
            const rango = limites[j][1] - limites[j][0];
                // Se pondera la extensión íntegra de la brecha operativa permitida para este gen en particular.
            genes[j] = i === 0 ? betaInicial[j] : (i < tamPoblacion * 0.7 ? betaInicial[j] + (Math.random() - 0.5) * 0.2 * rango : limites[j][0] + Math.random() * rango);
                // Se asigna la configuración base al primer espécimen, variaciones leves al grueso y una aleatoriedad alta al remanente.
            genes[j] = Math.max(limites[j][0], Math.min(limites[j][1], genes[j]));
                // Se confinan los genes imperativamente dentro de sus marcos de tolerancia por seguridad.
        }
            // Se finaliza la conformación genética de la unidad evaluada en esta etapa.
        return { genes, error: Infinity };
            // Se integra la unidad a la población dotándola de un margen de error inicial de valor inalcanzable.
    });
        // Se sella el trámite de génesis para toda la población constituyente.
    const picosMem = JSON.parse(JSON.stringify(picosIniciales)), yFit = new Float64Array(nData);
        // Se instancian una réplica de los picos y un arreglo en blanco para fungir como pistas de prueba genéticas.
    let mejorErrorGlobal = Infinity, iterSinMejora = 0;
        // Se estatuyen variables de seguimiento para mensurar el progreso y detectar estancamientos en las generaciones.
    const evaluar = () => {
        // Se elabora un método interno encargado de calificar la aptitud de los especímenes vigentes.
        for (let ind of poblacion) {
            // Se impone un ciclo para compulsar cada unidad de la población activa.
            desempaquetarParametrosMutado(ind.genes, picosMem, xMin, xMax);
                // Se transducen los genes del espécimen a parámetros legibles para la configuración de la prueba.
            generarCurvaTeoricaMutada(xData, picosMem, yFit);
                // Se perfila la curva teórica subordinada a los dictados de ese código genético.
            let chiSq = 0;
                // Se instaura un contador base desde cero para aglomerar las divergencias de la curva propuesta.
            for (let k = 0; k < nData; k++) chiSq += ((yData[k] - yFit[k]) ** 2) / (yData[k] > 1 ? yData[k] : 1);
                // Se totalizan matemáticamente todas las discrepancias entre la propuesta genética y los datos del terreno.
            for (let p of picosMem) if (p.fwhm < 0.001 || p.amplitud < 0) chiSq *= 20;
                // Se penaliza severamente multiplicando el error si el espécimen propuso formas lógicamente aberrantes.
            ind.error = chiSq;
                // Se inscribe la cuantía del error como calificación final en el expediente del espécimen.
        }
            // Se culmina el análisis de discrepancias para toda la estirpe actual.
        poblacion.sort((a, b) => a.error - b.error);
            // Se ordena jerárquicamente a los especímenes, otorgando el pináculo a los de menor grado de error.
    };
        // Se da por clausurado el método sancionador de aptitudes.
    const seleccionar = () => {
        // Se instaura un criterio electivo tipo torneo para escoger a los progenitores de la cepa venidera.
        const a = poblacion[Math.floor(Math.random() * poblacion.length)], b = poblacion[Math.floor(Math.random() * poblacion.length)];
            // Se entresacan al azar a un par de contendientes extraídos del cuerpo general de la población.
        return a.error < b.error ? a : b;
            // Se corona y se retorna al contendiente que ostente la calificación de error más exigua de los dos.
    };
        // Se finaliza la formulación del criterio selectivo.
    evaluar();
        // Se ejecuta una inspección inaugural para catalogar a la generación fundadora.
    for (let iter = 0; iter < maxIter; iter++) {
        // Se desencadenan los ciclos de procreación y reemplazo generacional.
        if (poblacion[0].error < mejorErrorGlobal) {
            // Se inspecciona si el patriarca de esta generación superó el récord absoluto anterior.
            iterSinMejora = Math.abs(mejorErrorGlobal - poblacion[0].error) / Math.max(mejorErrorGlobal, 1e-12) < 1e-6 ? iterSinMejora + 1 : 0;
                // Se sanciona con una advertencia de estancamiento si la superación fue estadísticamente minúscula.
            mejorErrorGlobal = poblacion[0].error;
                // Se encumbra la calificación del patriarca actual como la nueva marca a batir.
        } else iterSinMejora++;
            // Se incrementa sumariamente la advertencia de estancamiento en caso de no registrarse progreso alguno.
        if (iterSinMejora > 25) { log(`Convergencia temprana en generación ${iter}`); break; }
            // Se extingue el ciclo evolutivo si el progreso lleva numerosas generaciones paralizado.
        const elites = Math.max(1, Math.floor(tamPoblacion * 0.1));
            // Se decreta salvaguardar inalterada a una porción mínima de la aristocracia poblacional.
        const nuevaPoblacion = poblacion.slice(0, elites).map(p => ({ genes: new Float64Array(p.genes), error: p.error }));
            // Se transplanta a esta élite hacia los registros de la prole subsiguiente.
        const tasaMutacion = Math.max(0.02, 0.15 - (0.13 * iter / maxIter));
            // Se constriñe la propensión a mutar conforme transcurren las generaciones, favoreciendo la estabilidad postrera.
        while (nuevaPoblacion.length < tamPoblacion) {
            // Se abre un ciclo de alumbramientos reiterativos hasta restablecer el cupo poblacional original.
            const p1 = seleccionar().genes, p2 = seleccionar().genes, hijo = new Float64Array(nParams);
                // Se consagran los genes de dos progenitores electos y se alista el soporte para la prole resultante.
            for (let j = 0; j < nParams; j++) {
                // Se recorre el espectro genético cruzando las características de la descendencia.
                hijo[j] = Math.random() < 0.5 ? p1[j] : p2[j];
                    // Se sortea igualitariamente la herencia de cada gen basándose en los rasgos paternos.
                if (Math.random() < tasaMutacion) hijo[j] = Math.max(limites[j][0], Math.min(limites[j][1], hijo[j] + (Math.random() - 0.5) * (limites[j][1] - limites[j][0]) * 0.1));
                    // Se somete al gen a una alteración fortuita esporádica enmarcada dentro de la franja tolerable.
            }
                // Se ultiman las transferencias genéticas hacia este vástago naciente.
            nuevaPoblacion.push({ genes: hijo, error: Infinity });
                // Se incorpora al retoño dentro de la nómina de la cohorte relevista.
        }
            // Se consuman todos los partos necesarios para relevar a la estirpe precedente.
        poblacion = nuevaPoblacion;
            // Se proclama oficialmente a la nueva estirpe como la población reinante del sistema.
        evaluar();
            // Se somete a la nueva estirpe a la criba evaluatoria para ordenar sus filas por aptitud.
    }
        // Se terminan las eras evolutivas de la optimización genética.
    const picosFinales = JSON.parse(JSON.stringify(picosIniciales));
        // Se plasma un clon inmaculado de las configuraciones iniciales para evitar su alteración permanente.
    desempaquetarParametrosMutado(poblacion[0].genes, picosFinales, xMin, xMax);
        // Se permean los rasgos del más apto de los sobrevivientes postreros hacia este clon.
    return picosFinales;
        // Se expiden los picos transmutados mediante genética algorítmica para finalizar el trámite.
}
    // Se da por sellado el trámite integral de mutación de optimización.


// ==================================================
// Menú De Resta instrumental.
// ==================================================
document.getElementById("btnRestaInstrumental").addEventListener("click", () => {
    // Se programa el botón de resta instrumental para iniciar la operación al ser presionado.
    if (!window.picosEstandarLM?.length && !window.picosEstandarPSO?.length && !window.picosEstandarGA?.length && !window.fwhmInstrumental?.length) return alert("No se ha calculado el FWHM instrumental del estándar por ningún método.");
        // Se evalúa la disponibilidad de la calibración del estándar en cualquiera de los modelos, deteniendo el cálculo si no existe ninguna.
    let procesados = 0, asimetria = false;
        // Se establece un contador de operaciones exitosas y un indicador booleano para detectar desajustes en el uso de los modelos.
    [
        // Se declara un arreglo que empareja estructuralmente cada modelo de la muestra con su respectivo modelo del estándar.
        { n: "Levenberg-Marquardt", dM: window.picosMuestraLM, dE: window.picosEstandarLM },
            // Se asocia la información procesada por Levenberg-Marquardt tanto para la muestra como para el estándar.
        { n: "PSO", dM: window.picosMuestraPSO, dE: window.picosEstandarPSO },
            // Se asocia la información procesada por Enjambre de Partículas tanto para la muestra como para el estándar.
        { n: "GA", dM: window.picosMuestraGA, dE: window.picosEstandarGA }
            // Se asocia la información procesada por Algoritmo Genético tanto para la muestra como para el estándar.
    ].forEach(({ n, dM, dE }) => {
        // Se inicia un recorrido iterativo para evaluar y procesar de forma independiente cada pareja de modelos definida en el arreglo.
        if (dM?.length && !dE?.length) { log(`Ajuste ${n} omitido: Muestra calculada, pero falta estándar correspondiente.`); asimetria = true; }
            // Se evalúa si el modelo fue aplicado a la muestra pero omitido en el estándar, registrando una alerta y activando el indicador de desajuste.
        else if (dM?.length && dE?.length && dM[0].fwhm !== undefined) {
            // Se verifica que el modelo haya sido aplicado exitosamente en ambos casos y que los datos cuenten con la estructura necesaria.
            restarEnsanchamientoInstrumental(dM, dE);
                // Se invoca el procedimiento matemático para descontar la contribución del equipo a los picos de la muestra correspondientes a este modelo.
            log(`--- Resta Instrumental: ${n} ---`);
                // Se inscribe en el registro del sistema un encabezado que anuncia los resultados del cálculo para el modelo en turno.
            dM.forEach((p, i) => log(`Pico: ${i + 1}   2θ: ${(p.x || 0).toFixed(4)}°   FWHM_obs: ${(p.fwhm || 0).toFixed(4)}°   η_obs: ${(p.eta ?? 0.5).toFixed(3)}   FWHM_inst: ${(p.fwhmInstInterpolado || 0).toFixed(4)}°   η_inst: ${(p.etaInstInterpolado || 0.5).toFixed(3)}   FWHM_muestra: ${(p.fwhmMuestra || 0).toFixed(4)}°${p.advertencia ? `   -> Aviso: ${p.advertencia}` : ""}`));
                // Se documenta de manera individual para cada pico el desglose de sus dimensiones originales, las atribuidas al equipo y su magnitud neta.
            procesados++;
                // Se incrementa el contador general confirmando que la resta instrumental se completó satisfactoriamente para la pareja de modelos.
        }
            // Se concluye la evaluación y el posible cálculo correspondiente a la pareja de modelos iterada.
    });
        // Se da por concluido el ciclo de revisión y cálculo para todas las parejas de modelos disponibles.
    if (procesados === 0) alert(asimetria ? "Resta bloqueada por asimetría. Si usaste LM en la muestra, DEBES usar LM en el estándar (y así sucesivamente)." : "No hay picos optimizados disponibles. Ejecuta LM, PSO o GA tanto en muestra como en estándar.");
        // Se evalúa si no se logró procesar ninguna pareja, emitiendo una advertencia correctiva basada en la presencia o ausencia del desajuste.
    else log("Cálculo de ensanchamiento intrínseco finalizado exitosamente.");
        // Se inscribe un mensaje conclusivo en el registro interno del sistema, confirmando la finalización exitosa de las operaciones posibles.
});
    // Se cierra el bloque de instrucciones primarias asignado al botón de resta instrumental estricta.
function interpolarFWHMInstrumental(xBuscado, listaEstandar) {
    // Se define un método matemático orientado a estimar la magnitud de la anchura instrumental en una posición angular determinada.
    const n = listaEstandar.length;
        // Se contabiliza la cantidad total de datos de calibración disponibles en el estándar suministrado.
    if (n === 0) return 0; if (n === 1) return listaEstandar[0].fwhm;
        // Se establecen cláusulas de seguridad, retornando un valor nulo si la lista carece de datos o el valor solitario si consta de un solo elemento.
    if (xBuscado <= listaEstandar[0].x) return Math.max(1e-6, listaEstandar[0].fwhm + (xBuscado - listaEstandar[0].x) * ((listaEstandar[1].fwhm - listaEstandar[0].fwhm) / (listaEstandar[1].x - listaEstandar[0].x || 1e-6)));
        // Se estima la magnitud proyectando la tendencia lineal si la posición angular requerida precede al límite inicial de la calibración.
    if (xBuscado >= listaEstandar[n - 1].x) return Math.max(1e-6, listaEstandar[n - 1].fwhm + (xBuscado - listaEstandar[n - 1].x) * ((listaEstandar[n - 1].fwhm - listaEstandar[n - 2].fwhm) / (listaEstandar[n - 1].x - listaEstandar[n - 2].x || 1e-6)));
        // Se estima la magnitud prolongando la tendencia lineal si la posición angular requerida rebasa el límite postrero de la calibración.
    for (let i = 0; i < n - 1; i++) if (xBuscado >= listaEstandar[i].x && xBuscado <= listaEstandar[i + 1].x) return listaEstandar[i].fwhm + (xBuscado - listaEstandar[i].x) * ((listaEstandar[i + 1].fwhm - listaEstandar[i].fwhm) / (listaEstandar[i + 1].x - listaEstandar[i].x || 1e-6));
        // Se ejecuta una búsqueda iterativa para localizar el intervalo pertinente y se interpola la magnitud mediante una línea secante.
    return 0;
        // Se retorna un valor nulo como salvaguarda en caso de que las iteraciones matemáticas no arrojen un resultado concluyente.
}
    // Se da por finalizado el método de estimación de las dimensiones instrumentales de anchura.
function interpolarEtaInstrumental(xBuscado, listaEstandar) {
    // Se define un método matemático orientado a estimar el índice de proporción de mezcla instrumental en una posición angular determinada.
    const n = listaEstandar.length, obtenerEta = p => p.eta ?? 0.5, restringir = v => Math.max(0, Math.min(1, v));
        // Se determinan variables base y se conciben funciones auxiliares para extraer el índice de mezcla y restringirlo invariablemente a sus límites formales.
    if (n === 0) return 0.5; if (n === 1) return obtenerEta(listaEstandar[0]);
        // Se establecen cláusulas operativas, retornando un índice mediano por omisión o el índice del único componente presente.
    if (xBuscado <= listaEstandar[0].x) return restringir(obtenerEta(listaEstandar[0]) + (xBuscado - listaEstandar[0].x) * ((obtenerEta(listaEstandar[1]) - obtenerEta(listaEstandar[0])) / (listaEstandar[1].x - listaEstandar[0].x || 1e-6)));
        // Se estima el índice proyectando la tendencia lineal hacia el exterior inferior del rango y se le constriñe para evitar inconsistencias teóricas.
    if (xBuscado >= listaEstandar[n - 1].x) return restringir(obtenerEta(listaEstandar[n - 1]) + (xBuscado - listaEstandar[n - 1].x) * ((obtenerEta(listaEstandar[n - 1]) - obtenerEta(listaEstandar[n - 2])) / (listaEstandar[n - 1].x - listaEstandar[n - 2].x || 1e-6)));
        // Se estima el índice prolongando la tendencia lineal hacia el exterior superior del rango, sometiéndolo de igual manera al confinamiento de seguridad.
    for (let i = 0; i < n - 1; i++) if (xBuscado >= listaEstandar[i].x && xBuscado <= listaEstandar[i + 1].x) return restringir(obtenerEta(listaEstandar[i]) + (xBuscado - listaEstandar[i].x) * ((obtenerEta(listaEstandar[i + 1]) - obtenerEta(listaEstandar[i])) / (listaEstandar[i + 1].x - listaEstandar[i].x || 1e-6)));
        // Se halla el segmento correspondiente a la posición y se interpola el índice de mezcla asegurando su confinamiento estructural.
    return 0.5;
        // Se emite un valor mediano por omisión si la interpolación concluye sin identificar el requerimiento numérico preciso.
}
    // Se termina el método de estimación de los índices de mezcla instrumentales.
function restarEnsanchamientoInstrumental(picosMuestra, picosEstandar) {
    // Se formula el algoritmo encargado de sustraer el efecto dispersivo originado por el equipo sobre los perfiles de la muestra.
    for (let p of picosMuestra) {
        // Se inicia un ciclo sistemático para procesar la sustracción en cada componente individual de la muestra.
        const fwhmInst = p.fwhmInstInterpolado = interpolarFWHMInstrumental(p.x, picosEstandar), etaInst = p.etaInstInterpolado = interpolarEtaInstrumental(p.x, picosEstandar), etaObs = p.eta ?? 0.5;
            // Se computan los valores instrumentales ad hoc para la posición del componente y se extrae su propio índice de mezcla.
        p.fwhmMuestra_L = Math.max((etaObs * p.fwhm) - (etaInst * fwhmInst), 0);
            // Se deslinda y se extrae la fracción del ensanchamiento regida por un comportamiento lorentziano puro, blindándola contra valores negativos.
        p.fwhmMuestra_G = Math.sqrt(Math.max(((1 - etaObs) * p.fwhm) ** 2 - ((1 - etaInst) * fwhmInst) ** 2, 0));
            // Se deslinda y se sustrae la fracción del ensanchamiento gobernada por un comportamiento gaussiano aplicando una diferenciación de cuadrados controlada.
        p.fwhmMuestra = p.fwhmMuestra_L + p.fwhmMuestra_G;
            // Se unifican ambas fracciones resultantes para sintetizar la medida de anchura que emana exclusivamente de la naturaleza del espécimen.
        p.advertencia = p.fwhm < fwhmInst ? "FWHM instrumental mayor que el observado" : null;
            // Se cataloga y se anexa una alerta operativa al componente si los cálculos sugieren que la máquina infiere una dispersión anómala.
    }
        // Se concluye la labor de sustracción y consolidación de magnitudes intrínsecas para la muestra.
}
    // Se clausura el diseño lógico del algoritmo de sustracción instrumental.


// ==================================================
// Menú De Comparación De Optimizaciones.
// ==================================================
document.getElementById("btnMejorOptimizador").addEventListener("click", () => {
    // Se programa el botón de comparativa para que inicie la evaluación y contraste de los modelos matemáticos.
    if (!datosActuales?.y?.length) return alert("No hay datos de la muestra cargados.");
        // Se corrobora la existencia de datos empíricos válidos, deteniendo tajantemente la ejecución si la muestra está vacía.
    const { x, y } = datosActuales, n = x.length, resultados = [];
        // Se extraen los vectores de datos, se contabiliza su dimensión y se alista un contenedor para agrupar los diagnósticos.
    const evaluar = (nombre, picos) => {
        // Se elabora una función interna orientada a calificar la exactitud matemática de un conjunto de picos específico.
        if (!picos?.length) return;
            // Se evade silenciosamente la evaluación si el modelo proporcionado carece de datos procesados.
        const yCalc = new Float64Array(n); generarCurvaTeoricaMutada(x, picos, yCalc);
            // Se proyecta la silueta teórica dictaminada por la configuración de los picos y se almacena en memoria.
        const Rwp = calcularRwp(y, yCalc), Rp = calcularRp(y, yCalc), Rexp = calcularRexp(y, picos.length * 4);
            // Se computan de forma rigurosa los índices porcentuales de calidad de ajuste estipulados por el método de Rietveld.
        resultados.push({ modelo: nombre, Rwp, Rp, Rexp, GoF: Rexp === 0 ? 0 : (Rwp / Rexp) ** 2 });
            // Se agrupan los índices, se calcula el factor de bondad de ajuste (Chi-cuadrada) y se registran en el contenedor.
    };
        // Se da por terminada la definición de la función evaluadora.
    evaluar("Levenberg-Marquardt (LM)", window.picosMuestraLM);
        // Se ordena la tasación de calidad para los resultados derivados del método de Levenberg-Marquardt.
    evaluar("Enjambre de Partículas (PSO)", window.picosMuestraPSO);
        // Se ordena la tasación de calidad para los resultados provenientes de la optimización por Enjambre de Partículas.
    evaluar("Algoritmo Genético (GA)", window.picosMuestraGA);
        // Se ordena la tasación de calidad para los resultados obtenidos a través del Algoritmo Genético.
    if (!resultados.length) return alert("Ejecuta al menos un modelo de optimización (LM, PSO o GA) antes de comparar.");
        // Se exige que al menos un modelo contenga resultados, interrumpiendo el flujo si no hay información que contrastar.
    resultados.sort((a, b) => a.Rwp - b.Rwp);
        // Se reordenan los diagnósticos priorizando a los modelos que lograron los menores índices ponderados de error.
    log("\n=======================================================\n COMPARACIÓN DE OPTIMIZACIONES. - MÉTRICAS GLOBALES RIETVELD \n=======================================================");
        // Se plasma en el registro del sistema un encabezado distintivo para presentar la comparativa general.
    resultados.forEach((r, i) => log(`${i + 1}. ${r.modelo}\n   Rwp: ${r.Rwp.toFixed(3)} %\n   Rp: ${r.Rp.toFixed(3)} %\n   Rexp: ${r.Rexp.toFixed(3)} %\n   GoF: ${r.GoF.toFixed(3)}\n=======================================================`));
        // Se transcriben metódicamente los diagnósticos y las métricas porcentuales de todos los modelos rankeados.
    const mejorModelo = resultados[0];
        // Se aísla el modelo que coronó el listado al ostentar la mayor precisión comprobable en el cálculo.
    alert(`MEJOR MODELO MATEMÁTICO:\n${mejorModelo.modelo}\n\nRwp = ${mejorModelo.Rwp.toFixed(3)} %\nRp = ${mejorModelo.Rp.toFixed(3)} %\nRexp = ${mejorModelo.Rexp.toFixed(3)} %\nGoF = ${mejorModelo.GoF.toFixed(3)}`);
        // Se emite una notificación emergente para informar de forma concluyente cuál fue el modelo más certero.
});
    // Se sella el bloque de instrucciones operativas encomendado al botón de comparativa.
function calcularRwp(yO, yC) {
    // Se instaura un procedimiento destinado a computar el factor R de patrón ponderado, sopesando las desigualdades observadas.
    let num = 0, den = 0;
        // Se establecen dos acumuladores a cero para recolectar el avance de las sumatorias matemáticas.
    for (let i = 0; i < yO.length; i++) { const w = 1 / Math.max(yO[i], 1e-6); num += w * ((yO[i] - yC[i]) ** 2); den += w * (yO[i] ** 2); }
        // Se pondera la brecha entre el modelo y el entorno empírico recurriendo al inverso de la intensidad observada como peso estadístico.
    return den === 0 ? 0 : Math.sqrt(num / den) * 100;
        // Se emite la división en formato porcentual, precaviendo que un denominador nulo pueda desestabilizar la matemática del sistema.
}
    // Se termina el algoritmo responsable del cálculo del factor de patrón ponderado.
function calcularRp(yO, yC) {
    // Se establece el procedimiento concebido para la extracción del factor R de patrón basándose en divergencias numéricas en bruto.
    let num = 0, den = 0;
        // Se preparan dos sumadores en cero que fungirán como dividendo y divisor del cómputo porcentual subsecuente.
    for (let i = 0; i < yO.length; i++) { num += Math.abs(yO[i] - yC[i]); den += Math.abs(yO[i]); }
        // Se aglomeran las magnitudes absolutas de las desviaciones y se comparan contra la suma total de las intensidades provistas.
    return den === 0 ? 0 : (num / den) * 100;
        // Se concreta y se franquea la respuesta con escala porcentual, conjurando posibles fallas en caso de carecer de datos.
}
    // Se formaliza el término de las pautas para obtener el factor de patrón en bruto.
function calcularRexp(yO, numParametros) {
    // Se pauta la ecuación para calcular el factor R esperado, el cual representa el límite teórico de calidad debido al ruido estadístico.
    let sumObs = 0; for (let v of yO) sumObs += v;
        // Se acopia la totalidad de la intensidad bruta emanada por las mediciones de la lectura original.
    return sumObs === 0 ? 0 : Math.sqrt(Math.max(1, yO.length - numParametros) / sumObs) * 100;
        // Se estipula la cuota de error incorporando los grados de libertad del sistema (puntos medidos menos parámetros ajustados).
}
    // Se cierra el planteamiento analítico para la predicción del error fundamental esperado.
log("Bienvenido a Mosli.");
    // Se da el mensaje de bienvenida.
