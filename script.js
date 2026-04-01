/* ==========================================================================
   Ballesta Kids · Generador de Prompts — Lógica JavaScript
   ==========================================================================
   Este archivo maneja toda la interacción del usuario:
   - Seleccionar opciones en cada paso
   - Navegar entre pasos
   - Generar el prompt final
   - Copiar al portapapeles
   ========================================================================== */

/* --------------------------------------------------------------------------
   ESTADO DE LA APLICACION
   --------------------------------------------------------------------------
   Este objeto guarda las selecciones del usuario mientras avanza por los pasos.
   Empieza todo en null (nada seleccionado) y se va llenando.
   -------------------------------------------------------------------------- */
const selections = {
  tipo: null,       // Paso 1: tipo de contenido (atencion, conexion, etc.)
  audiencia: null,  // Paso 2: a quién va dirigido (mama, papa, etc.)
  pilar: null,      // Paso 3: pilar temático (humor, empatia, etc.)
  duracion: null,   // Paso 4: duración del video (7-15 segundos, etc.)
};

/* --------------------------------------------------------------------------
   TEXTOS DE AYUDA PARA CADA DURACION
   --------------------------------------------------------------------------
   Cuando el usuario selecciona una duración, mostramos un consejo debajo.
   -------------------------------------------------------------------------- */
const DURATION_ADVICE = {
  '7-15 segundos': '⚡ Hooks virales, humor, POV. El scroll se para en el primer frame o no se para. Máxima compartibilidad.',
  '15-30 segundos': '🛍️ Mostrar producto en uso real. Tiempo para prueba + resultado visible.',
  '30-45 segundos': '💛 Conexión emocional. Pace lento, música cálida, texto como ancla narrativa.',
  '45 segundos a 1 minuto': '🎬 Storytelling completo. Intro + nudo + cierre. Solo si la historia lo merece.',
};

/* --------------------------------------------------------------------------
   ETIQUETAS LEGIBLES PARA CADA OPCION
   --------------------------------------------------------------------------
   Estas etiquetas se usan en el resultado final para mostrar qué eligió
   el usuario de forma bonita (con emoji incluido).
   -------------------------------------------------------------------------- */
const LABELS = {
  tipo: {
    atencion: '🎯 Atención TOFU',
    conexion: '💛 Conexión MOFU',
    confianza: '🛡️ Confianza MOFU',
    conversion: '🛒 Conversión BOFU',
    fidelizacion: '🌱 Fidelización',
    recompra: '🔄 Recompra',
  },
  audiencia: {
    mama: '👩 Mamá',
    papa: '👨 Papá',
    padres: '👨‍👩‍👦 Ambos padres',
    mama_millennial: '📱 Mamá millennial',
    familia: '🏡 Familia',
  },
  pilar: {
    humor: '😂 Humor',
    empatia: '🤝 Empatía',
    educativo: '📚 Educativo',
    motivacional: '🌟 Motivacional',
    nostalgia: '🕰️ Nostalgia',
    dolor: '💭 Punto de dolor',
  },
};


/* ==========================================================================
   FUNCIONES DE SELECCION
   ==========================================================================
   Cada paso tiene su propia función para manejar cuando el usuario
   hace click en una opción. Todas siguen el mismo patrón:
   1. Quitar la clase "selected" de todas las opciones del grupo
   2. Agregar "selected" a la que se hizo click
   3. Guardar el valor en el objeto "selections"
   4. Habilitar el botón "Siguiente"
   ========================================================================== */

/**
 * Paso 1: Seleccionar tipo de contenido
 * Se llama cuando el usuario hace click en una tarjeta de tipo.
 */
function selectContentType(card) {
  // Quitar selección de todas las tarjetas hermanas
  card.closest('.options-grid').querySelectorAll('.option-card').forEach(function(c) {
    c.classList.remove('selected');
  });
  // Marcar esta como seleccionada
  card.classList.add('selected');
  // Guardar el valor (viene del atributo data-value del HTML)
  selections.tipo = card.dataset.value;
  // Habilitar el botón "Siguiente" de este paso
  document.getElementById('next-step-1').disabled = false;
}

/**
 * Paso 2: Seleccionar audiencia
 * Se llama cuando el usuario hace click en un tag de audiencia.
 */
function selectAudience(tag) {
  tag.closest('.tags').querySelectorAll('.tag').forEach(function(t) {
    t.classList.remove('selected');
  });
  tag.classList.add('selected');
  selections.audiencia = tag.dataset.value;
  document.getElementById('next-step-2').disabled = false;
}

/**
 * Paso 3: Seleccionar pilar temático
 * Se llama cuando el usuario hace click en una tarjeta de pilar.
 */
