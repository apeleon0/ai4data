// Act 4 · Ejemplos: few-shot, lab v2, lo que movió (y lo que no).
(() => {
  Deck.css(`
    #s-fewshot .fs { display: grid; grid-template-columns: 1fr 760px; gap: 64px; align-items: start; }
    #s-fewshot pre.code { font-size: 20px; white-space: pre-wrap; }
    #s-fewshot ul.bullets li { font-size: 31px; }

                
    #s-salto-v2 .cmp { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; margin-top: 40px; }
    #s-salto-v2 .cmp pre.code { font-size: 20px; white-space: pre-wrap; }
  `);

  Deck.act(4, 'Ejemplos', [
    {
      id: 'fewshot',
      title: 'Ejemplos resueltos',
      time: 300,
      particles: { shape: 'mold', opacity: 0.16 },
      html: `
        <div class="t-label">v2 · few-shot</div>
        <h2 class="t-title">Ejemplos resueltos</h2>
        <div class="fs">
          <ul class="bullets">
            <li>Preguntas con su SQL correcto, dentro del prompt. El modelo imita la forma.</li>
            <li data-step="1"><b>Nunca del set dorado.</b> Un ejemplo que es una pregunta del examen sube el número, no el sistema. Es la pregunta que el modelo "pudo haber visto" de la sesión 02, hecha en casa.</li>
            <li data-step="2"><b>Que cubran patrones:</b> un join, un filtro de fecha, un "sin IVA", un agrupado.</li>
            <li data-step="3"><b>Se pagan en cada llamada:</b> 441 tokens más.</li>
          </ul>
<pre class="code"><span class="dim">Pregunta:</span> ¿Cuántas transacciones en efectivo hicieron clientes de la región Centro en mayo de 2026?
<span class="dim">SQL:</span> SELECT COUNT(*)
  FROM transacciones t
  JOIN clientes c USING (cliente)
  WHERE c.region = 'Centro'
    AND t.metodo = 'EFECTIVO'
    AND strftime(t.fecha, '%Y-%m') = '2026-05'</pre>
        </div>`,
      notes: `
        <p>v2 agrega ejemplos resueltos: preguntas con su SQL correcto. El modelo imita la forma. Aquí uno de los cuatro: un join, un método, un filtro de mes.</p>
        <p class="dir">[Clic.]</p>
        <p>Regla número uno: nunca del set dorado. Si meto en el prompt la pregunta del examen con su respuesta, el número sube y el sistema no mejoró. Es lo que dijimos del benchmark público el sábado: preguntas que el modelo pudo haber visto al entrenar. Aquí se lo enseñaría yo.</p>
        <p class="dir">[Clic.] Que cubran patrones, no preguntas.</p>
        <p class="dir">[Clic.] Y se pagan: 441 tokens más en cada llamada. ¿Valen la pena? Se mide; esta vez lo mido yo y ustedes predicen.</p>`,
    },
    {
      id: 'salto-v2',
      title: 'v1 → v2',
      time: 300,
      particles: { shape: 'mold', opacity: 0.12 },
      html: `
        <div class="predict" data-step-hide="1"><div class="t-label accent">Antes de ver el número · al chat</div><p>Cuatro ejemplos resueltos, 441 tokens más. ¿Cuánto sube la exactitud?</p></div>
        <div class="t-label">Haiku 5.5 · 12 preguntas × 3 corridas</div>
        <h2 class="t-title">v1 → v2: la exactitud no se movió</h2>
        <div class="sx">
          <div data-step="1"><div class="t-label">Exactitud</div><div class="big">67%<span class="ar">→</span>67%</div><p>Las claras ya estaban en 100%.</p></div>
          <div data-step="2"><div class="t-label">Consenso</div><div class="big">94%<span class="ar">→</span><span class="good">97%</span></div><p>Las corridas se parecen más.</p></div>
          <div data-step="3"><div class="t-label">Latencia</div><div class="big">1.6<span class="ar">→</span>1.3 s</div><p>Consultas más cortas, menos salida.</p></div>
          <div data-step="4"><div class="t-label">Costo por 1,000</div><div class="big">$0.31<span class="ar">→</span>$0.34</div><p>Los ejemplos se pagan siempre.</p></div>
        </div>
        <div class="cmp" data-step="5">
<pre class="code"><span class="t-label">v1 · S07</span>
SELECT SUM(t.total) / 1.16 AS revenue_sin_iva
FROM transacciones t JOIN clientes c
  ON t.cliente = c.cliente
WHERE c.segmento = 'Básico'
<span class="dim">→ 231812.06896551725</span></pre>
<pre class="code"><span class="t-label">v2 · S07</span>
SELECT ROUND(SUM(t.total) / 1.16, 2)
FROM transacciones t JOIN clientes c
  USING (cliente)
WHERE c.segmento = 'Básico'
<span class="dim">→ 231812.07</span></pre>
        </div>`,
      notes: `
        <p class="dir">[Demo, no lab: correr yo en pantalla <span class="mono">score_prompt.py --prompt v2 --runs 3</span> mientras predicen. Ellos lo corren de tarea.]</p>
        <p>Predicción: cuatro ejemplos resueltos, 441 tokens más en cada llamada. ¿Cuánto sube la exactitud?</p>
        <p class="dir">[Esperar predicciones en el chat. Leer tres. Clic para ver el número.]</p>
        <p>Mis números, honestos: la exactitud no se movió. 67 y 67. Las claras ya estaban en cien.</p>
        <p class="dir">[Clic.] Lo que sí se movió: el consenso, de 94 a 97. Las corridas se parecen más.</p>
        <p class="dir">[Clic.] Un poco más rápido.</p>
        <p class="dir">[Clic.] Y tres centavos más por mil preguntas.</p>
        <p class="dir">[Clic.]</p>
        <p>Lo que hicieron los ejemplos fue darle forma: ROUND, USING, sin alias inventados. En este set eso no cambia el número; en un pipeline donde otro sistema lee el resultado, sí importa. La lección es la del curso: los ejemplos se miden, no se asumen. Si en su set no mueven nada, son tokens que pagan en cada llamada.</p>`,
    },
  ]);
})();
