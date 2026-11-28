// Act 1 · Apertura: portada, lo que medimos el sábado (números de la sala), dos correcciones, agenda.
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

    #s-repaso .rp { display: grid; grid-template-columns: repeat(3, 1fr); gap: 40px 56px; margin-top: 10px; }
    #s-repaso .rp > div { border-top: 3px solid var(--fg); padding-top: 18px; }
    #s-repaso .rp .big { font-size: 84px; margin: 12px 0 10px; }
    #s-repaso .rp p { font-size: 28px; color: var(--dim); line-height: 1.3; margin: 0; }

    #s-correcciones .co { display: grid; grid-template-columns: repeat(3, 1fr); gap: 52px; margin-top: 10px; }
    #s-correcciones .co > div { border-top: 3px solid var(--accent); padding-top: 22px; }
    #s-correcciones .co h3 { font-size: 38px; font-weight: 500; margin: 12px 0 18px; letter-spacing: -0.01em; }
    #s-correcciones .co p { font-size: 28px; color: var(--dim); line-height: 1.38; margin: 0 0 16px; }
    #s-correcciones .co .eq { font-family: var(--mono); font-size: 26px; color: var(--fg); line-height: 1.5; }

    #s-hoy .hy { list-style: none; padding: 0; margin: 0; max-width: 1560px; }
    #s-hoy .hy li { display: grid; grid-template-columns: 90px 1fr 200px; padding: 20px 0; border-top: 2px solid var(--hair); font-size: 40px; align-items: baseline; }
    #s-hoy .hy li:last-child { border-bottom: 2px solid var(--hair); }
    #s-hoy .hy .n { font-family: var(--mono); font-size: 26px; color: var(--accent); }
    #s-hoy .hy .m { font-family: var(--mono); font-size: 24px; color: var(--dim); text-align: right; }

    #s-pregunta .q { font-size: 96px; font-weight: 500; letter-spacing: -0.03em; line-height: 1.08; max-width: 1500px; margin: 0; }
    #s-pregunta .a { font-size: 48px; color: var(--dim); max-width: 1400px; line-height: 1.3; margin-top: 56px; }
  `);

  Deck.act(1, 'Apertura', [
    {
      id: 'portada',
      title: 'Elegir modelo para datos',
      time: 60,
      particles: { shape: 'scatter', opacity: 0.2 },
      html: `
        <div class="pt-l">
          <div class="t-label">Experto en IA Agéntica para Datos · Sesión 02</div>
          <h1 class="pt-title">Elegir modelo para datos</h1>
          <p class="pt-sub">Costo, contexto y exactitud, con números propios.</p>
        </div>
        <div class="pt-qrs">
          <div class="pt-qr"><div class="tile"><img src="../assets/qr-repo.svg" alt="QR del repositorio"></div><div class="url">github.com/h1sort/ai4data</div></div>
          <div class="pt-qr"><div class="tile"><img src="../assets/qr-slides.svg" alt="QR de las diapositivas"></div><div class="url">h1sort.com/ai4data/02</div></div>
        </div>`,
      notes: `
        <p>Bienvenidos a la sesión dos. La semana pasada medimos un instrumento; hoy elegimos uno. Y no con un leaderboard: con nuestros propios números.</p>
        <p class="dir">[Recordar: git pull dentro de AI4DATA/ai4data. Los QR: repo y estas láminas.]</p>`,
    },
    {
      id: 'repaso',
      title: 'Lo que medimos el sábado',
      time: 240,
      particles: { shape: 'grid', opacity: 0.14 },
      html: `
        <div class="t-label">Sesión 01 · números de la sala</div>
        <h2 class="t-title">Lo que medimos el sábado</h2>
        <div class="rp">
          <div><div class="t-label">Sumas que vio</div><div class="big">84–96%</div><p>Mismo código, mismos datos: cada quien un número distinto.</p></div>
          <div data-step="1"><div class="t-label">Sumas de 3 cifras</div><div class="big accent">0%</div><p>A todos. Siempre contestó con un número, y nunca bien.</p></div>
          <div data-step="2"><div class="t-label">Transacciones válidas</div><div class="big">74–77%<span class="accent">*</span></div><p><span class="accent">*</span>Lo medimos mal. En un momento, la corrección.</p></div>
          <div data-step="3"><div class="t-label">Tokens por fila</div><div class="big">37</div><p>Nuestro caso. Diamonds: 31.8 por fila, 6,290 filas en 200 mil tokens.</p></div>
          <div data-step="4"><div class="t-label">Haiku 5.5 · 20 veces</div><div class="big">18 / 20</div><p>Iguales. Las otras dos, distintas: una dio 1,539.31.</p></div>
          <div data-step="5"><div class="t-label">Marcador v0</div><div class="big faint">pendiente</div><p>Hoy lo sacamos, para cada modelo y cada forma de responder.</p></div>
        </div>`,
      notes: `
        <p>Repaso con sus números, no con los míos. Sumas que el modelo sí vio: entre 84 y 96 por ciento, con el mismo código y los mismos datos.</p>
        <p class="dir">[Clic.]</p>
        <p>Sumas de tres cifras: cero por ciento a todos. Y siempre respondió con un número: forma perfecta, cero verdad.</p>
        <p class="dir">[Clic.]</p>
        <p>Transacciones: entre 74 y 77 por ciento pasaron todas las reglas. Con asterisco: ese número estaba mal medido, y en la siguiente lámina les cuento por qué.</p>
        <p class="dir">[Clic.]</p>
        <p>Treinta y siete tokens por fila en nuestro caso. Con Diamonds, 31.8: caben unas 6,290 filas en 200 mil tokens.</p>
        <p class="dir">[Clic.]</p>
        <p>Y Haiku 5.5, la misma pregunta veinte veces: dieciocho iguales y dos distintas. El modelo grande también varía.</p>
        <p class="dir">[Clic.]</p>
        <p>Lo que no alcanzamos: el marcador v0. Hoy lo sacamos, y no uno, varios.</p>`,
    },
    {
      id: 'correcciones',
      title: 'Tres correcciones',
      time: 240,
      particles: { shape: 'two', opacity: 0.14 },
      html: `
        <div class="t-label">Fe de erratas · sesión 01</div>
        <h2 class="t-title">Tres correcciones</h2>
        <div class="co">
          <div>
            <div class="t-label accent">La pérdida</div>
            <h3>Más baja es mejor. Y no llega a cero.</h3>
            <p>En <span class="mono">23+45=68</span>, los dígitos de a y b son aleatorios: nadie puede predecirlos. Solo la suma se puede aprender.</p>
            <p>Piso ≈ 1.0 por carácter. Nuestro modelo terminó en <span class="mono fg">1.07</span>: casi en el piso.</p>
          </div>
          <div data-step="1">
            <div class="t-label accent">El costo · gracias, Leo</div>
            <h3>Pasarle 100 mil filas al modelo</h3>
            <p class="eq">100,000 filas × 37 tokens<br>= 3.7 M tokens<br>× $8 por millón de entrada<br>≈ <span class="accent">$30</span> cada vez que se la pasas</p>
            <p>Solo la entrada, solo una pregunta. Y no la ve completa: no cabe.</p>
          </div>
          <div data-step="2">
            <div class="t-label accent">La evaluación · error mío</div>
            <h3>74% era 97.7%</h3>
            <p>El script de evaluación cortaba el contexto cada 200 caracteres: la fila que cruzaba el corte salía cosida de dos mitades.</p>
            <p>Corregido: el modelo acierta forma y catálogo; lo que falla es la aritmética, <span class="mono fg">total ≠ cantidad × precio</span>.</p>
          </div>
        </div>`,
      notes: `
        <p>Dos correcciones de la semana pasada. Primera: dije que una pérdida cercana a uno era mejor. Lo correcto es que más baja es mejor. ¿Por qué no llega a cero? Porque la mitad de cada línea es ruido a propósito: los números a sumar los escoge un generador aleatorio, y nadie los puede predecir. Cada dígito aleatorio cuesta 2.3; repartido en la línea, el piso es de más o menos uno por carácter. Nuestro modelo terminó en 1.07: aprendió casi todo lo que se podía aprender.</p>
        <p class="dir">[Clic.]</p>
        <p>Segunda, el costo; gracias a Leo, que me corrigió en el chat. Cien mil filas por treinta y siete tokens son 3.7 millones de tokens. A ocho dólares el millón de entrada, unos treinta dólares, cada vez que le pasas la tabla, para una sola pregunta. Y ni siquiera le cabe.</p>
        <p class="dir">[Clic.]</p>
        <p>Tercera, y esta es mía. El 74 por ciento de transacciones válidas estaba mal medido. Mi script generaba en pedazos de 200 caracteres y en cada pedazo el modelo arrancaba casi sin contexto, así que la fila que cruzaba el corte salía cosida de dos mitades. Una de cada cuatro. Corregido, el modelo pasa todas las reglas el 97.7 por ciento de las veces, y lo que falla es justo la aritmética: total contra cantidad por precio. Igual que en las sumas.</p>
        <p>Y es la mejor lección del curso hasta ahora: el evaluador también se evalúa. Si su script de evaluación tiene un error, su número está mal aunque el modelo esté bien. Ya está corregido en el repo; un git pull y córranlo de nuevo.</p>`,
    },
    {
      id: 'pregunta',
      title: '¿Qué modelo uso?',
      time: 90,
      class: 'middle',
      particles: { shape: 'ring', opacity: 0.16 },
      html: `
        <p class="q">¿Qué modelo uso para mis datos?</p>
        <p class="a" data-step="1">"Depende" no es respuesta. La respuesta es una tabla: <span class="fg">exactitud, consenso, costo y latencia</span> sobre <em>tu</em> set dorado.</p>`,
      notes: `
        <p>La pregunta de hoy: ¿qué modelo uso para mis datos?</p>
        <p class="dir">[Clic.]</p>
        <p>Depende no es respuesta. La respuesta es una tabla con nuestros cuatro números sobre nuestro set dorado. Al final del día cada quien va a tener esa tabla y un memo que la defiende.</p>`,
    },
    {
      id: 'hoy',
      title: 'Hoy',
      time: 60,
      particles: { shape: 'timeline', opacity: 0.14 },
      html: `
        <div class="t-label">Sesión 02</div>
        <h2 class="t-title">Hoy</h2>
        <ul class="hy">
          <li><span class="n">01</span><span>Inferencia por dentro: cómo nace un token</span><span class="m">lab 12 min</span></li>
          <li><span class="n">02</span><span>Decodificación restringida: forma, no verdad</span><span class="m">lab 12 min</span></li>
          <li><span class="n">03</span><span>Elegir modelo: familias, precios, benchmarks</span><span class="m">teoría</span></li>
          <li><span class="n">04</span><span>Tool calling por dentro · tres formas de responder</span><span class="m">lab 35 min</span></li>
          <li><span class="n">05</span><span>Dónde corre el modelo · el warehouse</span><span class="m">lab 20 min</span></li>
          <li><span class="n">06</span><span>Tu memo de selección de modelo</span><span class="m">entregable</span></li>
        </ul>`,
      notes: `
        <p>El plan, alternando teoría y lab. Primero abrimos la inferencia con su propio modelo: cómo nace un token y cómo funciona una salida restringida. Luego cómo elegir modelo. Después, cómo funciona el tool calling por dentro y medimos tres formas de responder. Al final, el modelo dentro del warehouse, y el memo.</p>`,
    },
  ]);
})();