function selectPillar(card) {
  card.closest('.pillar-grid').querySelectorAll('.pillar-card').forEach(function(c) {
    c.classList.remove('selected');
  });
  card.classList.add('selected');
  selections.pilar = card.dataset.value;
  document.getElementById('next-step-3').disabled = false;
}

/**
 * Paso 4: Seleccionar duración
 * Se llama cuando el usuario hace click en un botón de duración.
 * También actualiza el texto de consejo debajo de los botones.
 */
function selectDuration(button) {
  document.querySelectorAll('.duration-button').forEach(function(b) {
    b.classList.remove('selected');
  });
  button.classList.add('selected');
  selections.duracion = button.dataset.value;
  // Mostrar el consejo correspondiente a esta duración
  document.getElementById('duration-advice').textContent = DURATION_ADVICE[button.dataset.value];
  document.getElementById('next-step-4').disabled = false;
}


/* ==========================================================================
   NAVEGACION ENTRE PASOS
   ==========================================================================
   La función goToStep() controla qué panel se muestra y actualiza
   el stepper visual (los circulitos numerados arriba).
   ========================================================================== */

/**
 * Navega al paso indicado.
 * @param {number} step - Número del paso (1 a 5)
 */
function goToStep(step) {
  // Ocultar todos los paneles
  document.querySelectorAll('.panel').forEach(function(panel) {
    panel.classList.remove('active');
  });

  // Mostrar el panel del paso solicitado
  var targetPanel = document.getElementById('panel-' + step);
  if (targetPanel) {
    targetPanel.classList.add('active');
  }

  // Actualizar el stepper: marcar pasos anteriores como "done" y el actual como "active"
  document.querySelectorAll('.stepper-step').forEach(function(stepElement, index) {
    stepElement.classList.remove('active', 'done');
    if (index + 1 < step) {
      stepElement.classList.add('done');    // Pasos anteriores = completados
    }
    if (index + 1 === step) {
      stepElement.classList.add('active');  // Paso actual = activo
    }
  });

  // Ocultar el resultado si estamos navegando hacia atrás
  document.getElementById('result').style.display = 'none';

  // Scroll suave hacia arriba para que el usuario vea el nuevo paso
  window.scrollTo({ top: 0, behavior: 'smooth' });
}


/* ==========================================================================
   GENERACION DEL PROMPT
   ==========================================================================
   Esta es la función principal. Toma todas las selecciones del usuario
   y construye un prompt detallado para que lo pegue en una IA.
   ========================================================================== */

function buildPrompt() {
  // Ocultar paneles y marcar todos los pasos como completados
  document.querySelectorAll('.panel').forEach(function(panel) {
    panel.classList.remove('active');
  });
  document.querySelectorAll('.stepper-step').forEach(function(stepElement, index) {
    stepElement.classList.remove('active', 'done');
    if (index < 4) {
      stepElement.classList.add('done');
    }
    if (index === 4) {
      stepElement.classList.add('active');
    }
  });

  // Mostrar la sección de resultado
  var resultSection = document.getElementById('result');
  resultSection.style.display = 'block';

  // Actualizar el título con las selecciones
  document.getElementById('result-title').textContent =
    LABELS.tipo[selections.tipo] + ' · ' +
    LABELS.pilar[selections.pilar] + ' · ' +
    LABELS.audiencia[selections.audiencia];

  // Actualizar los chips/tags del resultado
  var metaContainer = document.getElementById('result-meta');
  // Limpiar contenido anterior de forma segura (sin innerHTML)
  while (metaContainer.firstChild) {
    metaContainer.removeChild(metaContainer.firstChild);
  }
  var chipTexts = [
    LABELS.tipo[selections.tipo],
    LABELS.audiencia[selections.audiencia],
    LABELS.pilar[selections.pilar],
    '⏱ ' + selections.duracion,
  ];
  chipTexts.forEach(function(text) {
    var chip = document.createElement('span');
    chip.className = 'chip';
    chip.textContent = text;
    metaContainer.appendChild(chip);
  });

  // Generar y mostrar el prompt
  var promptText = generatePromptText();
  document.getElementById('prompt-text').textContent = promptText;

  // Resetear el botón de copiar
  document.getElementById('copy-text').textContent = 'Copiar';
  document.getElementById('copy-button').classList.remove('copied');

  // Scroll hacia abajo para ver el resultado
  window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
}


/* --------------------------------------------------------------------------
   TEXTOS DESCRIPTIVOS PARA EL PROMPT
   --------------------------------------------------------------------------
   Cada opción tiene una descripción larga que se incluye en el prompt final.
   Están organizados por paso para que sea fácil encontrarlos y editarlos.
   -------------------------------------------------------------------------- */

