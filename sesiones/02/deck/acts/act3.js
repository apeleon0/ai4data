// Act 3 · Formas de responder, dónde corre el modelo y los dos labs (score.py y el warehouse).
(() => {
  Deck.css(`
    #s-tres-formas .tf { display: grid; grid-template-columns: repeat(3, 1fr); gap: 44px; margin-top: 10px; }
    #s-tres-formas .tf > div { border: var(--stroke) solid var(--faint); border-radius: 18px; padding: 28px 30px 32px; }
    #s-tres-formas .tf .n { font-family: var(--mono); font-size: 24px; color: var(--accent); }
    #s-tres-formas .tf h3 { font-size: 44px; font-weight: 500; margin: 14px 0 16px; letter-spacing: -0.01em; }
    #s-tres-formas .tf p { font-size: 28px; color: var(--dim); line-height: 1.35; margin: 0 0 14px; }
    #s-tres-formas .tf .flow { font-family: var(--mono); font-size: 22px; color: var(--fg); line-height: 1.6; }

    #s-contexto-local .cl { display: grid; grid-template-columns: 1fr 1fr; gap: 80px; margin-top: 20px; align-items: end; }
    #s-contexto-local .cl .big { font-size: 150px; }
    #s-contexto-local .cl p { font-size: 32px; color: var(--dim); line-height: 1.35; margin: 18px 0 0; }
    #s-contexto-local .cl-foot { margin-top: 64px; font-size: 38px; max-width: 1600px; line-height: 1.3; }

    #s-donde .dn { width: 100%; border-collapse: collapse; margin-top: 6px; }
    #s-donde .dn th, #s-donde .dn td { text-align: left; padding: 18px 20px; border-top: 2px solid var(--hair); font-size: 29px; line-height: 1.3; vertical-align: top; }
    #s-donde .dn tr:last-child td { border-bottom: 2px solid var(--hair); }
    #s-donde .dn th { font-family: var(--mono); font-size: 22px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--dim); font-weight: 400; }
    #s-donde .dn td:first-child { font-size: 34px; font-weight: 500; width: 380px; }
    #s-donde .dn .m { font-family: var(--mono); font-size: 24px; color: var(--accent); display: block; margin-top: 6px; font-weight: 400; }

    #s-residencia .rs { display: grid; grid-template-columns: 1fr 1fr; gap: 72px; }
    #s-residencia .rs p { font-size: 32px; color: var(--dim); line-height: 1.38; margin: 0 0 22px; }
    #s-residencia .rs pre.code { font-size: 25px; }

    #s-lab-formas .lf { display: grid; grid-template-columns: 1.25fr 1fr; gap: 52px; }
    #s-lab-formas .lf pre.code { font-size: 22px; line-height: 1.5; }
    #s-lab-formas .lf .t-label { margin-bottom: 14px; }
    #s-lab-formas .lf ul { list-style: none; padding: 0; margin: 0; }
    #s-lab-formas .lf li { font-size: 28px; color: var(--dim); line-height: 1.35; padding: 12px 0; border-top: 2px solid var(--hair); }
    #s-lab-formas .lf li:last-child { border-bottom: 2px solid var(--hair); }
    #s-lab-formas .lf li b { color: var(--fg); font-weight: 500; }

    #s-que-ver .qv { list-style: none; padding: 0; margin: 0; max-width: 1640px; }
    #s-que-ver .qv li { display: grid; grid-template-columns: 90px 1fr; padding: 22px 0; border-top: 2px solid var(--hair); font-size: 36px; line-height: 1.3; }
    #s-que-ver .qv li:last-child { border-bottom: 2px solid var(--hair); }
    #s-que-ver .qv .n { font-family: var(--mono); font-size: 26px; color: var(--accent); padding-top: 6px; }
    #s-que-ver .qv small { display: block; font-size: 28px; color: var(--dim); margin-top: 6px; }

    #s-pausa .pa { font-size: 120px; font-weight: 500; letter-spacing: -0.03em; margin: 0; }

    #s-lab-warehouse .lw { display: grid; grid-template-columns: repeat(4, 1fr); gap: 32px; margin-top: 10px; }
    #s-lab-warehouse .lw > div { border-top: 3px solid var(--fg); padding-top: 20px; }
    #s-lab-warehouse .lw .n { font-family: var(--mono); font-size: 24px; color: var(--accent); }
    #s-lab-warehouse .lw h3 { font-size: 38px; font-weight: 500; margin: 12px 0 12px; }
    #s-lab-warehouse .lw p { font-size: 27px; color: var(--dim); line-height: 1.35; margin: 0; }
    #s-lab-warehouse .lw-files { margin-top: 52px; font-size: 32px; line-height: 1.5; }

    #s-una-cadena .uc { display: grid; grid-template-columns: 0.62fr 1.38fr; gap: 48px; }
    #s-una-cadena .uc p { font-size: 28px; color: var(--dim); line-height: 1.38; margin: 0 0 18px; }
    #s-una-cadena .uc pre.raw { font-family: var(--mono); font-size: 23px; line-height: 1.45; margin: 0; white-space: pre; border: var(--stroke) solid var(--hair); border-radius: 14px; padding: 20px 24px; }
    #s-una-cadena .uc pre.raw .s { color: var(--faint); }
    #s-una-cadena .uc pre.raw .t { color: var(--accent); }

    #s-tool-loop .tl { list-style: none; padding: 0; margin: 0; max-width: 1680px; }
    #s-tool-loop .tl li { display: grid; grid-template-columns: 90px 260px 1fr; gap: 24px; padding: 20px 0; border-top: 2px solid var(--hair); font-size: 32px; line-height: 1.3; align-items: baseline; }
    #s-tool-loop .tl li:last-child { border-bottom: 2px solid var(--hair); }
    #s-tool-loop .tl .n { font-family: var(--mono); font-size: 26px; color: var(--accent); }
    #s-tool-loop .tl .who { font-family: var(--mono); font-size: 24px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--dim); }
    #s-tool-loop .tl-foot { margin-top: 40px; font-size: 36px; max-width: 1640px; line-height: 1.3; }
  `);

  Deck.act(4, 'Formas y lugares', [
    {
      id: 'tres-formas',
      title: 'Tres formas de responder',
      time: 300,
      particles: { shape: 'scatter', opacity: 0.14 },
      html: `
        <div class="t-label">Una pregunta de datos · tres caminos</div>
        <h2 class="t-title">Tres formas de responder</h2>
        <div class="tf">
          <div>
            <div class="n">01 · hoy</div>
            <h3>El modelo calcula</h3>
            <p>Le das las filas y la pregunta. Lee, suma y contesta.</p>
            <p class="flow">filas + pregunta → modelo → número</p>
          </div>
          <div data-step="1">
            <div class="n">02 · hoy</div>
            <h3>El modelo escribe SQL</h3>
            <p>Le das el esquema. Escribe la consulta; el warehouse la corre sobre todos los datos.</p>
            <p class="flow">esquema + pregunta → modelo → SQL → base → número</p>
          </div>
          <div data-step="2">
            <div class="n">03 · hoy</div>
            <h3>El modelo usa herramientas</h3>
            <p>Decide qué consultar, tu código lo corre, el modelo lee el resultado y sigue: un agente.</p>
            <p class="flow">pregunta → modelo ⇄ herramientas → número</p>
          </div>
        </div>`,
      notes: `
        <p>Una pregunta de datos se puede contestar de tres formas. Uno: el modelo calcula. Le pasas filas, las lee y te da un número. Es lo que hicimos el sábado con las veinte corridas.</p>
        <p class="dir">[Clic.]</p>
        <p>Dos: el modelo escribe SQL. No le das los datos, le das el esquema: nombres de columnas, tipos, un par de filas de ejemplo. Escribe la consulta y la base la corre sobre todos los datos. El modelo no suma; escribe la consulta que suma.</p>
        <p class="dir">[Clic.]</p>
        <p>Tres: el modelo usa herramientas. Él decide qué consultar, nuestro código lo corre, el modelo lee el resultado y sigue. Eso ya es un agente mínimo. Hoy medimos las tres; en la sesión seis lo hacemos en serio.</p>`,
    },
    {
      id: 'una-cadena',
      title: 'Para el modelo, todo es una cadena',
      time: 300,
      particles: { shape: 'grid', opacity: 0.12 },
      html: `
        <div class="t-label">Tool calling por dentro · plantilla de chat de qwen, la de bonsai (simplificada)</div>
        <h2 class="t-title" style="margin-bottom:26px">Para el modelo, todo es una cadena</h2>
        <div class="uc">
          <div>
            <p>Tus mensajes (system, user, assistant) se pegan en un solo texto con tokens especiales.</p>
            <p data-step="1">Las herramientas también: su descripción en JSON va dentro del texto.</p>
            <p data-step="2">Y el modelo "llama" a una herramienta escribiendo texto: un JSON entre etiquetas. Predice el siguiente token, como siempre.</p>
          </div>
<pre class="raw"><span class="s">&lt;|im_start|&gt;</span>system
Eres un analista de datos…
<span class="t">&lt;tools&gt;</span>{"name": "run_sql", "parameters": …}<span class="t">&lt;/tools&gt;</span><span class="s">&lt;|im_end|&gt;</span>
<span class="s">&lt;|im_start|&gt;</span>user
¿Cuántas transacciones hay?<span class="s">&lt;|im_end|&gt;</span>
<span class="s">&lt;|im_start|&gt;</span>assistant
<span class="t">&lt;tool_call&gt;</span>
{"name": "run_sql",
 "arguments": {"sql": "SELECT COUNT(*) FROM t"}}
<span class="t">&lt;/tool_call&gt;</span><span class="s">&lt;|im_end|&gt;</span>
<span class="s">&lt;|im_start|&gt;</span>user
<span class="t">&lt;tool_response&gt;</span>[[500]]<span class="t">&lt;/tool_response&gt;</span><span class="s">&lt;|im_end|&gt;</span>
<span class="s">&lt;|im_start|&gt;</span>assistant
500<span class="s">&lt;|im_end|&gt;</span></pre>
        </div>`,
      notes: `
        <p>Antes del lab, cómo funciona el tool calling por dentro, porque no tiene nada de magia. Ustedes mandan una lista de mensajes: system, user, assistant. El modelo no ve mensajes: ve una sola cadena de texto. La plantilla de chat pega todo con tokens especiales; esta es la de qwen, simplificada.</p>
        <p class="dir">[Clic.]</p>
        <p>Las herramientas también entran como texto: su nombre, su descripción y sus parámetros en JSON, dentro del prompt.</p>
        <p class="dir">[Clic.]</p>
        <p>Y cuando el modelo "llama" una herramienta, lo que hace es escribir: un JSON entre etiquetas tool_call. Predice el siguiente token, como su modelo de sumas. Ollama o el proveedor detectan esas etiquetas y se las entregan a ustedes como tool_calls. Fíjense que el resultado regresa como un mensaje más, y el modelo sigue escribiendo.</p>`,
    },
    {
      id: 'tool-loop',
      title: 'El ciclo',
      time: 240,
      particles: { shape: 'ring', opacity: 0.12 },
      html: `
        <div class="t-label">Tool calling · quién hace qué</div>
        <h2 class="t-title" style="margin-bottom:26px">El modelo pide. Tu código ejecuta.</h2>
        <ul class="tl">
          <li><span class="n">01</span><span class="who">Tu código</span><span>Manda la pregunta y la lista de herramientas.</span></li>
          <li data-step="1"><span class="n">02</span><span class="who">Modelo</span><span>Escribe una llamada: <span class="mono">run_sql({"sql": "…"})</span>. No ejecuta nada.</span></li>
          <li data-step="2"><span class="n">03</span><span class="who">Tu código</span><span>Corre el SQL en DuckDB y agrega el resultado a la conversación.</span></li>
          <li data-step="3"><span class="n">04</span><span class="who">Tu código</span><span>Reenvía <em>toda</em> la conversación. El modelo pide otra cosa, o contesta.</span></li>
        </ul>
        <p class="tl-foot" data-step="4">Repetir hasta que conteste: eso es un agente. Lo que el modelo puede tocar lo decides tú, en el paso 3.</p>`,
      notes: `
        <p>El ciclo, paso por paso. Uno: su código manda la pregunta y las herramientas disponibles.</p>
        <p class="dir">[Clic.]</p>
        <p>Dos: el modelo escribe una llamada. No ejecuta nada; no puede.</p>
        <p class="dir">[Clic.]</p>
        <p>Tres: su código la ejecuta. Aquí es donde viven los permisos: si su función solo permite SELECT, el modelo solo puede leer.</p>
        <p class="dir">[Clic.]</p>
        <p>Cuatro: reenvían toda la conversación, con el resultado. Cada vuelta paga otra vez todos los tokens anteriores; eso lo van a ver en el marcador.</p>
        <p class="dir">[Clic.]</p>
        <p>Repetir hasta que conteste: eso es un agente. Lo de la sesión uno: un modelo de lenguaje con herramientas en un ciclo.</p>`,
    },
    {
      id: 'contexto-local',
      title: 'Lo que ve tu modelo local',
      time: 180,
      particles: { shape: 'two', opacity: 0.14 },
      html: `
        <div class="t-label">Antes del lab · Ollama</div>
        <h2 class="t-title">Lo que ve tu modelo local</h2>
        <div class="cl">
          <div><div class="t-label">Ventana de Ollama por defecto</div><div class="big accent">4,096</div><p>tokens. Por la API compatible con OpenAI no se puede cambiar por llamada.</p></div>
          <div data-step="1"><div class="t-label">Nuestra tabla completa</div><div class="big">~18,000</div><p>tokens. No le cabe: Ollama la corta y el modelo contesta igual, sin avisar.</p></div>
        </div>
        <p class="cl-foot" data-step="2">Por eso, en la estrategia <span class="mono accent">compute</span> le damos 50 filas. Y la verdad se calcula sobre esas mismas 50.</p>
        <div class="cite foot">docs.ollama.com · FAQ y "OpenAI compatibility"</div>`,
      notes: `
        <p>Un detalle que, si no lo saben, les arruina el día. Ollama, por defecto, le da al modelo una ventana de 4,096 tokens, y por la API compatible con OpenAI, que es la que usan nuestros scripts, no se puede cambiar en cada llamada.</p>
        <p class="dir">[Clic.]</p>
        <p>Nuestra tabla completa son unos dieciocho mil tokens. No le cabe. Y lo peor: Ollama la corta y el modelo contesta igual, con toda seguridad, sobre un pedazo de la tabla.</p>
        <p class="dir">[Clic.]</p>
        <p>Por eso en la estrategia compute le damos cincuenta filas, y la respuesta correcta la calculamos con SQL sobre esas mismas cincuenta. Así la comparación es justa.</p>`,
    },
    {
      id: 'lab-formas',
      title: 'Lab · tres estrategias',
      time: 2100,
      label: 'Lab · 35 min',
      particles: { shape: 'swarm', opacity: 0.12 },
      html: `
        <div class="t-label">Lab · 35 minutos · sesiones/02/lab-answer-strategies</div>
        <h2 class="t-title" style="margin-bottom:28px">Tres estrategias, en tu modelo</h2>
        ${Timer.html(35)}
        <div class="lf">
          <div>
            <div class="t-label accent">Tu modelo (lo que diga tu .env)</div>
<pre class="code">uv run sesiones/02/lab-answer-strategies/score.py --strategy compute
uv run sesiones/02/lab-answer-strategies/score.py --strategy sql
uv run sesiones/02/lab-answer-strategies/score.py --strategy tool</pre>
            <div class="t-label accent" style="margin-top:30px">Con tu llave (o la mía, en pantalla)</div>
<pre class="code">uv run sesiones/02/lab-answer-strategies/score.py --strategy tool --claude</pre>
            <div class="t-label accent" style="margin-top:30px">La tabla para tu memo</div>
<pre class="code">uv run sesiones/02/lab-answer-strategies/compare.py</pre>
          </div>
          <ul>
            <li><b>10 preguntas × 2 corridas</b> del set dorado, con cada estrategia.</li>
            <li><b>compute:</b> 50 filas en el prompt.</li>
            <li><b>sql:</b> solo el esquema; DuckDB corre la consulta sobre las 500 filas.</li>
            <li><b>tool:</b> te imprime la primera traza completa; <span class="mono">--trace</span> para todas.</li>
            <li><b>¿Va lento?</b> <span class="mono">--no-thinking</span> o <span class="mono">--runs 1</span>.</li>
            <li><b>¿OpenAI?</b> <span class="mono">--openai</span> en lugar de <span class="mono">--claude</span>.</li>
          </ul>
        </div>`,
      notes: `
        <p>El lab central del día. score.py corre las diez preguntas del set dorado, dos veces cada una, con una estrategia. Córranlo con las tres estrategias y su modelo: el local si hicieron la hora de instalación, o el que tengan en su punto env.</p>
        <p>Con la estrategia tool, la primera pregunta les imprime la traza completa: qué SQL pidió el modelo, qué le devolvió el script y qué contestó. Es el ciclo de la lámina anterior, en vivo.</p>
        <p>Si tienen llave, córranlo también con --claude o --openai, en cualquier modo. Si no, yo lo corro en pantalla con la mía y comparten mi tabla.</p>
        <p>Al final, compare.py junta todo en una tabla en Markdown que pegan tal cual en el memo.</p>
        <p class="dir">[Clic en el cronómetro. Correr yo la estrategia sql con --claude primero: es el rápido. Si el local va muy lento: --no-thinking o --runs 1. Al minuto 30, avisar.]</p>`,
    },
    {
      id: 'que-ver',
      title: 'Qué mirar en tu tabla',
      time: 420,
      particles: { shape: 'grid', opacity: 0.14 },
      html: `
        <div class="t-label">Resultados · pega tu tabla en el chat</div>
        <h2 class="t-title" style="margin-bottom:28px">Qué mirar en tu tabla</h2>
        <ul class="qv">
          <li><span class="n">01</span><span>Exactitud: compute vs sql vs tool, en el mismo modelo<small>¿El modelo chico mejora cuando no tiene que sumar?</small></span></li>
          <li data-step="1"><span class="n">02</span><span>Tokens por respuesta<small>Leer filas cuesta miles; escribir una consulta, cientos.</small></span></li>
          <li data-step="2"><span class="n">03</span><span>Costo × 1,000 preguntas<small>Lo que pagarías si esto lo usara todo tu equipo un mes.</small></span></li>
          <li data-step="3"><span class="n">04</span><span>Latencia: tu laptop vs la API<small>¿Cuánto esperarías tú, y cuánto esperaría tu usuario?</small></span></li>
          <li data-step="4"><span class="n">05</span><span>Errores de SQL y vueltas<small>Con tool, el modelo ve el error y puede corregirse; cada vuelta reenvía toda la conversación.</small></span></li>
        </ul>`,
      notes: `
        <p>Peguen su tabla en el chat y vamos viéndolas. Primero, exactitud en el mismo modelo, compute contra sql. ¿El modelo chico mejora cuando no tiene que sumar, solo escribir la consulta?</p>
        <p class="dir">[Clic.]</p>
        <p>Tokens por respuesta: leer cincuenta filas cuesta miles; escribir una consulta, cientos. Y en modo sql el modelo contestó sobre las quinientas filas, no sobre cincuenta.</p>
        <p class="dir">[Clic.]</p>
        <p>Multipliquen el costo por mil preguntas: es lo que pagaría su equipo en un mes.</p>
        <p class="dir">[Clic.]</p>
        <p>Latencia: su laptop contra la API. ¿Cuánto esperarían ustedes, y cuánto su usuario?</p>
        <p class="dir">[Clic.]</p>
        <p>Y los errores de SQL: una consulta que no corre cuenta como respuesta incorrecta. Revisen en el JSON de resultados qué SQL escribió.</p>`,
    },
    {
      id: 'donde',
      title: 'Dónde corre el modelo',
      time: 300,
      particles: { shape: 'grid', opacity: 0.14 },
      html: `
        <div class="t-label">Dónde corre el modelo</div>
        <h2 class="t-title" style="margin-bottom:24px">Tres lugares, tres contratos</h2>
        <table class="dn">
          <tr><th></th><th>¿Tus datos salen?</th><th>Costo</th><th>Quién lo opera</th></tr>
          <tr><td>Tu máquina<span class="m">Ollama · bonsai</span></td><td>No</td><td>$0 por token; pagas en hardware y tiempo</td><td>Tú</td></tr>
          <tr data-step="1"><td>API pública<span class="m">OpenAI · Anthropic</span></td><td>Sí, al proveedor</td><td>Por token</td><td>El proveedor</td></tr>
          <tr data-step="2"><td>Dentro del warehouse<span class="m">AI_COMPLETE · ai_query</span></td><td>No salen de tu cuenta; la inferencia puede correr en otra región</td><td>Créditos del warehouse</td><td>El warehouse</td></tr>
        </table>`,
      notes: `
        <p>Tres lugares donde puede correr el modelo, y cada uno es un contrato distinto. En su máquina: los datos no salen, no pagan por token, pero pagan en hardware y en paciencia, y lo operan ustedes.</p>
        <p class="dir">[Clic.]</p>
        <p>API pública: los datos salen al proveedor y pagan por token. Para muchos datos de trabajo, eso ya es una conversación con seguridad de la información.</p>
        <p class="dir">[Clic.]</p>
        <p>Dentro del warehouse: Snowflake y Databricks tienen modelos que llamas desde SQL. Tus datos se quedan en tu cuenta y pagas con créditos. Pero ojo con un detalle, que en banca importa mucho: dónde se procesa la inferencia.</p>`,
    },
    {
      id: 'residencia',
      title: 'Residencia de datos',
      time: 180,
      particles: { shape: 'split', opacity: 0.14 },
      html: `
        <div class="t-label">Industrias reguladas · Snowflake</div>
        <h2 class="t-title" style="margin-bottom:30px">¿En qué región piensa tu modelo?</h2>
        <div class="rs">
          <div>
            <p>Snowflake guarda tus datos en la región de tu cuenta, pero puede mandar la <em>inferencia</em> a otra región si ahí hay capacidad.</p>
            <p data-step="1">En cuentas nuevas desde marzo de 2026, eso viene encendido: <span class="mono fg">ANY_REGION</span>.</p>
          </div>
          <div data-step="2">
            <div class="t-label accent" style="margin-bottom:16px">Revísalo en tu cuenta</div>
<pre class="code">SHOW PARAMETERS LIKE
  'CORTEX_ENABLED_CROSS_REGION' IN ACCOUNT;</pre>
            <p style="margin-top:26px">Si tu regulador pide que todo se procese en una región, esto se decide con tu área de cumplimiento, no en el lab.</p>
          </div>
        </div>
        <div class="cite foot">docs.snowflake.com · Cortex AI, "Cross-region inference"</div>`,
      notes: `
        <p>Un ejemplo concreto de residencia de datos. Snowflake guarda sus datos en la región de su cuenta, pero la inferencia del modelo puede procesarse en otra región si ahí hay capacidad. Según su documentación, los datos se quedan guardados en su región; lo que viaja es la petición.</p>
        <p class="dir">[Clic.]</p>
        <p>En cuentas nuevas desde marzo de 2026 eso viene encendido por defecto.</p>
        <p class="dir">[Clic.]</p>
        <p>Lo pueden revisar con esta consulta. En un banco, si el regulador pide que todo se procese en una región, esto no lo decide el analista en un lab: lo decide cumplimiento.</p>`,
    },
    {
      id: 'lab-warehouse',
      title: 'Lab · el modelo dentro del warehouse',
      time: 1200,
      label: 'Lab · 20 min',
      particles: { shape: 'swarm', opacity: 0.12 },
      html: `
        <div class="t-label">Lab · 20 minutos · sesiones/02/lab-warehouse</div>
        <h2 class="t-title" style="margin-bottom:28px">El modelo dentro del warehouse</h2>
        ${Timer.html(20)}
        <div class="lw">
          <div><div class="n">0</div><h3>Carga</h3><p><span class="mono">caso/transacciones.csv</span> como tabla <span class="mono">transacciones</span>.</p></div>
          <div><div class="n">1 · 2</div><h3>Verdad y modelo</h3><p>La verdad con SQL; el modelo calcula sobre 50 filas, en la misma consulta.</p></div>
          <div><div class="n">3</div><h3>Cinco veces</h3><p>La misma pregunta cinco veces. ¿Cuántas respuestas distintas?</p></div>
          <div><div class="n">4</div><h3>Escribe SQL</h3><p>El modelo escribe la consulta; tú la corres y comparas.</p></div>
        </div>
        <p class="lw-files">Abre <span class="mono accent">databricks_ai_query.sql</span> y corre bloque por bloque.</p>`,
      notes: `
        <p>Ahora lo mismo, pero sin que los datos salgan del warehouse. Abran databricks_ai_query.sql del repo, cópienlo a su editor de SQL y córranlo bloque por bloque.</p>
        <p>Paso cero: cargar el CSV como tabla. Uno y dos: la verdad con SQL puro, y el modelo calculando sobre cincuenta filas, en la misma consulta, para que lo vean lado a lado. Tres: la misma pregunta cinco veces. Cuatro: el modelo escribe el SQL y ustedes lo corren.</p>
        <p>El modelo de ejemplo es llama 3.3 70B. Si en su cuenta no aparece, cámbienlo por otro de la lista.</p>
        <p>En el paso cuatro el modelo devuelve el SQL dentro de un bloque con tres comillas y la palabra sql: quítenlas antes de correrlo.</p>
        <p class="dir">[Clic en el cronómetro. Hacerlo yo en Databricks en pantalla.]</p>`,
    },
  ]);
})();
