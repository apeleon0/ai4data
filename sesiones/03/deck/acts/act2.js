// Act 2 · El prompt es código: la pregunta, anatomía (con tokens reales), el archivo, el caso crece, lab v0.
(() => {
  Deck.css(`
    #s-pregunta3 .q { font-size: 92px; font-weight: 500; letter-spacing: -0.03em; line-height: 1.08; max-width: 1500px; margin: 0; }
    #s-pregunta3 .a { font-size: 46px; color: var(--dim); max-width: 1450px; line-height: 1.3; margin-top: 56px; }

    #s-anatomia .an { display: grid; grid-template-columns: 760px 1fr; gap: 80px; align-items: start; }
    #s-anatomia .stack { display: flex; flex-direction: column; gap: 6px; position: relative; }
    #s-anatomia .blk { border: 2px solid var(--faint); border-radius: 10px; padding: 0 22px; display: flex; justify-content: space-between; align-items: center; font-size: 28px; }
    #s-anatomia .blk .tk { font-family: var(--mono); font-size: 22px; color: var(--dim); }
    #s-anatomia .blk.q { border-color: var(--accent); color: var(--accent); }
    #s-anatomia .brace { position: absolute; right: -54px; top: 0; width: 26px; border: 2px solid var(--accent); border-left: 0; border-radius: 0 14px 14px 0; }
    #s-anatomia .side p { font-size: 32px; line-height: 1.38; margin: 0 0 26px; }
    #s-anatomia .side .t-label { margin-bottom: 14px; }

    #s-archivo .ar { display: grid; grid-template-columns: 1fr 1fr; gap: 60px; align-items: start; }
    #s-archivo pre.code { font-size: 22px; }
    #s-archivo ul.bullets li { font-size: 32px; }

    #s-caso .cs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 48px; }
    #s-caso .cs > div { border-top: 3px solid var(--fg); padding-top: 20px; }
    #s-caso .cs h3 { font-size: 40px; font-weight: 500; margin: 12px 0 16px; font-family: var(--mono); letter-spacing: -0.01em; }
    #s-caso .cs p { font-size: 29px; color: var(--dim); line-height: 1.38; margin: 0 0 14px; }
    #s-caso .cs .big { font-size: 72px; margin: 6px 0; color: var(--fg); }

    #s-lab-v0 .lb { display: grid; grid-template-columns: minmax(0, 1fr) 640px; gap: 56px; }
    #s-lab-v0 pre.code { font-size: 22px; }
    #s-lab-v0 ul { margin: 0; padding-left: 36px; }
    #s-lab-v0 li { font-size: 29px; line-height: 1.35; margin-bottom: 16px; }
  `);

  // Tokens de entrada medidos por respuesta (Haiku 5.5): v0 693 · v1 1,688 · v2 2,129 · v3 2,537.
  const parts = [
    ['Instrucción + esquema + 3 filas', 'v0', 693],
    ['Diccionario de datos', 'v1', 995],
    ['Ejemplos resueltos', 'v2', 441],
    ['Regla de ambigüedad', 'v3', 408],
  ];
  const px = 0.2;   // pixeles por token

  Deck.act(2, 'El prompt es código', [
    {
      id: 'pregunta3',
      title: 'La pregunta',
      time: 120,
      class: 'middle',
      particles: { shape: 'helix', opacity: 0.16 },
      html: `
        <p class="q">Mismo modelo, mismas preguntas. ¿Qué cambias para que conteste mejor?</p>
        <p class="a" data-step="1">Lo que le das. Y si eso vive pegado en un script, nadie sabe qué versión dio qué número. <em>El prompt es un archivo, con versión y marcador.</em></p>`,
      notes: `
        <p>Pregunta para el chat: mismo modelo, mismas preguntas. ¿Qué cambian para que conteste mejor?</p>
        <p class="dir">[Leer dos o tres respuestas.]</p>
        <p class="dir">[Clic.]</p>
        <p>Lo que le dan. El sábado el prompt del modo SQL vivía pegado dentro de score.py; si yo lo cambiaba, nadie sabría qué versión dio el 70. Desde hoy, el prompt es un archivo: tiene versión, tiene hash, se compara con git diff, y cada versión tiene su marcador. Como cualquier otro código.</p>`,
    },
    {
      id: 'anatomia',
      title: 'Anatomía de un prompt para datos',
      time: 240,
      particles: { shape: 'pages', opacity: 0.12 },
      html: `
        ${agentBadge('contexto', '→ Sesión 04 · RAG')}
        <div class="t-label">Tokens de entrada medidos por respuesta · Haiku 5.5</div>
        <h2 class="t-title">Anatomía de un prompt para datos</h2>
        <div class="an">
          <div class="stack">
            ${parts.map(([name, v, tk], k) => `<div class="blk" ${k ? `data-step="${k}"` : ''} style="height:${Math.round(tk * px)}px"><span>${name}</span><span class="tk">${v} · +${tk.toLocaleString('en-US')}</span></div>`).join('')}
            <div class="brace" data-step="4" style="height:${Math.round((693 + 995 + 441 + 408) * px + 18)}px"></div>
            <div class="blk q" data-step="5" style="height:62px"><span>La pregunta del usuario</span><span class="tk">al final</span></div>
          </div>
          <div class="side">
            <div data-step="4"><div class="t-label accent">Prefijo</div><p>Todo lo de arriba es igual en cada llamada. Por eso va arriba: es lo que el proveedor puede guardar en caché.</p></div>
            <div data-step="5"><div class="t-label accent">Al final</div><p>Lo único que cambia, la pregunta, va al final. Si la pones al inicio, rompes el caché en cada llamada.</p></div>
            <div data-step="6"><div class="t-label">Y aparte</div><p>El formato de salida no va en el texto: va como JSON Schema, y la máscara de la sesión 02 lo hace cumplir.</p></div>
          </div>
        </div>`,
      notes: `
        <p>Así se ve un prompt para datos, por capas. Las alturas son tokens de verdad, medidos con Haiku. La base: instrucción, esquema y tres filas de ejemplo, unos 690 tokens. Es el prompt del sábado.</p>
        <p class="dir">[Clic.] Hoy le agregamos el diccionario de datos: casi mil tokens.</p>
        <p class="dir">[Clic.] Luego ejemplos resueltos: 440.</p>
        <p class="dir">[Clic.] Y una regla para la ambigüedad: 410.</p>
        <p class="dir">[Clic.]</p>
        <p>Todo esto es idéntico en cada llamada. Es el prefijo. Y una precisión sobre el sábado: el caché es por prefijo porque lo que se guarda de cada token depende de todos los anteriores. Si cambias el primer carácter cambia todo lo que sigue; si cambias sólo el final, todo lo de arriba se reusa. Por eso va arriba.</p>
        <p class="dir">[Clic.]</p>
        <p>Lo único que cambia es la pregunta, y va al final. Si la ponen al principio, cada llamada rompe el caché.</p>
        <p class="dir">[Clic.]</p>
        <p>Y el formato de salida no lo pedimos por favor en el texto: va como JSON Schema, y la máscara de la decodificación restringida, la del sábado, lo hace cumplir.</p>        <p class="dir">[La esquina: contexto. Todo lo de hoy es esa parte del agente; en la sesión 04 el contexto deja de caber y lo recuperamos.]</p>
      `,
    },
    {
      id: 'archivo',
      title: 'El prompt como archivo',
      time: 240,
      particles: { shape: 'pages', opacity: 0.18 },
      html: `
        <div class="t-label">sesiones/03/lab-prompts/prompts/v0.md</div>
        <h2 class="t-title">El prompt como archivo</h2>
        <div class="ar">
<pre class="code">---
version: v0
output: sql
notes: El prompt del modo sql de la sesión 02,
       con las dos tablas.
---
Escribe UNA consulta SQL de DuckDB que responda
la pregunta y devuelva una sola celda.

Tablas y columnas:
{{schema}}

Primeras filas (CSV):
{{rows}}</pre>
          <ul class="bullets">
            <li data-step="1"><b>Encabezado:</b> versión y tipo de salida, <span class="mono">output</span>: <span class="mono">sql</span> o <span class="mono">sql_or_ask</span>.</li>
            <li data-step="2"><b>Huecos:</b> <span class="mono">{{schema}}</span>, <span class="mono">{{rows}}</span>, <span class="mono">{{dictionary}}</span>: el script los rellena con el caso.</li>
            <li data-step="3"><b>Hash:</b> cada marcador guarda los 8 primeros caracteres del sha256 del archivo. Otro hash, otro prompt.</li>
            <li data-step="4"><b>Diff:</b> <span class="mono">git diff --no-index prompts/v0.md prompts/v1.md</span></li>
          </ul>
        </div>`,
      notes: `
        <p>Así se ve v0. Un archivo de texto. Arriba, entre guiones, su versión y qué tipo de salida espera.</p>
        <p class="dir">[Clic.] Los huecos con llaves dobles los rellena el script con el caso: el esquema real, las filas reales, el diccionario.</p>
        <p class="dir">[Clic.] Cada marcador guarda el hash del archivo. Si alguien me dice "me dio 67", le pregunto con qué hash.</p>
        <p class="dir">[Clic.] Y entre versiones, un git diff. Lo que cambió entre v0 y v1 se lee en diez segundos. Eso es tratar el prompt como código.</p>`,
    },
    {
      id: 'caso',
      title: 'El caso crece',
      time: 240,
      particles: { shape: 'helix', opacity: 0.14 },
      html: `
        <div class="t-label">git pull · caso/</div>
        <h2 class="t-title">El caso crece</h2>
        <div class="cs">
          <div><div class="t-label accent">Tabla nueva</div><h3>clientes.csv</h3><div class="big">120</div>
            <p>clientes con <span class="mono">region</span>, <span class="mono">segmento</span> y <span class="mono">fecha_alta</span>. Se une por <span class="mono">cliente</span>.</p></div>
          <div data-step="1"><div class="t-label accent">Diccionario</div><h3>diccionario.md</h3><div class="big">3</div>
            <p>métricas con dos definiciones, una por área: <b>revenue</b>, <b>cliente activo</b> y <b>pago con tarjeta</b>.</p></div>
          <div data-step="2"><div class="t-label accent">Set dorado</div><h3>set_dorado_03.jsonl</h3><div class="big">8 + 4</div>
            <p>8 preguntas claras y 4 ambiguas. Cada respuesta, verificada en Python y en SQL.</p></div>
        </div>`,
      notes: `
        <p>El caso crece. Una tabla nueva, clientes: 120, con región, segmento y fecha de alta. Ya podemos hacer la pregunta que traigo desde la sesión uno: el revenue de los clientes del Norte del segmento Premium.</p>
        <p class="dir">[Clic.]</p>
        <p>Un diccionario de datos, como el que tiene cualquier empresa. Y como en cualquier empresa, cada área definió sus métricas por su cuenta: revenue, cliente activo y pago con tarjeta tienen dos definiciones cada una.</p>
        <p class="dir">[Clic.]</p>
        <p>Y un set dorado nuevo: doce preguntas, ocho claras y cuatro ambiguas. Las ambiguas guardan la respuesta de cada definición, y el generador falla si las dos dan el mismo número.</p>`,
    },
    {
      id: 'lab-v0',
      title: 'Lab · v0, la línea base',
      time: 600,
      label: 'Lab · 10 min',
      particles: { shape: 'rain', opacity: 0.12 },
      html: `
        <div class="t-label">Lab · 10 minutos · sesiones/03/lab-prompts</div>
        <h2 class="t-title" style="margin-bottom:28px">v0, la línea base</h2>
        ${Timer.html(10)}
        <div class="lb">
          <div>
            <div class="t-label accent">En tu .env</div>
<pre class="code">LLM_BASE_URL=https://openrouter.ai/api/v1
LLM_MODEL=anthropic/claude-haiku-5.5
LLM_API_KEY=tu-llave
LLM_PRECIO_ENTRADA=0.10
LLM_PRECIO_SALIDA=0.50</pre>
            <div class="t-label accent" style="margin-top:30px">Corre</div>
<pre class="code">uv run sesiones/03/lab-prompts/score_prompt.py --prompt v0 --trace</pre>
          </div>
          <ul>
            <li><b>12 preguntas × 2 corridas.</b> Las de asterisco son ambiguas.</li>
            <li><b>Mira el SQL</b> de las que fallan: ¿qué adivinó?</li>
            <li><b>¿Sin llave?</b> Sigue mi pantalla. Con llave propia de OpenAI: <span class="mono">--openai</span>.</li>
            <li><b>Ver el prompt:</b> <span class="mono">--prompt v0 --show</span></li>
          </ul>
        </div>`,
      notes: `
        <p>Primer lab. Hoy no necesitan tarjeta: pego en el chat una llave de OpenRouter para la clase. OpenRouter es una sola llave para muchos modelos de muchos proveedores; por eso el nombre del modelo lleva el proveedor adelante, anthropic barra claude-haiku-5.5. Es el mismo Haiku, al mismo precio: diez centavos de dólar por millón de entrada y cincuenta de salida.</p>
        <p>En su punto env, las cinco líneas, y corren v0 sin --claude, con --trace para ver el SQL. Una corrida completa cuesta menos de un centavo.</p>
        <p class="dir">[Pegar la llave en el chat de Zoom, nunca en una lámina ni en el repo. Rotarla al terminar la clase.]</p>
        <p>Doce preguntas, dos corridas cada una; con la API tarda menos de un minuto. Fíjense en las que fallan: qué adivinó el modelo.</p>
        <p class="dir">[Clic en el cronómetro. Correrlo yo en pantalla con --runs 3. Si alguien no tiene llave: que siga mi pantalla.]</p>`,
    },
  ]);
})();
