// El agente como hilo del curso: un modelo de lenguaje, en un ciclo, con herramientas, para cumplir un objetivo.
// window.agentSVG(on) dibuja el diagrama; on = 'contexto' | 'herramientas' | 'evaluaciones' | null.
// window.agentBadge(on, fwd) es la versión chica de la esquina, con la sesión que profundiza.
window.agentSVG = (on) => {
  const nodes = [['contexto', 300, 110, 300, 62, 'middle'], ['herramientas', 464.5, 395, 470, 462, 'middle'], ['evaluaciones', 135.5, 395, 130, 462, 'middle']];
  return `<svg class="agent" viewBox="0 0 600 500" aria-hidden="true">
    <circle class="ring" cx="300" cy="300" r="190"/>
    <path class="loop" d="M 455 190 A 190 190 0 0 1 488 270"/><path class="loop-head" d="M 478 262 L 489 276 L 497 259"/>
    <circle class="core" cx="300" cy="300" r="100"/>
    <text class="core-t" x="300" y="296">modelo</text><text class="core-s" x="300" y="326">de lenguaje</text>
    ${nodes.map(([n, x, y, tx, ty, a]) => `<g class="${n === on ? 'on' : ''}"><circle class="node" cx="${x}" cy="${y}" r="15"/><text x="${tx}" y="${ty}" text-anchor="${a}">${n}</text></g>`).join('')}
  </svg>`;
};
window.agentBadge = (on, fwd) => `<div class="agent-mini">${window.agentSVG(on)}<div><div class="part">${on}</div><div class="fwd">${fwd}</div></div></div>`;

