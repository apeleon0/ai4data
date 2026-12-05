// Act 6 · Cierre: la tabla completa, entregable, siguiente sesión, gracias, fuentes.
(() => {
  Deck.css(`
    #s-tabla table { border-collapse: collapse; width: 100%; font-size: 30px; }
    #s-tabla th { font-family: var(--mono); font-size: 18px; letter-spacing: .16em; text-transform: uppercase; color: var(--dim); font-weight: 400; text-align: right; padding: 0 0 16px 18px; vertical-align: bottom; line-height: 1.3; }
    #s-tabla th:first-child, #s-tabla td:first-child { text-align: left; padding-left: 0; }
    #s-tabla td { border-top: 2px solid var(--hair); padding: 20px 0 20px 18px; text-align: right; font-family: var(--mono); white-space: nowrap; }
    #s-tabla td:first-child { font-family: var(--sans); white-space: normal; }
    #s-tabla tr.v3 td { color: var(--accent); }

    #s-entregable .en { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 72px; }
    #s-entregable ol { margin: 0; padding-left: 40px; }
    #s-entregable li { font-size: 32px; line-height: 1.35; padding: 10px 0; }
    #s-entregable li small { display: block; font-size: 26px; color: var(--dim); margin-top: 4px; }
    #s-entregable pre.code { font-size: 21px; white-space: pre-wrap; word-break: break-all; }

    #s-siguiente .sg { display: grid; grid-template-columns: repeat(3, 1fr); gap: 44px; margin-top: 20px; }
    #s-siguiente .sg > div { border-top: 3px solid var(--fg); padding-top: 22px; }
    #s-siguiente .sg h3 { font-size: 44px; font-weight: 500; margin: 14px 0 14px; letter-spacing: -0.01em; }
    #s-siguiente .sg p { font-size: 29px; color: var(--dim); line-height: 1.35; margin: 0; }

    #s-gracias .g-l { position: absolute; left: var(--pad-x); top: 200px; width: 940px; }
    #s-gracias .g-line { font-size: 74px; font-weight: 500; letter-spacing: -0.03em; line-height: 1.08; margin: 0; }
    #s-gracias .g-qrs { position: absolute; right: var(--pad-x); top: 110px; display: grid; grid-template-columns: repeat(2, 300px); gap: 20px 56px; }
    #s-gracias .g-qr { text-align: center; }
    #s-gracias .g-qr .tile { width: 300px; height: 300px; padding: 18px; border-radius: 20px; background: #fff; }
    #s-gracias .g-qr img { width: 100%; height: 100%; display: block; image-rendering: pixelated; }
    #s-gracias .g-qr .url { margin-top: 12px; font-family: var(--mono); font-size: 20px; }

    #s-fuentes ol { margin: 0; padding-left: 36px; columns: 2; column-gap: 72px; }
    #s-fuentes li { font-size: 22px; line-height: 1.4; color: var(--dim); margin: 0 0 16px; break-inside: avoid; }
    #s-fuentes li b { color: var(--fg); font-weight: 500; }
  `);

  const rows = [
    ['v0 · esquema', '56%', '83%', '0%', '0%', '94%', '693', '$0.19', '1.4 s'],
    ['v1 · + diccionario', '67%', '100%', '0%', '0%', '94%', '1,688', '$0.31', '1.6 s'],
    ['v2 · + ejemplos', '67%', '100%', '0%', '0%', '97%', '2,129', '$0.34', '1.3 s'],
    ['v3 · + regla de ambigüedad', '100%', '100%', '100%', '0%', '100%', '2,537', '$0.35', '1.3 s'],
  ];

  Deck.act(6, 'Cierre', [
    {
      id: 'tabla',
      title: 'Cuatro versiones, un marcador',
      time: 360,
      particles: { shape: 'bars', opacity: 0.12 },
      html: `
        <div class="t-label">compare_prompts.py · Haiku 5.5 · 12 preguntas × 3 corridas</div>
        <h2 class="t-title" style="margin-bottom:34px">Cuatro versiones, un marcador</h2>
        <table>
          <tr><th>Prompt</th><th>Exactitud</th><th>Claras</th><th>Preguntó<br>si ambigua</th><th>Preguntó<br>de más</th><th>Consenso</th><th>Tokens<br>entrada</th><th>Costo<br>por 1,000</th><th>Latencia</th></tr>
          ${rows.map((r, k) => `<tr class="${k === 3 ? 'v3' : ''}" ${k ? `data-step="${k}"` : ''}>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}
        </table>
        <p class="t-small dim" style="margin-top:34px" data-step="4">Cada fila es un archivo con su hash. Si cambias una palabra del prompt, es otra fila. <span class="faint">v0–v2: primera tanda; v3: con el schema final.</span></p>`,
      notes: `
        <p>Todo junto. v0, el prompt del sábado: 56 por ciento.</p>
        <p class="dir">[Clic.] El diccionario arregla las claras.</p>
        <p class="dir">[Clic.] Los ejemplos le dan forma, no exactitud.</p>
        <p class="dir">[Clic.] La regla de ambigüedad arregla lo que el contexto no podía.</p>
        <p class="dir">[Clic.]</p>
        <p>Y lo más importante de la tabla no es ningún número: es que cada fila es un archivo con su hash. Eso es tratar el prompt como código. La semana que alguien cambie una palabra, es otra fila, y se mide.</p>`,
    },
    {
      id: 'entregable',
      title: 'Entregable · tu prompt',
      time: 240,
      particles: { shape: 'pages', opacity: 0.14 },
      html: `
        <div class="t-label">Entregable · sesiones/03/lab-prompts/prompts/mio.md</div>
        <h2 class="t-title" style="margin-bottom:30px">Tu prompt, con su marcador</h2>
        <div class="en">
          <ol>
            <li>Copia <span class="mono">v3.md</span> a <span class="mono">mio.md</span> y cámbialo<small>Otra regla, otros ejemplos, menos tokens: lo que quieras probar.</small></li>
            <li>Agrega una pregunta tuya al set<small>Clara o ambigua, con su respuesta verificada en DuckDB.</small></li>
            <li>Mídelo y pega la tabla al final del archivo<small>Con tu pregunta nueva: ¿qué pasó?</small></li>
            <li>Commit en tu fork<small>El hash de tu prompt queda en tu marcador.</small></li>
          </ol>
          <div>
            <div class="t-label accent" style="margin-bottom:16px">Empieza aquí</div>
<pre class="code">uv run sesiones/03/lab-prompts/score_prompt.py --prompt sesiones/03/lab-prompts/prompts/mio.md --runs 3
uv run sesiones/03/lab-prompts/compare_prompts.py</pre>
          </div>
        </div>`,
      notes: `
        <p>El entregable: su propio prompt. Copien v3 a mio.md y cámbienlo: otra regla, otros ejemplos, o el mismo resultado con menos tokens. Agreguen al set dorado una pregunta suya, con la respuesta calculada en DuckDB. Mídanlo, peguen la tabla al final del archivo y digan qué pasó con su pregunta nueva. Commit a su fork.</p>`,
    },
    {
      id: 'siguiente',
      title: 'Siguiente sesión',
      time: 120,
      particles: { shape: 'cache', opacity: 0.14 },
      html: `
        ${agentBadge('contexto', '→ Sesión 04 · RAG')}
        <div class="t-label">Sesión 04 · Introducción a RAG con LLMs para datos</div>
        <h2 class="t-title">Lo que sigue</h2>
        <div class="sg">
          <div><div class="t-label accent">El problema</div><h3>El diccionario ya no cabe</h3><p>Hoy son mil tokens. En una empresa son cientos de métricas y manuales.</p></div>
          <div><div class="t-label accent">La idea</div><h3>Recuperar definiciones</h3><p>Traer al prompt solo lo que la pregunta necesita. Definiciones, no datos.</p></div>
          <div><div class="t-label accent">La medida</div><h3>¿Trajo el documento correcto?</h3><p>Medir la recuperación antes que la respuesta.</p></div>
        </div>`,
      notes: `
        <p>Hoy el diccionario son mil tokens y cabe completo. En una empresa son cientos de métricas, manuales y tickets: no cabe, y aunque cupiera, lo pagaríamos en cada llamada. La próxima sesión es RAG: traer al prompt solo las definiciones que la pregunta necesita. Definiciones, no datos; los datos siguen viniendo de SQL. Y lo primero que vamos a medir es si trajo el documento correcto.</p>`,
    },
    {
      id: 'gracias',
      title: 'Gracias',
      time: 60,
      particles: { shape: 'knot', opacity: 0.3 },
      html: `
        <div class="g-l">
          <p class="g-line">Si la pregunta tiene dos respuestas,</p>
          <p class="g-line" style="margin-top:36px">la mejor respuesta es <em>una pregunta</em>.</p>
          <div class="t-label" style="margin-top:70px">Gracias · Carlos Haro · @h1sort</div>
        </div>
        <div class="g-qrs">
          <div class="g-qr"><div class="tile"><img src="../assets/qr-repo.svg" alt="QR del repositorio"></div><div class="url">github.com/h1sort/ai4data</div></div>
          <div class="g-qr"><div class="tile"><img src="../assets/qr-slides.svg" alt="QR de las diapositivas"></div><div class="url">h1sort.com/ai4data/03</div></div>
          <div class="g-qr"><div class="tile"><img src="../assets/qr-linkedin.svg" alt="QR LinkedIn"></div><div class="url">linkedin.com/in/h1sort</div></div>
          <div class="g-qr"><div class="tile"><img src="../assets/qr-x.svg" alt="QR X"></div><div class="url">x.com/h1sort</div></div>
        </div>`,
      notes: `<p>Si la pregunta tiene dos respuestas, la mejor respuesta es una pregunta. Gracias, nos vemos el próximo sábado.</p>`,
    },
    {
      id: 'fuentes',
      title: 'Fuentes',
      time: 30,
      particles: { shape: 'grid', opacity: 0.1 },
      html: `
        <div class="t-label">Fuentes</div>
        <h2 class="t-title" style="margin-bottom:30px">Fuentes</h2>
        <ol>
          <li><b>Números de la sesión</b>: corridas de <span class="mono">sesiones/03/lab-prompts/score_prompt.py</span> con Claude Haiku 5.5 por el endpoint compatible con OpenAI, 5 dic 2026, 12 preguntas × 3 corridas. v0–v2 de la primera tanda; v3 y el set oculto, con el schema final (<span class="mono">action</span>: sql | ask). Una segunda tanda de v0–v2, con el mismo texto que ve el modelo, dio v0 58%, v1 y v2 67%.</li>
          <li><b>Precios</b>: platform.claude.com/docs/en/about-claude/pricing (5 dic 2026): Haiku 5.5, $0.10 por millón de tokens de entrada y $0.50 de salida, para prompts de hasta 100 mil tokens.</li>
          <li><b>Caso</b>: caso/clientes.csv, caso/diccionario.md y caso/set_dorado_03.jsonl, generados y verificados por caso/generar_clientes.py.</li>
          <li><b>Sesión 02</b>: números de la sala (KV cache, decodificación restringida, tres estrategias) de las corridas en clase del 28 nov 2026.</li>
        </ol>`,
      notes: `<p>Fuentes de la sesión.</p>`,
    },
  ]);
})();