/** Descripciones de cada tipo de contenido (Paso 1) */
const CONTENT_TYPE_DESCRIPTIONS = {
  atencion: 'de ATENCIÓN (TOFU): su objetivo es parar el scroll y atraer nuevo público, no vender. Debe ser viral, directo, con hook en los primeros 2 segundos.',
  conexion: 'de CONEXIÓN (MOFU): su objetivo es generar identificación profunda. El espectador debe pensar "esto me representa". No es sobre el producto, es sobre la crianza.',
  confianza: 'de CONFIANZA (MOFU): su objetivo es justificar la compra sin vender directamente. Mostrar resistencia real, uso real, resultados reales del producto.',
  conversion: 'de CONVERSIÓN (BOFU): su objetivo es cerrar la decisión de compra. Necesita CTA claro, puede mencionar precio o stock. Directo pero humano.',
  fidelizacion: 'de FIDELIZACIÓN (comunidad): su objetivo es construir identidad de marca. La audiencia ya conoce Ballesta. Queremos que se sientan parte.',
  recompra: 'de RECOMPRA (retención): va dirigido a clientes que ya compraron. Objetivo: que vuelvan. Puede incluir nuevas colecciones o temporadas.',
};

/** Descripciones de cada audiencia (Paso 2) */
const AUDIENCE_DESCRIPTIONS = {
  mama: 'Mamás entre 25 y 38 años, activas en redes, que buscan criar con intención. Valoran lo natural, se identifican con el caos cotidiano y buscan soluciones prácticas.',
  papa: 'Papás entre 28 y 40 años, involucrados en la crianza activa. Aprecian la funcionalidad y la durabilidad más que la estética.',
  padres: 'Ambos padres por igual. Contenido inclusivo que no asuma rol de género en la crianza.',
  mama_millennial: 'Mamás millennials (30-40 años) que crecieron sin smartphones. Sienten nostalgia por su propia infancia y quieren replicarla para sus hijos. Muy activas en TikTok e Instagram.',
  familia: 'La familia como unidad. Contenido que muestra momentos reales compartidos, puede incluir niños, mamá y papá.',
};

/** Descripciones de cada pilar temático (Paso 3) */
const PILLAR_DESCRIPTIONS = {
  humor: 'HUMOR: El video debe generar risa o una sonrisa. Alta compartibilidad. Formato POV, "nadie: / mi hijo:", situación cotidiana exagerada. El humor viene de la identificación, no del ridículo.',
  empatia: 'EMPATÍA: El video dice "te entiendo". Valida el caos diario de criar. No es perfecto ni aspiracional. Es real, cálido, cercano.',
  educativo: 'EDUCATIVO: Comparte información útil sobre crianza consciente, desarrollo infantil, o beneficios reales de reducir tiempo de pantalla. Tono informativo pero accesible.',
  motivacional: 'MOTIVACIONAL: Refuerza que los papás están haciendo las cosas bien. Inspira sin presionar. Tono cálido, positivo, que levanta el ánimo.',
  nostalgia: 'NOSTALGIA: Activa recuerdos de la propia infancia de los papás millennials. Contrasta cómo jugaban ellos vs cómo juegan sus hijos ahora. Emocionalmente poderoso.',
  dolor: 'PUNTO DE DOLOR: Nombra un problema real que viven los padres (ropa que se rompe, niños pegados a pantallas, caos en la mañana). No destruye: ilumina la solución de forma natural.',
};

/** Descripciones de cada duración (Paso 4) */
const DURATION_DESCRIPTIONS = {
  '7-15 segundos': 'El video dura entre 7 y 15 segundos. CRÍTICO: el hook visual o verbal debe estar en el primer frame. Sin introducción. Sin logos al inicio. Sonido trending prioritario.',
  '15-30 segundos': 'El video dura entre 15 y 30 segundos. Tiempo suficiente para mostrar problema + solución o producto en uso real. Alta calidad de imagen en los detalles.',
  '30-45 segundos': 'El video dura entre 30 y 45 segundos. Pace lento, música emocional o silencio, texto en pantalla como ancla narrativa. Luz natural obligatoria.',
  '45 segundos a 1 minuto': 'El video dura entre 45 segundos y 1 minuto. Estructura clara: intro (problema/hook) + desarrollo + cierre emocional o CTA. Solo si la historia lo justifica.',
};

/**
 * Genera el texto completo del prompt basado en las selecciones del usuario.
 * Este texto es lo que el usuario va a copiar y pegar en ChatGPT/Perplexity.
 */