// Act 1 · Apertura: portada, repaso de la sesión 02, fe de erratas, pendientes, agenda.
(() => {
  Deck.css(`
    #s-portada .pt-l { position: absolute; left: var(--pad-x); top: 250px; width: 1000px; }
    #s-portada .pt-title { font-size: 120px; font-weight: 500; letter-spacing: -0.035em; line-height: 1.0; margin: 26px 0 28px; }
    #s-portada .pt-sub { font-size: 44px; color: var(--dim); margin: 0; }
    #s-portada .pt-qrs { position: absolute; right: var(--pad-x); top: 250px; display: grid; grid-template-columns: repeat(2, 250px); gap: 72px; }
    #s-portada .pt-qr { text-align: center; }
    #s-portada .pt-qr .tile { width: 250px; height: 250px; padding: 16px; border-radius: 20px; background: #fff; }
    #s-portada .pt-qr img { width: 100%; height: 100%; display: block; image-rendering: pixelated; }
    #s-portada .pt-qr .url { margin-top: 14px; font-family: var(--mono); font-size: 20px; white-space: nowrap; }

    #s-recuerda .rc { list-style: none; padding: 0; margin: 10px 0 0; max-width: 1600px; counter-reset: q; }
    #s-recuerda .rc li { counter-increment: q; display: grid; grid-template-columns: 90px 1fr; padding: 28px 0; border-top: 2px solid var(--hair); font-size: 48px; line-height: 1.2; letter-spacing: -0.01em; }
    #s-recuerda .rc li:last-child { border-bottom: 2px solid var(--hair); }
    #s-recuerda .rc li::before { content: counter(q); font-family: var(--mono); font-size: 30px; color: var(--accent); padding-top: 12px; }

    .agent { display: block; width: 100%; height: auto; overflow: visible; }
    .agent .ring { fill: none; stroke: var(--faint); stroke-width: 2.5; stroke-dasharray: 6 9; }
    .agent .loop, .agent .loop-head { fill: none; stroke: var(--dim); stroke-width: 3; }
    .agent .core { fill: none; stroke: var(--fg); stroke-width: 3; }
    .agent text { fill: var(--dim); font-family: var(--sans); font-size: 30px; }
    .agent .core-t { fill: var(--fg); font-size: 40px; font-weight: 500; text-anchor: middle; }
    .agent .core-s { fill: var(--dim); font-size: 24px; text-anchor: middle; }
    .agent .node { fill: var(--bg); stroke: var(--faint); stroke-width: 3; }
    .agent .on .node { fill: var(--accent); stroke: var(--accent); }
    .agent .on text { fill: var(--accent); font-weight: 500; }
    .agent-mini { position: absolute; right: var(--pad-x); bottom: 34px; display: flex; align-items: center; gap: 18px; z-index: 2; }
    .agent-mini .agent { width: 108px; }
    .agent-mini .agent .ring, .agent-mini .agent .node { stroke: var(--dim); }
    .agent-mini .agent text { display: none; }
    .agent-mini .agent .ring { stroke-width: 6; stroke-dasharray: 10 14; }
    .agent-mini .agent .core, .agent-mini .agent .loop, .agent-mini .agent .loop-head { stroke-width: 7; }
    .agent-mini .agent .node { stroke-width: 6; }
    .agent-mini .part { font-size: 26px; color: var(--accent); font-weight: 500; line-height: 1.1; }
    .agent-mini .fwd { font-family: var(--mono); font-size: 19px; color: var(--dim); margin-top: 4px; white-space: nowrap; }

    #s-modulo1 .m1 { display: grid; grid-template-columns: 1fr 1fr; gap: 72px; margin-top: 6px; }
    #s-modulo1 .m1 h3 { font-size: 40px; font-weight: 500; margin: 12px 0 18px; letter-spacing: -0.01em; }
    #s-modulo1 .m1 ul { list-style: none; padding: 0; margin: 0; }
    #s-modulo1 .m1 li { font-size: 28px; line-height: 1.35; padding: 14px 0; border-top: 2px solid var(--hair); color: var(--dim); }
    #s-modulo1 .m1 li b { color: var(--fg); font-weight: 500; font-family: var(--mono); margin-right: 10px; }
    #s-modulo1 .take { font-size: 30px; margin: 18px 0 0; }
    #s-modulo1 .bottom { font-size: 40px; margin-top: 44px; max-width: 1600px; line-height: 1.25; }

    #s-conceptos .cp { display: grid; grid-template-columns: 1fr 1fr; gap: 0 64px; margin-top: 4px; }
    #s-conceptos .c { display: grid; grid-template-columns: 270px 1fr; gap: 0 22px; padding: 11px 0; border-top: 2px solid var(--hair); align-items: baseline; }
    #s-conceptos .c .k { font-size: 28px; font-weight: 500; line-height: 1.15; }
    #s-conceptos .c .d { font-size: 23px; line-height: 1.3; color: var(--dim); }
    #s-conceptos .c .v { display: block; font-family: var(--mono); font-size: 18px; color: var(--accent); margin-top: 6px; letter-spacing: .03em; }

    #s-agente .ag { display: grid; grid-template-columns: 620px 1fr; gap: 80px; align-items: center; }
    #s-agente .def { font-size: 52px; font-weight: 500; letter-spacing: -0.02em; line-height: 1.15; margin: 0 0 14px; }
    #s-agente .def-cite { font-family: var(--mono); font-size: 20px; color: var(--dim); margin: 0 0 40px; }
    #s-agente .w { display: grid; grid-template-columns: 260px 1fr; padding: 16px 0; border-top: 2px solid var(--hair); font-size: 29px; line-height: 1.3; }
    #s-agente .w .k { color: var(--accent); font-weight: 500; }
    #s-agente .w .d { color: var(--dim); }

    #s-mapa .mp { display: grid; grid-template-columns: repeat(6, 1fr); gap: 22px; margin-top: 10px; }
    #s-mapa .md { border: 2px solid var(--hair); border-radius: 16px; padding: 22px 22px 24px; min-height: 470px; display: flex; flex-direction: column; }
    #s-mapa .md.done { opacity: .55; }
    #s-mapa .md.now { border-color: var(--accent); }
    #s-mapa .md .n { font-family: var(--mono); font-size: 20px; color: var(--dim); letter-spacing: .14em; }
    #s-mapa .md.now .n { color: var(--accent); }
    #s-mapa .md h3 { font-size: 30px; font-weight: 500; line-height: 1.15; margin: 12px 0 14px; letter-spacing: -0.01em; }
    #s-mapa .md .part { font-family: var(--mono); font-size: 19px; color: var(--accent); letter-spacing: .06em; text-transform: uppercase; margin: 0 0 14px; }
    #s-mapa .md p { font-size: 22px; line-height: 1.35; color: var(--dim); margin: 0 0 8px; }
    #s-mapa .md .ses { margin-top: auto; font-family: var(--mono); font-size: 19px; color: var(--faint); }
    #s-mapa .bottom { font-size: 34px; margin-top: 34px; }



    #s-pendientes .pd { display: grid; grid-template-columns: 1fr 1fr; gap: 64px; margin-top: 10px; }
    #s-pendientes .pd h3 { font-size: 48px; font-weight: 500; margin: 14px 0 18px; }
    #s-pendientes .pd p { font-size: 30px; color: var(--dim); line-height: 1.4; margin: 0 0 22px; }

    #s-hoy .hy { list-style: none; padding: 0; margin: 0; max-width: 1560px; }
    #s-hoy .hy li { display: grid; grid-template-columns: 90px 1fr 240px; padding: 16px 0; border-top: 2px solid var(--hair); font-size: 40px; align-items: baseline; }
    #s-hoy .hy li:last-child { border-bottom: 2px solid var(--hair); }
    #s-hoy .hy .n { font-family: var(--mono); font-size: 26px; color: var(--accent); }
    #s-hoy .hy .m { font-family: var(--mono); font-size: 24px; color: var(--dim); text-align: right; }
  `);

  Deck.act(1, 'Apertura', [
    {
      id: 'portada',
      title: 'El prompt es código',
      time: 60,
      particles: { shape: 'knot', opacity: 0.32 },
      html: `
        <div class="pt-l">
          <div class="t-label">Experto en IA Agéntica para Datos · Sesión 03 · Módulo 2</div>
          <h1 class="pt-title">El prompt es código</h1>
          <p class="pt-sub">Chat e ingeniería de prompts para datos: versión, contexto, ejemplos y ambigüedad, cada uno con su número.</p>
        </div>
        <div class="pt-qrs">
          <div class="pt-qr"><div class="tile"><img src="../assets/qr-repo.svg" alt="QR del repositorio"></div><div class="url">github.com/h1sort/ai4data</div></div>
          <div class="pt-qr"><div class="tile"><img src="../assets/qr-slides.svg" alt="QR de las diapositivas"></div><div class="url">h1sort.com/ai4data/03</div></div>
        </div>`,
      notes: `
        <p>Bienvenidos a la sesión tres. Hoy dejamos de cargar modelos en la laptop: ya sentimos lo que cuesta. Hoy el modelo es una API y lo que vamos a trabajar es lo que le mandamos: el prompt.</p>
        <p>Y la idea del día cabe en el título: el prompt es código. Vive en un archivo, tiene versión, y cada versión tiene su marcador.</p>
        <p class="dir">[git pull dentro de AI4DATA/ai4data. Los QR: repo y estas láminas.]</p>`,
    },
    {
      id: 'recuerda',
      title: 'Sin ver las láminas',
      time: 180,
      particles: { shape: 'cache', opacity: 0.12 },
      html: `
        <div class="t-label">Al chat · sin abrir las láminas</div>
        <h2 class="t-title">Tres preguntas antes de repasar</h2>
        <ol class="rc">
          <li>El nanoGPT de la sesión 01, ¿qué aprendió: a sumar, o cómo se ve una suma?</li>
          <li data-step="1">¿Por qué un prompt que empieza igual se responde más rápido?</li>
          <li data-step="2">De las tres formas de responder, ¿cuál ganó, y por qué perdió la que calcula?</li>
        </ol>`,
      notes: `
        <p>Hoy cerramos el Módulo 1 y abrimos el 2. Antes de repasar, ustedes. Sin abrir las láminas, al chat: el nanoGPT de la primera sesión, ¿qué aprendió, a sumar o cómo se ve una suma?</p>
        <p class="dir">[Esperar respuestas. No corregir todavía. Clic.]</p>
        <p>¿Por qué un prompt que empieza igual se responde más rápido?</p>
        <p class="dir">[Esperar. Clic.]</p>
        <p>Y de las tres formas de responder, ¿cuál ganó y por qué perdió la que calcula?</p>
        <p class="dir">[Leer tres o cuatro respuestas. Lo que no recuerden es lo que la siguiente lámina tiene que dejar claro. Intentar recordar fija más que volver a leer.]</p>`,
    },
    {
      id: 'modulo1',
      title: 'Módulo 1 en una lámina',
      time: 240,
      particles: { shape: 'cache', opacity: 0.14 },
      html: `
        <div class="t-label">Módulo 1 · Fundamentos de LLMs para análisis de datos · cerrado</div>
        <h2 class="t-title">Lo que medimos en el Módulo 1</h2>
        <div class="m1">
          <div>
            <div class="t-label accent">Sesión 01 · el LLM como instrumento de medición</div>
            <ul>
              <li><b>92.8% · 92.0% · 0%</b>sumas vistas, no vistas y de tres cifras. Siempre contestó con un número.</li>
              <li><b>97.7%</b>de las filas inventadas pasan todas las reglas. Tienen la forma correcta y no son verdad.</li>
              <li><b>N corridas</b>de la misma pregunta: la varianza se mide, y la salida estructurada es un contrato.</li>
            </ul>
            <p class="take">Aprende cómo se ven los datos, <em>no qué es verdad</em>.</p>
          </div>
          <div data-step="1">
            <div class="t-label accent">Sesión 02 · elegir modelo para datos</div>
            <ul>
              <li><b>1,090 · 93</b>tokens leídos contra escritos en el mismo tiempo; con caché, 0.62 s.</li>
              <li><b>3 → 10 / 10</b>filas válidas con la máscara del schema.</li>
              <li><b>10% · 70% · 80%</b>el modelo calcula, escribe SQL, pide SQL con una herramienta.</li>
            </ul>
            <p class="take">El modelo no calcula: <em>escribe código que calcula</em>.</p>
          </div>
        </div>
        <p class="bottom" data-step="2">El modelo es un instrumento. Antes de confiar en él, se mide.</p>`,
      notes: `
        <p>Ahora sí, el Módulo 1 en una lámina. Sesión uno: el nanoGPT sumó bien el 92 por ciento de lo que se parecía a lo que vio, y cero en tres cifras, siempre con un número, nunca "no sé". Y sus filas inventadas: el 97.7 por ciento pasan todas las reglas. En clase vimos 74; era un error de mi evaluador, que cortaba las filas a la mitad. Corregido en el repo.</p>
        <p>Lo que nos llevamos: aprende cómo se ven los datos, no qué es verdad.</p>
        <p class="dir">[Clic.]</p>
        <p>Sesión dos: leer es barato y escribir es caro, y el caché lo hace casi gratis. La máscara del schema lleva las filas válidas de 3 a 10. Y las tres formas de responder: el modelo calculando, 10 por ciento; escribiendo SQL, 70; pidiendo SQL con una herramienta, 80. El modelo no calcula: escribe código que calcula.</p>
        <p class="dir">[Clic.]</p>
        <p>Y todo el módulo en una línea: el modelo es un instrumento. Antes de confiar en él, se mide. Esa idea no se va: la vamos a usar en cada sesión.</p>`,
    },
    {
      id: 'conceptos',
      title: 'Conceptos que nos llevamos',
      time: 240,
      particles: { shape: 'helix', opacity: 0.08 },
      html: `
        <div class="t-label">Módulo 1 · los nombres que vamos a seguir usando</div>
        <h2 class="t-title">Conceptos que nos llevamos</h2>
        <div class="cp">
          <div class="c"><span class="k">Siguiente token</span><span class="d">El modelo solo predice el siguiente token. Todo lo demás se construye encima.<span class="v">vuelve: S01 · siempre</span></span></div>
          <div class="c"><span class="k">Temperatura</span><span class="d">Divide los logits: más alta, más variedad. Ni en cero es repetible.<span class="v">vuelve: hoy · S10</span></span></div>
          <div class="c"><span class="k">Consenso</span><span class="d">Qué tanto coinciden las corridas de una pregunta. Consistente no es correcto.<span class="v">vuelve: hoy, en el marcador · S10</span></span></div>
          <div class="c"><span class="k">Prefill y decode</span><span class="d">Leer el prompt es rápido, en paralelo. Escribir es lento, token por token.<span class="v">vuelve: hoy · S07</span></span></div>
          <div class="c"><span class="k">KV cache</span><span class="d">Lo leído se guarda. Un prompt que empieza igual se reusa: el caché es por prefijo.<span class="v">vuelve: hoy: la pregunta va al final · S07</span></span></div>
          <div class="c"><span class="k">Decodificación restringida</span><span class="d">Una máscara apaga los tokens que rompen el schema. Garantiza la forma, no la verdad.<span class="v">vuelve: hoy: action sql | ask</span></span></div>
          <div class="c"><span class="k">Tool calling</span><span class="d">El modelo pide, tu código ejecuta. Para el modelo, todo es una cadena.<span class="v">vuelve: S06 · tu servidor MCP</span></span></div>
          <div class="c"><span class="k">Ventana de contexto</span><span class="d">Lo que cabe en una llamada: prompt y respuesta juntos.<span class="v">vuelve: hoy: el diccionario · S04 RAG</span></span></div>
          <div class="c"><span class="k">Set dorado y marcador</span><span class="d">Tus preguntas, con respuesta calculada con código. El benchmark no es tu pregunta.<span class="v">vuelve: hoy · S09</span></span></div>
          <div class="c"><span class="k">Tres formas de responder</span><span class="d">El modelo calcula (10%), escribe SQL (70%) o pide SQL con una herramienta (80%).<span class="v">vuelve: hoy: escribe SQL · S06</span></span></div>
        </div>`,
      notes: `
        <p>Y los nombres. Son los que más se olvidan y los vamos a usar todo el curso; abajo de cada uno dice dónde regresa.</p>
        <p>Siguiente token: el modelo solo predice el siguiente token, todo lo demás se construye encima. Temperatura: divide los logits antes del softmax; ni en cero es repetible en un servidor real, y hoy lo van a ver con dos tandas que dan respuestas distintas. Consenso: qué tanto coinciden las corridas; consistente no es correcto.</p>
        <p>Prefill y decode: leer el prompt es rápido porque va en paralelo, escribir es lento porque va token por token. Hoy el prompt crece a dos mil quinientos tokens y la respuesta sigue siendo corta, y por eso casi no cuesta. KV cache: lo leído se guarda y se reusa por prefijo; por eso la pregunta va al final.</p>
        <p>Decodificación restringida: la máscara que apaga los tokens que romperían el schema. Garantiza la forma, no la verdad; hoy la usamos para que preguntar sea una respuesta válida. Tool calling: el modelo pide, tu código ejecuta; regresa en la sesión seis con su servidor MCP.</p>
        <p>Ventana de contexto: lo que cabe en una llamada; cuando el diccionario ya no quepa, la sesión cuatro. Set dorado y marcador: sus preguntas con respuesta conocida, porque el benchmark público no es su pregunta. Y las tres formas de responder: hoy nos quedamos en la de en medio, escribir SQL.</p>
        <p class="dir">[No leer las diez. Leer el nombre y preguntar al chat cuál no recuerdan; explicar esa.]</p>`,
    },
    {
      id: 'agente',
      title: 'El hilo del curso',
      time: 180,
      particles: { shape: 'knot', opacity: 0.12 },
      html: `
        <div class="t-label">El hilo del curso · sesión 01 y sesión 02</div>
        <h2 class="t-title">Qué es un agente</h2>
        <div class="ag">
          <div>${agentSVG(null)}</div>
          <div>
            <p class="def">Un modelo de lenguaje, en un ciclo, con acceso a herramientas, para cumplir un objetivo.</p>
            <p class="def-cite">Lo dijimos en la sesión 01. Lo construimos en la 02: el 80%.</p>
            <div class="w" data-step="1"><span class="k">Contexto</span><span class="d">Lo que el modelo sabe cuando contesta. <b style="color:var(--fg);font-weight:500">Hoy</b> y en la sesión 04.</span></div>
            <div class="w" data-step="2"><span class="k">Herramientas</span><span class="d">Lo que puede hacer en el mundo. Tu servidor MCP, sesión 06.</span></div>
            <div class="w" data-step="3"><span class="k">Evaluaciones</span><span class="d">Cómo sabes que funcionó. Ya empezamos con el marcador; en forma, sesiones 09 y 10.</span></div>
          </div>
        </div>`,
      notes: `
        <p>Y el hilo de todo el curso. En la sesión uno lo dije: un agente es un modelo de lenguaje, en un ciclo, con acceso a herramientas, para cumplir un objetivo. El modelo es el corazón, no todo el sistema. Y en la sesión dos lo construimos: el modelo pidiendo SQL, viendo el error y corrigiendo. Ese fue el 80.</p>
        <p>Y dije tres palabras que íbamos a seguir todo el curso.</p>
        <p class="dir">[Clic.]</p>
        <p>Contexto: lo que el modelo sabe cuando contesta. De eso es hoy.</p>
        <p class="dir">[Clic.]</p>
        <p>Herramientas: lo que puede hacer en el mundo. En la sesión seis construyen su propio servidor MCP.</p>
        <p class="dir">[Clic.]</p>
        <p>Evaluaciones: cómo sabes que funcionó. El marcador es el principio; en el Módulo 5 se vuelve una suite. Este diagrama va a reaparecer en la esquina cuando una lámina toque una de las tres.</p>`,
    },
    {
      id: 'mapa',
      title: 'El mapa del curso',
      time: 180,
      particles: { shape: 'pages', opacity: 0.1 },
      html: `
        <div class="t-label">Seis módulos · doce sesiones</div>
        <h2 class="t-title">Hoy abrimos el Módulo 2</h2>
        <div class="mp">
          <div class="md done"><span class="n">MÓDULO 1 ✓</span><h3>Fundamentos de LLMs</h3><p class="part">El modelo</p><p>Qué sabe, cuánto cuesta, cómo se mide.</p><span class="ses">Sesiones 01–02</span></div>
          <div class="md now"><span class="n">MÓDULO 2 · HOY</span><h3>Chat y RAG</h3><p class="part">Contexto</p><p>El prompt como código, el diccionario, la ambigüedad. Luego, recuperar definiciones.</p><span class="ses">Sesiones 03–04</span></div>
          <div class="md"><span class="n">MÓDULO 3</span><h3>Copilotos y CLIs</h3><p class="part">Herramientas</p><p>Configurar un agente y darle tu propio servidor MCP.</p><span class="ses">Sesiones 05–06</span></div>
          <div class="md"><span class="n">MÓDULO 4</span><h3>APIs y warehouse</h3><p class="part">El ciclo en producción</p><p>Pipelines con presupuesto y los productos del vendor contra lo tuyo.</p><span class="ses">Sesiones 07–08</span></div>
          <div class="md"><span class="n">MÓDULO 5</span><h3>Evaluaciones</h3><p class="part">Evaluaciones</p><p>Taxonomía de errores, juez calibrado, evals en CI.</p><span class="ses">Sesiones 09–10</span></div>
          <div class="md"><span class="n">MÓDULO 6</span><h3>Equipos y proyecto final</h3><p class="part">Todo junto</p><p>Tu sistema, calificado con preguntas que nadie ha visto.</p><span class="ses">Sesiones 11–12</span></div>
        </div>
        <p class="bottom" data-step="1">Cada módulo construye una parte del agente. <em>Hoy, el contexto.</em></p>`,
      notes: `
        <p>El mapa completo. Módulo uno, cerrado: el modelo. Hoy abrimos el dos, chat y RAG, que es todo contexto: hoy el prompt, la próxima sesión recuperar definiciones.</p>
        <p>El tres son las herramientas: configurar un agente y darle su propio servidor MCP. El cuatro, el ciclo en producción: pipelines con presupuesto y los productos del warehouse. El cinco, evaluaciones. Y el seis, todo junto, calificado con preguntas que nadie ha visto.</p>
        <p class="dir">[Clic.]</p>
        <p>Cada módulo construye una parte del agente. Hoy, el contexto.</p>`,
    },
    {
      id: 'pendientes',
      title: 'Pendientes de la sesión 02',
      time: 180,
      particles: { shape: 'rain', opacity: 0.12 },
      html: `
        <div class="t-label">No nos dio tiempo</div>
        <h2 class="t-title">Pendientes de la sesión 02</h2>
        <div class="pd">
          <div><div class="t-label accent">Tu memo</div><h3>Modelo, estrategia y lugar</h3>
            <p>¿Quién lo tiene? Pega en el chat una línea: qué escogiste y por qué.</p>
            <p>Si no, sigue en <span class="mono">sesiones/02/memo-plantilla.md</span>.</p></div>
          <div data-step="1"><div class="t-label accent">Tarea · el warehouse</div><h3>El modelo dentro de Databricks</h3>
            <p><span class="mono">sesiones/02/lab-warehouse/databricks_ai_query.sql</span> en tu SQL Editor: la verdad con SQL, el modelo calculando, cinco corridas y el modelo escribiendo SQL.</p>
            <p>Regresamos a esto en la sesión 08.</p></div>
        </div>`,
      notes: `
        <p>Dos pendientes del sábado. El memo: quien ya lo tenga, que pegue en el chat una línea, qué modelo, qué estrategia y por qué. Leo dos o tres en voz alta.</p>
        <p class="dir">[Leer dos memos del chat. Máximo tres minutos.]</p>
        <p class="dir">[Clic.]</p>
        <p>Y el lab del warehouse se queda de tarea: el script está listo, corre en el SQL Editor de Databricks en cinco minutos. Lo retomamos en forma en la sesión ocho, cuando veamos productos del warehouse.</p>`,
    },
    {
      id: 'hoy',
      title: 'Hoy',
      time: 60,
      particles: { shape: 'pages', opacity: 0.2 },
      html: `
        <div class="t-label">Sesión 03 · Módulo 2 · contexto</div>
        <h2 class="t-title">Hoy: cuatro versiones de un prompt</h2>
        <ul class="hy">
          <li><span class="n">v0</span><span>El prompt como archivo · la línea base</span><span class="m">lab 10 min</span></li>
          <li><span class="n">v1</span><span>Contexto: el diccionario de datos</span><span class="m">lab 10 min</span></li>
          <li><span class="n">v2</span><span>Ejemplos resueltos (few-shot)</span><span class="m">demo</span></li>
          <li><span class="n">v3</span><span>Ambigüedad: tu regla, luego la mía</span><span class="m">lab 8 + 8 min</span></li>
          <li><span class="n">?</span><span>Seis preguntas que el prompt nunca vio</span><span class="m">en vivo</span></li>
          <li><span class="n">→</span><span>Tu prompt, con su marcador</span><span class="m">entregable</span></li>
        </ul>`,
      notes: `
        <p>El plan es una escalera de cuatro versiones del mismo prompt. Cada versión agrega una sola cosa y se mide, y antes de cada número les voy a pedir que predigan. En la tercera, ustedes escriben la regla antes de ver la mía. Y al final probamos con preguntas que el prompt nunca vio.</p>`,
    },
  ]);
})();
