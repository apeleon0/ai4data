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

    #s-repaso .rp { display: grid; grid-template-columns: repeat(3, 1fr); gap: 40px 56px; margin-top: 10px; }
    #s-repaso .rp > div { border-top: 3px solid var(--fg); padding-top: 18px; }
    #s-repaso .rp .big { font-size: 84px; margin: 12px 0 10px; }
    #s-repaso .rp p { font-size: 28px; color: var(--dim); line-height: 1.3; margin: 0; }

    #s-erratas .er { display: grid; grid-template-columns: 1fr 1fr; gap: 36px 64px; }
    #s-erratas .er > div { border-left: 3px solid var(--accent); padding: 4px 0 4px 30px; }
    #s-erratas .er .was { font-size: 28px; color: var(--faint); text-decoration: line-through; text-decoration-color: var(--bad); margin: 8px 0 10px; }
    #s-erratas .er .is { font-size: 34px; line-height: 1.3; margin: 0; }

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
          <div class="t-label">Experto en IA Agéntica para Datos · Sesión 03</div>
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
        <div class="t-label">Al chat · sin abrir las láminas del sábado</div>
        <h2 class="t-title">Tres preguntas antes de repasar</h2>
        <ol class="rc">
          <li>¿Qué es más caro para un modelo: leer mil tokens o escribir cien?</li>
          <li data-step="1">¿Por qué un prompt que empieza igual se responde más rápido?</li>
          <li data-step="2">De las tres formas de responder, ¿cuál ganó, y por qué perdió la que calcula?</li>
        </ol>`,
      notes: `
        <p>Antes de repasar, ustedes. Sin abrir las láminas del sábado, al chat: ¿qué es más caro, leer mil tokens o escribir cien?</p>
        <p class="dir">[Esperar respuestas. No corregir todavía. Clic.]</p>
        <p>¿Por qué un prompt que empieza igual se responde más rápido?</p>
        <p class="dir">[Esperar. Clic.]</p>
        <p>Y de las tres formas de responder, ¿cuál ganó y por qué perdió la que calcula?</p>
        <p class="dir">[Leer tres o cuatro respuestas. Lo que no recuerden es lo que la siguiente lámina tiene que dejar claro. Intentar recordar fija más que volver a leer.]</p>`,
    },
    {
      id: 'repaso',
      title: 'Lo que medimos el sábado',
      time: 180,
      particles: { shape: 'cache', opacity: 0.16 },
      html: `
        <div class="t-label">Sesión 02 · lo que nos llevamos</div>
        <h2 class="t-title">Lo que medimos el sábado</h2>
        <div class="rp">
          <div><div class="t-label">Leer vs escribir</div><div class="big">1,090 · 93</div><p>Tokens leídos en 27 s contra tokens escritos en 29 s, en bonsai local.</p></div>
          <div data-step="1"><div class="t-label">Con caché caliente</div><div class="big accent">0.62 s</div><p>Mismo prompt: la lectura bajó de 27 s a menos de un segundo.</p></div>
          <div data-step="2"><div class="t-label">Máscara del schema</div><div class="big">3 → 10 / 10</div><p>Filas que pasan todas las reglas: libre contra restringida. "Taller Mecánico Rápido" no pasó.</p></div>
          <div data-step="3"><div class="t-label">El modelo calcula</div><div class="big bad">10%</div><p>Exactitud leyendo 50 filas del prompt. Consenso 55%.</p></div>
          <div data-step="4"><div class="t-label">El modelo escribe SQL</div><div class="big">70%</div><p>Consenso 100%, 328 tokens por respuesta.</p></div>
          <div data-step="5"><div class="t-label">El modelo pide SQL</div><div class="big good">80%</div><p>Ve el error y corrige. Un modelo, herramientas y un ciclo: un agente.</p></div>
        </div>`,
      notes: `
        <p>Ahora sí, las respuestas. Leer es barato: mil noventa tokens en veintisiete segundos; escribir es caro: noventa y tres tokens en casi el mismo tiempo.</p>
        <p class="dir">[Clic.]</p>
        <p>Con el caché caliente, la misma lectura bajó a 0.62 segundos. Guárdenlo, hoy lo usamos: un prompt que empieza igual se lee casi gratis.</p>
        <p class="dir">[Clic.]</p>
        <p>La máscara del schema: de 3 de 10 filas válidas a 10 de 10. El modelo quería escribir Taller Mecánico Rápido y la máscara solo le dejó Ruiz.</p>
        <p class="dir">[Clic.]</p>
        <p>Y las tres formas de responder: el modelo calculando sobre filas, 10 por ciento.</p>
        <p class="dir">[Clic.]</p>
        <p>Escribiendo SQL, 70.</p>
        <p class="dir">[Clic.]</p>
        <p>Pidiendo SQL con una herramienta, 80. Hoy nos quedamos en la de en medio, la de escribir SQL, y la mejoramos sin cambiar de modelo: cambiando el prompt.</p>`,
    },
    {
      id: 'erratas',
      title: 'Fe de erratas',
      time: 240,
      particles: { shape: 'scatter', opacity: 0.12 },
      html: `
        <div class="t-label">Cuatro cosas que dije mal</div>
        <h2 class="t-title">Fe de erratas</h2>
        <div class="er">
          <div><div class="t-label">Sesión 01 · pérdida</div><p class="was">más cercana a 1 es mejor</p><p class="is">Más baja es mejor. Con caracteres, el piso ronda 1, pero se busca bajar.</p></div>
          <div data-step="1"><div class="t-label">Sesión 01 · costo</div><p class="was">100 mil filas ≈ 1,000 dólares</p><p class="is">100k × 37 = 3.7 M tokens × $8 por millón ≈ <span class="accent">$30</span>. Gracias, Leo.</p></div>
          <div data-step="2"><div class="t-label">Sesión 02 · cuantización</div><p class="was">8 bits = media precisión</p><p class="is"><span class="mono">fp16</span> es <em>half precision</em>. 8 y 4 bits son cuantizados: enteros con una escala.</p></div>
          <div data-step="3"><div class="t-label">Sesión 02 · caché</div><p class="was">el primer carácter se multiplica por todo</p><p class="is">El caché es por <span class="accent">prefijo</span>: lo guardado de cada token depende de todos los anteriores. Cambias el primero y cambia todo lo que sigue.</p></div>
        </div>`,
      notes: `
        <p>Antes de seguir, cuatro cosas que dije mal, porque el evaluador también se evalúa, y el profesor también.</p>
        <p>Uno: en la sesión uno dije que la pérdida más cercana a uno era mejor. Es más baja, mejor.</p>
        <p class="dir">[Clic.]</p>
        <p>Dos: el costo de cien mil filas. Lo hice en servilleta y salió mil dólares. Son 3.7 millones de tokens, a ocho dólares el millón: unos treinta dólares. Leo me corrigió en el chat; gracias, Leo.</p>
        <p class="dir">[Clic.]</p>
        <p>Tres: dije que ocho bits era media precisión. Media precisión es fp16, dieciséis bits. Ocho y cuatro bits ya son cuantizados.</p>
        <p class="dir">[Clic.]</p>
        <p>Cuatro, y es la que más importa hoy: el caché. No es que el primer carácter se multiplique por todo. Lo que se guarda de cada token depende de todos los tokens anteriores. Por eso el caché sirve por prefijo: si cambias el primer carácter, cambia todo lo que viene después. Y si cambias solo el final, todo lo de arriba se reusa. Hoy vamos a diseñar el prompt con eso en mente.</p>`,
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
        <div class="t-label">Sesión 03</div>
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