function generatePromptText() {
  return 'Eres un estratega de contenido especializado en TikTok e Instagram Reels para marcas de estilo de vida familiar. \n' +
'\n' +
'CONTEXTO DE LA MARCA:\n' +
'- Nombre: Ballesta Kids\n' +
'- Producto: Ropa resistente para niños que viven al aire libre, juegan en el parque, se ensucian, corren y no paran.\n' +
'- Posicionamiento: "La ropa para niños que viven de verdad"\n' +
'- Frase central: "Menos pantallas. Más infancia. Ballesta Kids."\n' +
'- Diferencial: No es ropa de moda para posar. Es ropa hecha para aguantar barro, pasto, ketchup, 3 horas en el parque y 20 lavadas.\n' +
'- Audiencia base: Papás y mamás entre 25-40 años, principalmente en Colombia/Latinoamérica, que quieren darles a sus hijos una infancia activa.\n' +
'- Tono de marca: Real, cercano, sin filtros de perfección. Nunca corporativo. Siempre desde la experiencia de vivir la infancia.\n' +
'- REGLA DE ORO: El contenido NUNCA dice "compra ropa". El contenido dice "así se vive la infancia… y Ballesta está ahí".\n' +
'\n' +
'BRIEF DEL VIDEO A CREAR:\n' +
'- Tipo de contenido: ' + CONTENT_TYPE_DESCRIPTIONS[selections.tipo] + '\n' +
'- Audiencia objetivo: ' + AUDIENCE_DESCRIPTIONS[selections.audiencia] + '\n' +
'- Pilar temático: ' + PILLAR_DESCRIPTIONS[selections.pilar] + '\n' +
'- Duración: ' + DURATION_DESCRIPTIONS[selections.duracion] + '\n' +
'\n' +
'TU TAREA:\n' +
'1. Busca en TikTok, Instagram Reels y Google Trends cuáles son los formatos de video, sonidos y tendencias que están siendo más virales RIGHT NOW en el nicho de crianza, maternidad, familia y lifestyle infantil en español.\n' +
'2. Con base en esas tendencias reales y actuales, propón 3 ideas concretas de video para Ballesta Kids que cumplan el brief anterior.\n' +
'\n' +
'Para cada idea entrega:\n' +
'- TÍTULO: Nombre corto del video\n' +
'- TENDENCIA BASE: En qué formato o tendencia actual se inspira y por qué está funcionando ahora\n' +
'- HOOK: La frase o texto exacto de apertura (los primeros 2 segundos)\n' +
'- DESARROLLO: Qué pasa en el video, paso a paso (máximo 5 pasos)\n' +
'- CIERRE/CTA: Cómo termina el video\n' +
'- SONIDO SUGERIDO: Tipo de audio o canción trending que iría bien\n' +
'- POR QUÉ VA A FUNCIONAR: Una razón concreta basada en los datos que encontraste\n' +
'\n' +
'Al final, indica cuál de las 3 ideas tiene más potencial viral AHORA y por qué.';
}


/* ==========================================================================
   COPIAR AL PORTAPAPELES
   ========================================================================== */

/**
 * Copia el prompt generado al portapapeles del usuario.
 * Muestra feedback visual ("Copiado") durante 2.5 segundos.
 */
function copyPrompt() {
  var text = document.getElementById('prompt-text').textContent;

  navigator.clipboard.writeText(text).then(function() {
    // Feedback visual: cambiar texto y color del botón
    document.getElementById('copy-text').textContent = '✓ Copiado';
    document.getElementById('copy-button').classList.add('copied');

    // Después de 2.5 segundos, restaurar el botón
    setTimeout(function() {
      document.getElementById('copy-text').textContent = 'Copiar';
      document.getElementById('copy-button').classList.remove('copied');
    }, 2500);
  });
}


/* ==========================================================================
   REINICIAR
   ========================================================================== */

/**
 * Reinicia todo: borra las selecciones, quita estilos seleccionados
 * y vuelve al paso 1.
 */
function restart() {
  // Limpiar selecciones
  selections.tipo = null;
  selections.audiencia = null;
  selections.pilar = null;
  selections.duracion = null;

  // Quitar la clase "selected" de todos los elementos seleccionables
  document.querySelectorAll('.option-card, .tag, .pillar-card, .duration-button').forEach(function(el) {
    el.classList.remove('selected');
  });

  // Deshabilitar todos los botones "Siguiente"
  document.querySelectorAll('.button-next').forEach(function(button) {
    button.disabled = true;
  });

  // Ocultar resultado y resetear consejo de duración
  document.getElementById('result').style.display = 'none';
  document.getElementById('duration-advice').textContent = 'Selecciona una duración para ver la recomendación';

  // Volver al paso 1
  goToStep(1);
}
