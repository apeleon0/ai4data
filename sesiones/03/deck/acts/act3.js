// Act 3 · Contexto: lo que v0 adivinó, el diccionario, lab v1, el salto v0 → v1, pausa.
(() => {
  Deck.css(`
    #s-adivino .ad { display: grid; grid-template-columns: repeat(3, 1fr); gap: 44px; }
    #s-adivino .ad > div { border-top: 3px solid var(--fg); padding-top: 18px; }
    #s-adivino .ad .qq { font-size: 30px; line-height: 1.3; margin: 12px 0 18px; min-height: 120px; }
    #s-adivino .ad pre.code { font-size: 19px; white-space: pre-wrap; padding: 16px 18px; }
    #s-adivino .ad .res { font-size: 30px; margin-top: 18px; }

    #s-diccionario .dc { display: grid; grid-template-columns: repeat(3, 1fr); gap: 40px; }
    #s-diccionario .dc > div { border: 2px solid var(--faint); border-radius: 18px; padding: 26px 30px; }
    #s-diccionario .dc h3 { font-size: 44px; font-weight: 500; margin: 0 0 22px; }
    #s-diccionario .dc .d { font-size: 27px; line-height: 1.35; margin: 0 0 18px; }
    #s-diccionario .dc .d b { display: block; font-family: var(--mono); font-size: 20px; letter-spacing: .2em; text-transform: uppercase; color: var(--accent); margin-bottom: 4px; font-weight: 400; }

    #s-lab-v1 .lb { display: grid; grid-template-columns: minmax(0, 1fr) 560px; gap: 56px; }
    #s-lab-v1 pre.code { white-space: pre-wrap; word-break: break-all; }
    #s-lab-v1 pre.code { font-size: 22px; }
    #s-lab-v1 ul { margin: 0; padding-left: 36px; }
    #s-lab-v1 li { font-size: 29px; line-height: 1.35; margin-bottom: 16px; }

    .sx { display: grid; grid-template-columns: repeat(4, 1fr); gap: 44px; margin-top: 10px; }
    .sx > div { border-top: 3px solid var(--fg); padding-top: 18px; }
    .sx .big { font-size: 76px; margin: 10px 0 8px; white-space: nowrap; }
    .sx .big .ar { color: var(--faint); font-size: 52px; margin: 0 10px; }
    .sx p { font-size: 28px; color: var(--dim); line-height: 1.35; margin: 0; }
    .sx-note { font-size: 34px; margin-top: 70px; max-width: 1500px; line-height: 1.35; }

    .predict { position: absolute; left: var(--pad-x); top: 330px; max-width: 1500px; }
    .predict p { font-size: 64px; font-weight: 500; letter-spacing: -0.02em; line-height: 1.12; margin: 18px 0 0; }
    #s-pausa .pz { position: absolute; left: var(--pad-x); top: 50%; transform: translateY(-50%); }
    #s-pausa .pz h2 { font-size: 160px; font-weight: 500; letter-spacing: -0.04em; margin: 0; }
  `);

  Deck.act(3, 'Contexto', [
    {
      id: 'adivino',
      title: 'Lo que v0 adivinó',
      time: 300,
      particles: { shape: 'scatter', opacity: 0.14 },
      html: `
        ${agentBadge('evaluaciones', '→ Sesión 09 · errores')}
        <div class="t-label">v0 · Haiku 5.5 · 3 corridas</div>
        <h2 class="t-title">Sin diccionario, el modelo adivina</h2>
        <div class="ad">
          <div><div class="t-label">S02</div><p class="qq">Monto total con IVA del segmento Premium</p>
<pre class="code">SELECT ROUND(SUM(t.total) <span class="bad">* 1.16</span>, 2) …</pre>
            <p class="res"><span class="bad">112,750.84</span> · verdad 97,199.00<br><span class="dim" style="font-size:24px">1 de 3 corridas: no sabía que total ya trae IVA</span></p></div>
          <div data-step="1"><div class="t-label">S08</div><p class="qq">Con la definición de Marketing, ¿cuántos clientes activos hay?</p>
<pre class="code">SELECT COUNT(DISTINCT t.cliente) …</pre>
            <p class="res"><span class="bad">117</span> · verdad 90<br><span class="dim" style="font-size:24px">2 de 3: activo = compró algo. Marketing pide 3+ compras</span></p></div>
          <div data-step="2"><div class="t-label">S03</div><p class="qq">Ticket promedio con tarjeta de crédito, región Norte</p>
<pre class="code">… t.metodo ILIKE '%crédito%'
 OR t.metodo IN ('TC','TDC','TCR')</pre>
            <p class="res"><span class="good">810.09</span> · correcto<br><span class="dim" style="font-size:24px">Acertó adivinando valores que no existen</span></p></div>
        </div>`,
      notes: `
        <p>Esto es lo que v0 hizo con Haiku. S02: monto total con IVA. Una de tres veces multiplicó por 1.16: no sabía que la columna total ya trae IVA. El esquema dice que total es un decimal; no dice qué significa.</p>
        <p class="dir">[Clic.]</p>
        <p>S08: clientes activos según Marketing. Dos de tres veces contó a cualquiera que hubiera comprado: 117. Marketing dice tres compras o más: 90. El modelo no tiene forma de saber qué dijo Marketing.</p>
        <p class="dir">[Clic.]</p>
        <p>Y mi favorita, S03: acertó. Pero vean el SQL: busca 'crédito', 'TC', 'TCR'. Está adivinando valores que no existen y le atinó porque uno de sus intentos era TDC. Correcto por suerte también cuenta como correcto en el marcador; por eso leemos el SQL.</p>        <p class="dir">[La esquina: evaluaciones. Leer el SQL de las que fallan y nombrar el error es lo que en la sesión 09 se vuelve una taxonomía de errores.]</p>
      `,
    },
    {
      id: 'diccionario',
      title: 'El diccionario de datos',
      time: 240,
      particles: { shape: 'helix', opacity: 0.18 },
      html: `
        ${agentBadge('contexto', '→ Sesión 08 · modelo semántico')}
        <div class="t-label">caso/diccionario.md · lo que v1 agrega</div>
        <h2 class="t-title">El diccionario: qué significa cada cosa</h2>
        <div class="dc">
          <div><h3>Revenue</h3>
            <p class="d"><b>Finanzas</b>sin IVA: <span class="mono">SUM(total) / 1.16</span></p>
            <p class="d"><b>Comercial</b>con IVA: <span class="mono">SUM(total)</span></p></div>
          <div data-step="1"><h3>Cliente activo</h3>
            <p class="d"><b>Finanzas</b>compró en el último trimestre, abril–junio</p>
            <p class="d"><b>Marketing</b>3 o más compras en el semestre</p></div>
          <div data-step="2"><h3>Pago con tarjeta</h3>
            <p class="d"><b>Finanzas</b><span class="mono">TDC</span> y <span class="mono">TDD</span></p>
            <p class="d"><b>Riesgo</b>solo <span class="mono">TDC</span>, crédito</p></div>
        </div>
        <p class="t-small dim" style="margin-top:36px" data-step="3">Además: qué es cada columna, que <span class="mono">total</span> trae IVA, qué significa cada valor de <span class="mono">metodo</span>, y el corte de los datos (30 de junio de 2026).</p>`,
      notes: `
        <p>v1 le agrega el diccionario. Y el diccionario de nuestro caso es como los de verdad: cada área definió sus métricas. Revenue: Finanzas sin IVA, Comercial con IVA.</p>
        <p class="dir">[Clic.] Cliente activo: Finanzas, que compró en el último trimestre; Marketing, tres compras o más en el semestre.</p>
        <p class="dir">[Clic.] Pago con tarjeta: Finanzas cuenta crédito y débito; Riesgo, solo crédito. Esta es la del sábado, la del warehouse que contaba SPEI como tarjeta.</p>
        <p class="dir">[Clic.] Y lo básico: qué es cada columna, que total trae IVA, qué es TDC. Lo que v0 tuvo que adivinar.</p>        <p class="dir">[La esquina: contexto. Este diccionario es la versión casera de lo que en la sesión 08 los productos del warehouse llaman modelo semántico.]</p>
      `,
    },
    {
      id: 'lab-v1',
      title: 'Lab · v1, con diccionario',
      time: 600,
      label: 'Lab · 10 min',
      particles: { shape: 'rain', opacity: 0.12 },
      html: `
        <div class="t-label">Lab · 10 minutos</div>
        <h2 class="t-title" style="margin-bottom:28px">v1, con diccionario</h2>
        ${Timer.html(10)}
        <div class="lb">
          <div>
            <div class="t-label accent">¿Qué cambió?</div>
<pre class="code">git diff --no-index sesiones/03/lab-prompts/prompts/v0.md sesiones/03/lab-prompts/prompts/v1.md</pre>
            <div class="t-label accent" style="margin-top:30px">Corre y compara</div>
<pre class="code">uv run sesiones/03/lab-prompts/score_prompt.py --prompt v1 --trace
uv run sesiones/03/lab-prompts/compare_prompts.py</pre>
          </div>
          <ul>
            <li><b>Claras:</b> ¿subieron?</li>
            <li><b>Tokens de entrada:</b> ¿cuánto creció el prompt y cuánto cuesta?</li>
            <li><b>Ambiguas:</b> mira la columna <i>escogió en silencio</i>.</li>
          </ul>
        </div>`,
      notes: `
        <p>Segundo lab. Primero el diff: lo que cambió entre v0 y v1 son tres líneas y un hueco. Luego corren v1 y compare_prompts, que les arma la tabla.</p>
        <p>Tres cosas que mirar: si subieron las claras, cuánto creció el prompt en tokens y en dinero, y una columna nueva, escogió en silencio.</p>
        <p class="dir">[Clic en el cronómetro. Correrlo yo con --runs 3.]</p>`,
    },
    {
      id: 'salto-v1',
      title: 'v0 → v1',
      time: 300,
      counter: [null, null, null, null, 'S09 · 2 respuestas'],
      particles: { shape: 'bars', opacity: 0.16 },
      html: `
        <div class="predict" data-step-hide="1"><div class="t-label accent">Antes de ver el número · al chat</div><p>v0 dio 56% y 83% en las claras. Con el diccionario, ¿cuánto sacará v1? ¿Y en las ambiguas?</p></div>
        <div class="t-label">Haiku 5.5 · 12 preguntas × 3 corridas</div>
        <h2 class="t-title">v0 → v1: el diccionario</h2>
        <div class="sx">
          <div data-step="1"><div class="t-label">Claras</div><div class="big">83%<span class="ar">→</span><span class="good">100%</span></div><p>Las ocho preguntas claras, todas las corridas.</p></div>
          <div data-step="2"><div class="t-label">Tokens de entrada</div><div class="big">693<span class="ar">→</span>1,688</div><p>El diccionario son casi mil tokens.</p></div>
          <div data-step="3"><div class="t-label">Costo por 1,000</div><div class="big">$0.19<span class="ar">→</span>$0.31</div><p>Dólares por mil preguntas con Haiku 5.5.</p></div>
          <div data-step="4"><div class="t-label">Ambiguas</div><div class="big bad">0%</div><p>Nunca preguntó. Escogió una definición sin decirlo.</p></div>
        </div>
        <p class="sx-note" data-step="4">Y la exactitud total solo subió de 56% a 67%: las cuatro ambiguas siguen mal. <em>Más contexto no resuelve una pregunta que tiene dos respuestas.</em></p>`,
      notes: `
        <p>Antes de que vean mi número: v0 sacó 56 por ciento, 83 en las claras. Con el diccionario, ¿cuánto creen que saque v1? ¿Y en las ambiguas, va a preguntar?</p>
        <p class="dir">[Esperar predicciones en el chat. Leer tres. Clic para ver el número.]</p>
        <p>Mis números. Las claras: de 83 a 100 por ciento. El diccionario arregló exactamente lo que vimos: el IVA y Marketing.</p>
        <p class="dir">[Clic.] ¿A qué precio? El prompt pasó de 690 a 1,690 tokens de entrada.</p>
        <p class="dir">[Clic.] En dinero: de 19 a 31 centavos de dólar por mil preguntas. Con Haiku el contexto es casi gratis; con un modelo diez veces más caro, ya no tanto.</p>
        <p class="dir">[Clic.]</p>
        <p>Pero las ambiguas: cero. Ni una vez preguntó. Y fíjense en el contador abajo: la S09, tres corridas, dos respuestas distintas. Ahí vamos después de la pausa. Más contexto no resuelve una pregunta que tiene dos respuestas.</p>`,
    },
    {
      id: 'pausa',
      title: 'Pausa',
      time: 600,
      label: 'Pausa · 10 min',
      particles: { shape: 'galaxy', opacity: 0.34 },
      html: `
        <div class="pz"><div class="t-label">10 minutos</div><h2>Pausa</h2></div>
        ${Timer.html(10)}`,
      notes: `<p>Diez minutos. Si no alcanzaron a correr v1, es buen momento.</p><p class="dir">[Clic en el cronómetro.]</p>`,
    },
  ]);
})();
