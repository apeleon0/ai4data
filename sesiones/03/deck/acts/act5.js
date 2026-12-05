// Act 5 · Ambigüedad: demo en su chat, dos números, escogió en silencio, la regla, lab v3, resultado, cuidado.
(() => {
  Deck.css(`
    #s-chat .ch { display: grid; grid-template-columns: 980px 1fr; gap: 64px; align-items: start; }
    #s-chat ol { margin: 0; padding-left: 44px; }
    #s-chat li { font-size: 32px; line-height: 1.35; margin-bottom: 22px; }
    #s-chat .ask { font-size: 52px; line-height: 1.2; font-weight: 500; letter-spacing: -0.01em; margin: 14px 0 26px; }

    #s-dos-numeros .dn { display: grid; grid-template-columns: 1fr 1fr; gap: 80px; margin-top: 30px; }
    #s-dos-numeros .dn .n { font-size: 150px; font-weight: 500; letter-spacing: -0.04em; line-height: 1; margin: 16px 0 14px; }
    #s-dos-numeros .dn p { font-size: 30px; color: var(--dim); margin: 0; }
    #s-dos-numeros .runs { margin-top: 60px; font-family: var(--mono); font-size: 28px; color: var(--dim); }
    #s-dos-numeros .runs span { color: var(--fg); margin-right: 34px; }

    #s-silencio table { border-collapse: collapse; width: 100%; font-size: 28px; }
    #s-silencio th { font-family: var(--mono); font-size: 19px; letter-spacing: .2em; text-transform: uppercase; color: var(--dim); font-weight: 400; text-align: left; padding: 0 18px 14px 0; }
    #s-silencio td { border-top: 2px solid var(--hair); padding: 18px 18px 18px 0; vertical-align: top; }
    #s-silencio td.num { font-family: var(--mono); white-space: nowrap; }
    #s-silencio .pk { color: var(--accent); }

    #s-regla .rg { max-width: 1060px; }
    #s-regla .rg pre.code { margin-top: 26px; max-width: 760px; }
    #s-regla pre.code { font-size: 21px; white-space: pre-wrap; }
    #s-regla ul.bullets li { font-size: 31px; }

    #s-lab-v3 .lb { display: grid; grid-template-columns: minmax(0, 1fr) 560px; gap: 56px; }
    #s-lab-v3 pre.code { font-size: 22px; white-space: pre-wrap; word-break: break-all; }
    #s-lab-v3 ul { margin: 0; padding-left: 36px; }
    #s-lab-v3 li { font-size: 29px; line-height: 1.35; margin-bottom: 16px; }
    #s-tu-regla .lb { display: grid; grid-template-columns: minmax(0, 1fr) 520px; gap: 56px; }
    #s-tu-regla pre.code { font-size: 20px; white-space: pre-wrap; word-break: break-all; }
    #s-tu-regla ul { margin: 0; padding-left: 36px; }
    #s-tu-regla li { font-size: 29px; line-height: 1.35; margin-bottom: 16px; }

    #s-resultado-v3 .rq { margin-top: 56px; font-size: 40px; line-height: 1.3; max-width: 1500px; border-left: 3px solid var(--accent); padding-left: 32px; }

    #s-cuidado ul.bullets li { font-size: 36px; }
  `);

  Deck.act(5, 'Ambigüedad', [
    {
      id: 'chat',
      title: 'Pruébalo en tu chat',
      time: 360,
      particles: { shape: 'ripples', opacity: 0.14 },
      html: `
        <div class="t-label">Sin llave · en el chat que uses</div>
        <h2 class="t-title">Pruébalo en tu chat</h2>
        <div class="ch">
          <ol>
            <li>Imprime el prompt con diccionario:
<pre class="code" style="font-size:21px;margin:14px 0 6px">uv run sesiones/03/lab-prompts/score_prompt.py --prompt v1 --show</pre></li>
            <li>Pégalo en Claude, ChatGPT o Gemini.</li>
            <li>Pregunta, tal cual:</li>
          </ol>
          <div data-step="1">
            <div class="t-label accent">S09</div>
            <p class="ask">¿Cuál fue el revenue de los clientes del Norte del segmento Premium, en MXN?</p>
            <p class="t-small dim">Pega en el chat de la clase lo que te contestó. ¿Escogió una definición? ¿Te dijo cuál? ¿Preguntó?</p>
          </div>
        </div>`,
      notes: `
        <p>Esto no necesita llave. Impriman el prompt v1 con --show, péguenlo en el chat que usen, Claude, ChatGPT, Gemini, y hagan la pregunta que traigo desde la sesión uno.</p>
        <p class="dir">[Clic.]</p>
        <p>El revenue de los clientes del Norte del segmento Premium. Peguen en el chat de la clase lo que les contestó. ¿Escogió? ¿Les dijo cuál? ¿Preguntó?</p>
        <p class="dir">[Hacerlo yo en claude.ai en pantalla. Si alguno preguntó: mejor aún. El punto es que depende del modelo y del prompt, y que en un pipeline nadie lee la respuesta antes de que llegue al reporte. Leer cinco respuestas del chat.]</p>`,
    },
    {
      id: 'dos-numeros',
      title: 'Dos definiciones, dos números',
      time: 300,
      particles: { shape: 'fork', opacity: 0.22 },
      html: `
        <div class="t-label">S09 · revenue del Norte, segmento Premium</div>
        <h2 class="t-title">Dos definiciones, dos números</h2>
        <div class="dn">
          <div><div class="t-label accent">Comercial · con IVA</div><div class="n">7,324.00</div><p><span class="mono">SUM(total)</span></p></div>
          <div data-step="1"><div class="t-label accent">Finanzas · sin IVA</div><div class="n">6,313.79</div><p><span class="mono">SUM(total) / 1.16</span></p></div>
        </div>
        <p class="runs" data-step="2">v1 · Haiku 5.5 · primera tanda: <span>7,324.00</span><span>6,313.79</span><span>6,313.79</span><br>segunda tanda, mismo prompt: <span>6,313.79</span><span>6,313.79</span><span>6,313.79</span></p>
        <p class="t-sub" data-step="3" style="margin-top:30px">La varianza no vino del modelo. <em>Vino de la pregunta.</em></p>`,
      notes: `
        <p>La pregunta de siempre tiene dos respuestas correctas. Comercial: 7,324 pesos.</p>
        <p class="dir">[Clic.] Finanzas: 6,313.79. Las dos salen de la misma tabla con SQL correcto.</p>
        <p class="dir">[Clic.]</p>
        <p>Y v1, el prompt con el diccionario. Primera tanda de tres corridas: una vez Comercial, dos veces Finanzas, sin decirlo. Segunda tanda, el mismo prompt byte por byte: Finanzas las tres. Tres corridas son una muestra chiquita; si yo sólo hubiera visto la segunda tanda, habría jurado que el modelo es consistente.</p>
        <p class="dir">[Clic.]</p>
        <p>En la sesión uno y dos atribuimos la varianza al modelo: al lote, a la temperatura, a los pesos. Esta varianza no viene del modelo. Viene de la pregunta. Y no la arregla bajar la temperatura: con temperatura cero escogería siempre la misma definición, en silencio, y sería consistente y estaría mal la mitad de las veces que alguien pregunte.</p>`,
    },
    {
      id: 'silencio',
      title: 'Escogió en silencio',
      time: 300,
      particles: { shape: 'ripples', opacity: 0.12 },
      html: `
        <div class="t-label">v1 · Haiku 5.5 · 3 corridas por pregunta</div>
        <h2 class="t-title" style="margin-bottom:30px">Escogió en silencio, 12 de 12 veces</h2>
        <table>
          <tr><th>Pregunta</th><th>Una definición</th><th>La otra</th><th>Lo que escogió</th></tr>
          <tr><td>S09 · revenue Norte Premium</td><td class="num">6,313.79 <span class="dim">Fin.</span></td><td class="num">7,324.00 <span class="dim">Com.</span></td><td class="pk">Finanzas ×2, Comercial ×1</td></tr>
          <tr data-step="1"><td>S10 · clientes activos</td><td class="num">97 <span class="dim">Fin.</span></td><td class="num">90 <span class="dim">Mkt.</span></td><td class="pk">Finanzas ×3</td></tr>
          <tr data-step="2"><td>S11 · ticket con tarjeta, Premium</td><td class="num">1,859.33 <span class="dim">Fin.</span></td><td class="num">2,097.41 <span class="dim">Riesgo</span></td><td class="pk">Finanzas ×3</td></tr>
          <tr data-step="3"><td>S12 · % de activos en el Norte</td><td class="num">18.6% <span class="dim">Fin.</span></td><td class="num">20.0% <span class="dim">Mkt.</span></td><td class="pk">Finanzas ×3</td></tr>
        </table>
        <p class="t-small dim" style="margin-top:34px" data-step="4">Con v0 fue peor: 6 de 12 no usaron ninguna definición. "Clientes activos" = 117, todos los que compraron.</p>`,
      notes: `
        <p>Las cuatro ambiguas con v1. S09, ya la vimos: se movió entre las dos.</p>
        <p class="dir">[Clic.] Clientes activos: Finanzas las tres veces. 97 contra 90.</p>
        <p class="dir">[Clic.] Ticket con tarjeta: Finanzas, crédito y débito. Riesgo daría 2,097.</p>
        <p class="dir">[Clic.] Porcentaje de activos en el Norte: 18.6 contra 20.</p>
        <p>Noten algo: once de doce veces escogió Finanzas. ¿Por qué? No sé, y eso es lo peligroso: tiene una preferencia que nadie le pidió, y que nadie ve. Si el director de Marketing hace la pregunta, recibe el número de Finanzas.</p>
        <p class="dir">[Clic.] Y sin diccionario fue peor: la mitad de las veces inventó su propia definición.</p>`,
    },
    {
      id: 'tu-regla',
      title: 'Lab · escribe tu regla',
      time: 480,
      label: 'Lab · 8 min',
      particles: { shape: 'rain', opacity: 0.12 },
      html: `
        <div class="t-label">Lab · 8 minutos · antes de ver la mía</div>
        <h2 class="t-title" style="margin-bottom:28px">Escribe tu propia regla</h2>
        ${Timer.html(8)}
        <div class="lb">
          <div>
<pre class="code">cp sesiones/03/lab-prompts/prompts/v2.md sesiones/03/lab-prompts/prompts/mio.md</pre>
            <ul style="margin-top:26px">
              <li>En el encabezado: <span class="mono">output: sql_or_ask</span>. Ahora el modelo puede contestar <span class="mono">action: "ask"</span>.</li>
              <li>Agrega <b>tus</b> instrucciones: cuándo preguntar y cuándo no.</li>
            </ul>
<pre class="code" style="margin-top:22px">uv run sesiones/03/lab-prompts/score_prompt.py --prompt sesiones/03/lab-prompts/prompts/mio.md</pre>
          </div>
          <ul>
            <li><b>Dos números:</b> que pregunte en las ambiguas y no pregunte en las claras.</li>
            <li><b>Pega en el chat</b> tus dos números y tu regla en una línea.</li>
          </ul>
        </div>`,
      notes: `
        <p>Antes de enseñarles la mía: escriban la suya. Copian v2 a mio.md, cambian el encabezado a output: sql_or_ask, y eso ya le da al modelo la opción de preguntar. Lo que falta es decirle cuándo. Escríbanlo con sus palabras, y mídanlo.</p>
        <p>Dos números se jalan en direcciones contrarias: que pregunte en las ambiguas y que no pregunte en las claras. Al terminar, peguen en el chat sus dos números y su regla en una línea.</p>
        <p class="dir">[Clic en el cronómetro. Al final, leer dos reglas en voz alta: la que más preguntó y la que menos.]</p>`,
    },
    {
      id: 'regla',
      title: 'v3 · preguntar en lugar de escoger',
      time: 360,
      particles: { shape: 'ask', opacity: 0.28 },
      html: `
        ${agentBadge('herramientas', '→ Sesión 06 · tu MCP')}
        <div class="t-label">v3 · la regla y el schema</div>
        <h2 class="t-title">Preguntar en lugar de escoger</h2>
        <div class="rg">
          <ul class="bullets">
            <li>Si la métrica tiene dos definiciones y la pregunta no dice cuál: <b>no escojas, pregunta</b>, y nombra las dos.</li>
            <li data-step="1">Si dice el área o el cálculo ("con IVA", "según Marketing", "tarjeta de crédito"), no hay ambigüedad.</li>
            <li data-step="2">Y la salida cambia: el schema solo deja dos acciones. La máscara de la sesión 02 hace que <b>preguntar</b> sea una respuesta válida.</li>
          </ul>
<pre class="code" data-step="2">{
  "action": <span class="accent">"sql" | "ask"</span>,
  "sql": "…",
  "clarification": "…"
}</pre>
        </div>`,
      notes: `
        <p>Ahora la mía, para comparar con las suyas. v3 agrega una regla: si la métrica tiene dos definiciones y la pregunta no dice cuál, no escojas, pregunta, y nombra las dos.</p>
        <p class="dir">[Clic.] Y el contrapeso: si la pregunta ya dice el área o el cálculo, no preguntes. Un modelo que pregunta todo es tan inútil como uno que no pregunta nunca.</p>
        <p class="dir">[Clic.]</p>
        <p>Y lo importante: la salida. Ya no es solo SQL. El schema tiene un campo action con dos valores: sql o ask, preguntar. Es decodificación restringida, lo del sábado: le damos al modelo una salida legal que antes no existía. Sin ese campo, la única forma de responder era un número.</p>        <p class="dir">[La esquina: herramientas. Darle al modelo una segunda jugada legal, preguntar, es el mismo mecanismo con el que un agente escoge una herramienta. En la sesión 06 las herramientas son de verdad, en su servidor MCP.]</p>
      `,
    },
    {
      id: 'lab-v3',
      title: 'Lab · v3',
      time: 480,
      label: 'Lab · 8 min',
      particles: { shape: 'rain', opacity: 0.12 },
      html: `
        <div class="t-label">Lab · 8 minutos</div>
        <h2 class="t-title" style="margin-bottom:28px">v3: ¿pregunta cuando debe?</h2>
        ${Timer.html(8)}
        <div class="lb">
          <div>
<pre class="code">uv run sesiones/03/lab-prompts/score_prompt.py --prompt v3 --runs 3
uv run sesiones/03/lab-prompts/compare_prompts.py</pre>
            <div class="t-label accent" style="margin-top:30px">¿Y otro modelo?</div>
<pre class="code">uv run sesiones/03/lab-prompts/score_prompt.py --prompt v3 --model anthropic/claude-sonnet-5.5</pre>
          </div>
          <ul>
            <li><b>Preguntó si era ambigua:</b> lo que buscamos, 100%.</li>
            <li><b>Preguntó de más:</b> lo que no queremos, 0%.</li>
            <li><b>Lee las aclaraciones:</b> ¿se entienden?</li>
            <li><b>Costo de Sonnet:</b> agrega <span class="mono">--price-in 2 --price-out 10</span></li>
          </ul>
        </div>`,
      notes: `
        <p>Corran v3 con tres corridas, y la tabla: su mio.md queda en la misma tabla, junto al mío. Dos números que se jalan en direcciones contrarias: que pregunte en las ambiguas y que no pregunte en las claras. Y lean las aclaraciones: una pregunta mal hecha también es un error.</p>
        <p>Quien tenga tiempo, lo mismo con Sonnet: mismo prompt, otro modelo. Por OpenRouter cuesta veinte veces Haiku; con --price-in 2 --price-out 10 el marcador lo cobra bien. Con la llave de la clase, mejor que lo corra uno solo y lo comparta.</p>
        <p class="dir">[Clic en el cronómetro. Correrlo yo en pantalla.]</p>`,
    },
    {
      id: 'resultado-v3',
      title: 'v2 → v3',
      time: 240,
      particles: { shape: 'galaxy', opacity: 0.12 },
      html: `
        <div class="predict" data-step-hide="1"><div class="t-label accent">Antes de ver el número · al chat</div><p>Con la regla, ¿en cuántas de las 12 ambiguas preguntará? ¿Y en cuántas de las 24 claras preguntará de más?</p></div>
        <div class="t-label">Haiku 5.5 · 12 preguntas × 3 corridas</div>
        <h2 class="t-title">v2 → v3: preguntó cuando debía</h2>
        <div class="sx">
          <div data-step="1"><div class="t-label">Preguntó si era ambigua</div><div class="big">0<span class="ar">→</span><span class="good">12 / 12</span></div><p>Las cuatro ambiguas, las tres corridas.</p></div>
          <div data-step="2"><div class="t-label">Preguntó de más</div><div class="big good">0 / 24</div><p>Ni en "con IVA", ni en "según Marketing".</p></div>
          <div data-step="3"><div class="t-label">Tokens de entrada</div><div class="big">2,537</div><p>3.7 veces v0.</p></div>
          <div data-step="4"><div class="t-label">Costo por 1,000</div><div class="big">$0.35</div><p>16 centavos más que v0.</p></div>
        </div>
        <p class="rq" data-step="5">"¿Pago con tarjeta según Finanzas (TDC y TDD, crédito y débito) o según Riesgo (solo TDC, crédito)?"<br><span class="cite">v3 · S11, tal cual</span></p>`,
      notes: `
        <p>Predicción: con la regla, ¿en cuántas de las doce ambiguas va a preguntar? ¿Y cuántas veces va a preguntar de más en las claras?</p>
        <p class="dir">[Esperar predicciones en el chat. Leer tres. Clic para ver el número.]</p>
        <p>Mis números. En las ambiguas: de cero a doce de doce. Preguntó siempre.</p>
        <p class="dir">[Clic.] Y no preguntó de más: cero de veinticuatro respuestas claras, incluidas las tres que nombran la definición.</p>
        <p class="dir">[Clic.] El prompt ya mide 2,537 tokens.</p>
        <p class="dir">[Clic.] Y cuesta 35 centavos de dólar por mil preguntas. Dieciséis centavos más que v0 por dejar de inventar números.</p>
        <p class="dir">[Clic.] Así pregunta. Nombra las dos definiciones, y se entiende.</p>`,
    },
    {
      id: 'cuidado',
      title: 'Seis preguntas que v3 nunca vio',
      time: 240,
      particles: { shape: 'scatter', opacity: 0.14 },
      html: `
        <div class="t-label">Cuidado con este 100% · en vivo</div>
        <h2 class="t-title">Seis preguntas que v3 nunca vio</h2>
        <ul class="bullets" style="max-width:1500px">
          <li>Las 12 del set las escribí yo, el mismo que escribió el prompt. La regla nombra justo esas métricas.</li>
          <li data-step="1">Estas seis no estaban en mi cabeza cuando escribí v3. Tres claras, tres ambiguas.</li>
          <li data-step="2"><b>Predicción al chat:</b> ¿cuánto saca v3 aquí?</li>
        </ul>
<pre class="code" data-step="3" style="margin-top:34px;font-size:21px">uv run sesiones/03/lab-prompts/score_prompt.py --prompt v3 --runs 3 --golden caso/set_oculto_03.jsonl</pre>`,
      notes: `
        <p>Ahora, cuidado con este cien por ciento. Las doce preguntas las escribí yo, el mismo que escribió el prompt. La regla habla justo de las métricas que puse en el diccionario. Le enseñé el examen.</p>
        <p class="dir">[Clic.]</p>
        <p>Así que escribí seis preguntas más, después, sin ajustar el prompt. Tres claras y tres ambiguas. Están en el repo para que cualquiera repita la prueba.</p>
        <p class="dir">[Clic.] Predicción al chat: ¿cuánto saca v3 con preguntas que nunca vio?</p>
        <p class="dir">[Clic. Correr en vivo. El archivo está en caso/set_oculto_03.jsonl: "oculto" porque v3 no lo vio al escribirse, no porque sea secreto. Cualquiera puede repetir la prueba. Mientras corre, leer las seis preguntas en voz alta, y que lo corran ellos también.]</p>`,
    },
    {
      id: 'oculto',
      title: 'Lo que pasó con las seis',
      time: 300,
      particles: { shape: 'fork', opacity: 0.14 },
      html: `
        ${agentBadge('evaluaciones', '→ Sesiones 09 a 12')}
        <div class="t-label">Set oculto · Haiku 5.5 · 6 preguntas × 3 corridas, dos tandas</div>
        <h2 class="t-title">De 100% a 83%</h2>
        <div class="sx">
          <div><div class="t-label">v3 · exactitud</div><div class="big">100%<span class="ar">→</span><span class="bad">83%</span></div><p>Del set conocido al oculto. v2 sacó 50%.</p></div>
          <div data-step="1"><div class="t-label">Claras</div><div class="big good">9 / 9</div><p>Y nunca preguntó de más.</p></div>
          <div data-step="2"><div class="t-label">"¿Cuánto facturaron…?"</div><div class="big">5 / 6</div><p>Otra palabra para revenue. En dos tandas, preguntó 5 veces y escogió una.</p></div>
          <div data-step="3"><div class="t-label">"¿Qué mes fue el mejor?"</div><div class="big bad">0 / 6</div><p>¿Por monto o por número? No está en el diccionario: escogió monto siempre, en las dos tandas.</p></div>
        </div>
        <p class="sx-note" data-step="4">Una regla cubre la ambigüedad que anticipaste. <em>La que no anticipaste la escoge el modelo, en silencio.</em> Por eso el proyecto final se califica con un set que nadie ha visto.</p>`,
      notes: `
        <p>Lo que me dio cuando lo preparé. De cien a 83 por ciento. Y v2, sin regla, 50.</p>
        <p class="dir">[Clic.] Las claras, perfectas: nueve de nueve, y nunca preguntó de más. Lo que el diccionario arregla, lo arregla bien.</p>
        <p class="dir">[Clic.] "¿Cuánto facturaron?": es revenue con otra palabra. En dos tandas preguntó cinco de seis veces; una vez escogió Comercial en silencio. Mismo prompt, misma pregunta, distinto comportamiento.</p>
        <p class="dir">[Clic.] Y la buena: "¿qué mes fue el mejor?". ¿Por monto o por número de transacciones? Dan meses distintos, junio y febrero. No está en el diccionario, la regla no la cubre, y escogió monto las seis veces, en dos tandas, sin decirlo.</p>
        <p class="dir">[Clic.]</p>
        <p>Esta es la lección de evaluación más importante del curso, y la vamos a repetir en la sesión nueve: una regla cubre la ambigüedad que anticipaste. La que no anticipaste la escoge el modelo, en silencio. Por eso el proyecto final se califica con un set oculto. Y por eso su entregable lleva una pregunta suya, nueva.</p>
        <p class="dir">[Si los números en vivo salieron distintos, decirlo: es otra corrida y otro día; lo que importa es la forma.]</p>        <p class="dir">[La esquina: evaluaciones. Set conocido contra set oculto es la idea central del Módulo 5, y así se califica el proyecto final.]</p>
      `,
    },
  ]);
})();
