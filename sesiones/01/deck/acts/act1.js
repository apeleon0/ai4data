// Act 2 · nanoGPT: entrenamos un modelo diminuto con sumas y con transacciones.
// Every number here comes from lab-nanogpt/ (run of 21 Nov 2026, see PLAN.md §3).
(() => {
  // Val loss of the sums run, every 250 iterations (train-sumas log).
  const LOSS = [[0, 2.666], [250, 1.5746], [500, 1.5337], [750, 1.4673], [1000, 1.4142], [1250, 1.2717], [1500, 1.1654],
    [1750, 1.154], [2000, 1.1055], [2250, 1.0862], [2500, 1.078], [2750, 1.0746], [3000, 1.0703]];
  const X0 = 0, X1 = 1040, Y0 = 0, Y1 = 520, LMIN = 0.8, LMAX = 2.8;
  const px = (s) => X0 + (s / 3000) * (X1 - X0);
  const py = (l) => Y0 + ((LMAX - l) / (LMAX - LMIN)) * (Y1 - Y0);
  const path = LOSS.map(([s, l], i) => `${i ? 'L' : 'M'}${px(s).toFixed(1)} ${py(l).toFixed(1)}`).join(' ');

  // Transactions: lab-nanogpt/evaluar_transacciones.py, 300 rows (run of 28 Nov 2026, after fixing the eval).
  // Erratum: the 21 Nov run (74.0%) cut the context every 200 characters, stitching ~1 row in 4 from two halves.
  const TX = {
    n: 300,
    reglas: [['Forma: 7 columnas', '99.7%'], ['El cliente existe', '99.3%'], ['El método existe', '99.7%'],
      ['La fecha existe', '99.7%'], ['El comercio existe', '99.7%'], ['total = cantidad × precio', '98.0%']],
    todas: '97.7%',
    malas: [
      ['2026-06-11,CLI-0060,Panadería La Espiga,TDC,4,63.00,292.00', '4 × 63.00 = 252.00'],
      ['2026-02-16,CLI-0270,Abarrotes La Esperanza,SPEI,4,120.50,582.00', '4 × 120.50 = 482.00'],
      ['2026-02-25,CLI-0237,Óptica Visión Clara,SPEI,4,3225.00,13090.00', '4 × 3,225.00 = 12,900.00'],
      ['2026-01-23,CLI-0000,Taller Mecánico Ruiz,EFECTIVO,3,2277.50,6832.50', 'el cliente CLI-0000 no existe'],
    ],
  };

  // "+" made of particles while the model learns to add.
  Particles.define('s1-plus', (u, t) => {
    const arm = u.i % 2, v = u.g(1) * 150, w = u.g(2) * 16;
    const [x, y] = arm ? [v, w] : [w, v];
    return [1500 + x + Math.sin(t * 0.7 + u.r(3) * 6.28) * 3, 470 + y + Math.cos(t * 0.6 + u.r(4) * 6.28) * 3];
  });

  Deck.css(`
    #s-nanogpt .n-l { position: absolute; left: var(--pad-x); top: 120px; width: 980px; }
    #s-nanogpt .n-files { position: absolute; left: 1220px; top: 200px; width: 580px; }
    #s-nanogpt .n-file { border: var(--stroke) solid var(--faint); border-radius: 16px; padding: 24px 28px; margin-bottom: 28px; background: rgba(0,0,0,.75); }
    #s-nanogpt .n-file .f { font-family: var(--mono); font-size: 36px; }
    #s-nanogpt .n-file .d { font-size: 28px; color: var(--dim); margin-top: 8px; }
    #s-nanogpt .n-note { margin-top: 40px; font-size: 28px; color: var(--faint); max-width: 900px; line-height: 1.35; }

    #s-experimento .e-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 64px; margin-top: 10px; }
    #s-experimento .e-c h3 { font-size: 48px; font-weight: 500; margin: 14px 0 22px; letter-spacing: -0.02em; }
    #s-experimento pre.code { font-size: 25px; line-height: 1.5; color: var(--dim); }
    #s-experimento .e-c p { font-size: 29px; color: var(--dim); line-height: 1.35; margin: 22px 0 0; }

    #s-apuesta .ap { display: grid; grid-template-columns: repeat(3, 1fr); gap: 40px; margin-top: 40px; }
    #s-apuesta .ap > div { border: var(--stroke) solid var(--faint); border-radius: 18px; padding: 30px 34px 36px; }
    #s-apuesta .ap .k { font-family: var(--mono); font-size: 24px; letter-spacing: 0.18em; text-transform: uppercase; color: var(--accent); }
    #s-apuesta .ap .eg { font-family: var(--mono); font-size: 44px; margin: 22px 0 14px; }
    #s-apuesta .ap .d { font-size: 28px; color: var(--dim); line-height: 1.3; min-height: 76px; }
    #s-apuesta .ap .q { font-size: 110px; font-weight: 500; color: var(--faint); margin-top: 18px; letter-spacing: -0.03em; }

    #s-lab-nanogpt .lb { display: grid; grid-template-columns: 1.3fr 1fr; gap: 56px; }
    #s-preparar .pp { display: grid; grid-template-columns: 1.15fr 1fr; gap: 56px; align-items: start; }
    #s-preparar .pp pre.code { font-size: 28px; }
    #s-preparar .tree { font-size: 30px; line-height: 1.5; margin: 14px 0 26px; white-space: pre; }
    #s-lab-nanogpt pre.code { font-size: 23px; line-height: 1.55; }
    #s-lab-nanogpt pre.code .c { color: var(--faint); }
    #s-lab-nanogpt .lb-r .t-small { color: var(--dim); }
    #s-lab-nanogpt .lb-r .big { font-size: 80px; font-weight: 500; letter-spacing: -0.03em; line-height: 1; margin: 10px 0 6px; }
    #s-lab-nanogpt .lb-m { border-top: 3px solid var(--fg); padding-top: 18px; margin-bottom: 30px; }

    #s-perdida .p-chart { position: absolute; left: 230px; top: 250px; }
    #s-perdida .p-r { position: absolute; left: 1330px; top: 260px; width: 480px; }
    #s-perdida .p-r .big { white-space: nowrap; font-size: 80px; font-weight: 500; letter-spacing: -0.03em; line-height: 1; }
    #s-perdida .p-r p { font-size: 30px; color: var(--dim); line-height: 1.35; }
    #s-perdida .p-why { position: absolute; left: var(--pad-x); right: var(--pad-x); top: 860px; font-size: 32px; }

    #s-sumas .su { display: grid; grid-template-columns: repeat(3, 1fr); gap: 40px; margin-top: 16px; }
    #s-sumas .su > div { border-top: 3px solid var(--fg); padding-top: 22px; }
    #s-sumas .su .k { font-family: var(--mono); font-size: 22px; letter-spacing: 0.18em; text-transform: uppercase; color: var(--dim); }
    #s-sumas .su .big { font-size: 150px; font-weight: 500; letter-spacing: -0.04em; line-height: 1; margin: 18px 0 8px; }
    #s-sumas .su .d { font-size: 28px; color: var(--dim); }
    #s-sumas .su .eg { font-family: var(--mono); font-size: 30px; margin-top: 18px; }
    #s-sumas .su-num { margin-top: 54px; font-size: 44px; font-weight: 500; letter-spacing: -0.01em; }

    #s-filas .fi { display: grid; grid-template-columns: 560px 1fr; gap: 70px; }
    #s-filas .pipe { display: flex; align-items: center; gap: 18px; margin: 6px 0 22px; flex-wrap: wrap; }
    #s-filas .pipe span { font-size: 26px; border: 2px solid var(--faint); border-radius: 999px; padding: 8px 22px; }
    #s-filas .pipe span.acc { border-color: var(--accent); color: var(--accent); }
    #s-filas .pipe i { font-style: normal; color: var(--faint); font-size: 30px; }
    #s-filas .fi-m { list-style: none; padding: 0; margin: 0; }
    #s-filas .fi-m li { display: flex; justify-content: space-between; padding: 14px 0; border-top: 2px solid var(--hair); font-size: 30px; }
    #s-filas .fi-m li .v { font-family: var(--mono); }
    #s-filas .fi-m li.all { border-top: 3px solid var(--accent); font-weight: 500; }
    #s-filas pre.code { font-size: 22px; line-height: 1.6; }
    #s-filas .why { font-family: var(--mono); font-size: 21px; color: var(--bad); display: block; }

    #s-leccion .le { font-size: 92px; font-weight: 500; letter-spacing: -0.03em; line-height: 1.05; max-width: 1560px; margin: 0; }
    #s-leccion .le-sub { font-size: 40px; color: var(--dim); margin-top: 48px; max-width: 1450px; line-height: 1.3; }

    #s-pausa .pa { font-size: 220px; font-weight: 500; letter-spacing: -0.05em; line-height: 1; margin: 0; }
  `);

  Deck.act(2, 'nanoGPT', [
    {
      id: 'nanogpt',
      title: 'nanoGPT',
      time: 180,
      particles: { shape: 'grid', opacity: 0.14 },
      html: `
        <div class="n-l">
          <div class="t-label">Andrej Karpathy · github.com/karpathy/nanoGPT</div>
          <h2 class="t-title" style="margin-top:18px">Un GPT completo que cabe en dos archivos</h2>
          <p class="t-sub" style="font-size:38px">La misma idea que los modelos grandes: predecir lo que sigue. En miniatura: entrena en tu laptop en minutos.</p>
          <p class="n-note">Desde noviembre de 2025 Karpathy recomienda su sucesor, nanochat. Usamos nanoGPT porque es el más chico que entrena en clase, en CPU.</p>
        </div>
        <div class="n-files">
          <div class="n-file" data-step="1"><div class="f">model.py</div><div class="d">~300 líneas · el transformer</div></div>
          <div class="n-file" data-step="2"><div class="f">train.py</div><div class="d">~300 líneas · el ciclo de entrenamiento</div></div>
          <div class="n-file" data-step="3"><div class="f accent">0.79 M</div><div class="d">parámetros en nuestro modelo de sumas</div></div>
        </div>`,
      notes: `
        <p>nanoGPT es un proyecto de Andrej Karpathy: un GPT completo en dos archivos. La misma idea que los modelos grandes, predecir lo que sigue, pero diminuto.</p>
        <p class="dir">[Clic, clic.]</p>
        <p>model.py es el transformer, unas trescientas líneas. train.py es el ciclo de entrenamiento, otras trescientas. Les recomiendo leerlos completos esta semana; se leen en una tarde.</p>
        <p class="dir">[Clic.]</p>
        <p>Nuestro modelo de sumas tiene 790 mil parámetros. Un modelo abierto grande, como el que vamos a ver en un rato, tiene 235 mil millones. Honestidad: Karpathy ya recomienda su sucesor, nanochat. Usamos nanoGPT porque es el más chico que entrena aquí, en CPU, mientras platicamos. Esto es lo que vamos a entrenar.</p>`,
    },
    {
      id: 'experimento',
      title: 'Dos datasets',
      time: 180,
      particles: { shape: 'split', opacity: 0.16 },
      html: `
        <div class="t-label">El experimento</div>
        <h2 class="t-title">Dos modelos, dos datasets generados para el curso</h2>
        <div class="e-cols">
          <div class="e-c">
            <div class="t-label accent">Modelo 1 · Sumas</div>
            <h3>a + b, entre 0 y 99</h3>
<pre class="code">23+45=68
7+90=97
61+58=119</pre>
            <p>8,000 pares para entrenar. 2,000 pares <strong>escondidos</strong>: nunca los ve.</p>
          </div>
          <div class="e-c" data-step="1">
            <div class="t-label accent">Modelo 2 · Transacciones</div>
            <h3>Filas de un comercio ficticio</h3>
<pre class="code">2026-01-31,CLI-0164,Tortillería Lupita,
  TDC,2,58.00,116.00</pre>
            <p>13,000 filas. Reglas verificables: el cliente existe, la fecha es válida, total = cantidad × precio.</p>
          </div>
        </div>`,
      notes: `
        <p>Dos datasets, los dos generados para el curso con semilla fija: todos entrenan exactamente con los mismos datos.</p>
        <p>El primero son sumas: a más b, con números entre cero y 99. Hay diez mil pares posibles. Entrenamos con ocho mil y escondemos dos mil que el modelo nunca va a ver.</p>
        <p class="dir">[Clic.]</p>
        <p>El segundo son filas de transacciones de un comercio ficticio: fecha, cliente, comercio, método de pago, cantidad, precio y total. Lo importante: estas filas tienen reglas que podemos verificar. El cliente existe, la fecha es válida, el total es cantidad por precio. Antes de entrenar, una apuesta.</p>`,
    },
    {
      id: 'apuesta',
      title: 'La apuesta',
      time: 180,
      particles: { shape: 's1-plus', opacity: 0.35 },
      html: `
        <div class="t-label">Antes de entrenar · apuesten</div>
        <h2 class="t-title">¿Qué porcentaje de sumas acierta?</h2>
        <div class="ap">
          <div><div class="k">Vistas</div><div class="eg">23+45=</div><div class="d">Pares que sí estuvieron en el entrenamiento</div><div class="q">¿%?</div></div>
          <div data-step="1"><div class="k">Escondidas</div><div class="eg">74+96=</div><div class="d">Mismo rango, combinación que nunca vio</div><div class="q">¿%?</div></div>
          <div data-step="2"><div class="k">3 cifras</div><div class="eg">359+481=</div><div class="d">Números más grandes que todo lo que vio</div><div class="q">¿%?</div></div>
        </div>`,
      notes: `
        <p>Antes de entrenar, apuesten. Escríbanlo en el chat, un número por columna.</p>
        <p>Primero: sumas que sí vio durante el entrenamiento. ¿Qué porcentaje acierta?</p>
        <p class="dir">[Clic.]</p>
        <p>Segundo: sumas del mismo rango, cero a 99, pero combinaciones que nunca vio.</p>
        <p class="dir">[Clic.]</p>
        <p>Tercero: sumas de tres cifras. Nunca vio un número mayor a 198.</p>
        <p class="dir">[Leer tres o cuatro apuestas del chat en voz alta. Volvemos a ellas al ver los resultados.]</p>
        <p>Ahora sí, a entrenar.</p>`,
    },
    {
      id: 'preparar',
      title: 'Prepara tu carpeta',
      time: 300,
      label: 'Lab · preparación',
      particles: { shape: 'swarm', opacity: 0.12 },
      html: `
        <div class="t-label">Antes del lab · una sola vez</div>
        <h2 class="t-title" style="margin-bottom:32px">Prepara tu carpeta</h2>
        ${Timer.html(5)}
        <div class="pp">
<pre class="code">mkdir AI4DATA
cd AI4DATA
git clone https://github.com/h1sort/ai4data
git clone https://github.com/karpathy/nanoGPT
cd ai4data
uv sync</pre>
          <div class="pp-r">
            <div class="t-label accent">Así debe quedar</div>
<pre class="tree mono">AI4DATA/
├── ai4data/    ← aquí corres todo
└── nanoGPT/</pre>
            <div class="t-small"><span class="mono accent">uv sync</span> instala Python 3.14 y PyTorch. Tarda unos minutos la primera vez.</div>
            <div class="t-small" style="margin-top:18px">¿Sin uv o git? docs.astral.sh/uv · git-scm.com</div>
          </div>
        </div>`,
      notes: `
        <p>Antes de entrenar, todos con la misma carpeta. Creen una carpeta AI4DATA, entren, y clonen ahí los dos repos: el del curso y nanoGPT de Karpathy. Tienen que quedar lado a lado, porque nuestros scripts buscan nanoGPT junto a ai4data.</p>
        <p>Luego entran a ai4data y corren uv sync. Eso instala Python 3.14 y PyTorch dentro del proyecto; no toca nada más de su computadora. Funciona igual en Windows, Mac o Linux.</p>
        <p class="dir">[Botón Copiar en el bloque. Clic en el cronómetro. Errores comunes: no tener git o uv instalados (mandarlos a las ligas); clonar nanoGPT dentro de ai4data en vez de al lado; correr uv sync fuera de ai4data.]</p>
        <p>Con eso, a entrenar.</p>`,
    },
    {
      id: 'lab-nanogpt',
      title: 'Lab · nanoGPT',
      time: 1680,
      label: 'Lab · 25 min',
      particles: { shape: 'swarm', opacity: 0.14 },
      html: `
        <div class="t-label">Lab · 25 minutos</div>
        <h2 class="t-title" style="margin-bottom:32px">Dos modelos: entrena e inferencia</h2>
        ${Timer.html(25)}
        <div class="lb">
<pre class="code"><span class="c"># desde AI4DATA/ai4data (lámina anterior)</span>
uv run sesiones/01/lab-nanogpt/preparar_datos.py

<span class="c"># modelo 1 · sumas</span>
uv run sesiones/01/lab-nanogpt/entrenar.py sumas
uv run sesiones/01/lab-nanogpt/evaluar_sumas.py

<span class="c"># modelo 2 · transacciones</span>
uv run sesiones/01/lab-nanogpt/entrenar.py transacciones
uv run sesiones/01/lab-nanogpt/evaluar_transacciones.py</pre>
          <div class="lb-r">
            <div class="lb-m"><div class="t-label accent">Modelo 1 · sumas</div><div class="big">~4 min</div><div class="t-small">entrenar en una CPU de 2 núcleos</div></div>
            <div class="lb-m"><div class="t-label accent">Modelo 2 · transacciones</div><div class="big">~9 min</div><div class="t-small">déjalo corriendo mientras vemos el modelo 1</div></div>
            <div class="t-small" style="margin-top:22px">¿Laptop lenta? <span class="mono accent">usar_respaldo.py</span> copia pesos ya entrenados.</div>
          </div>
        </div>`,
      notes: `
        <p class="dir">[Dejar esta lámina fija durante el lab. Poner un cronómetro de 25 minutos a la vista.]</p>
        <p>Vamos a entrenar dos modelos distintos, uno por dataset. Todo se corre desde la carpeta del repo con uv, igual en Windows, Mac o Linux. Preparar los datos toma un segundo.</p>
        <p>Modelo uno, sumas: entrenarlo me tomó cuatro minutos en una máquina de dos núcleos. Al terminar, el script de evaluación hace inferencia: le pide al modelo que conteste sumas y cuenta cuántas acierta.</p>
        <p>Modelo dos, transacciones: tarda unos nueve minutos. Arránquenlo en cuanto termine el uno y déjenlo corriendo mientras vemos resultados. Su evaluación le pide trescientas filas nuevas y las revisa con código.</p>
        <p class="dir">[Clic en el cronómetro para iniciarlo. Errores comunes: correr los comandos fuera de AI4DATA/ai4data; nanoGPT clonado en otra carpeta; si alguien no alcanza, usar_respaldo.py.]</p>
        <p class="dir">[Al minuto 20, avisar. Al 25, volver a la lámina.]</p>
        <p>Veamos qué pasó mientras entrenaba.</p>`,
    },
    {
      id: 'perdida',
      title: 'La curva de pérdida',
      time: 180,
      particles: { shape: 'scatter', opacity: 0.12 },
      html: `
        <div class="t-label">Qué pasó mientras entrenaba · sumas</div>
        <h2 class="t-title">La pérdida baja… y se detiene</h2>
        <svg class="p-chart" width="${X1}" height="${Y1 + 60}" viewBox="-20 -10 ${X1 + 40} ${Y1 + 70}">
          <line class="ln-hair" x1="0" y1="${Y1}" x2="${X1}" y2="${Y1}"/>
          <line class="ln-hair" x1="0" y1="0" x2="0" y2="${Y1}"/>
          ${[1.0, 1.5, 2.0, 2.5].map((l) => `<line class="ln-hair" x1="0" y1="${py(l)}" x2="${X1}" y2="${py(l)}" stroke-dasharray="4 8"/><text class="lbl" x="-14" y="${py(l) + 8}" text-anchor="end">${l.toFixed(1)}</text>`).join('')}
          ${[0, 1000, 2000, 3000].map((s) => `<text class="lbl" x="${px(s)}" y="${Y1 + 44}" text-anchor="middle">${s}</text>`).join('')}
          <path class="ln-acc draw" pathLength="1" d="${path}"/>
          <circle class="fill-acc" cx="${px(3000)}" cy="${py(1.0703)}" r="8"/>
        </svg>
        <div class="p-r">
          <div class="t-label">Pérdida de validación</div>
          <div class="big">2.67 <span class="faint">→</span> <span class="accent">1.07</span></div>
          <p>en 3,000 iteraciones. La línea es la corrida real.</p>
        </div>
        <div class="p-why" data-step="1">¿Por qué no llega a cero? Porque <em>a</em> y <em>b</em> son al azar: solo lo que va después del <span class="mono">=</span> se puede predecir.</div>`,
      notes: `
        <p>Esta es la curva real de mi corrida. La pérdida mide qué tan sorprendido está el modelo con el siguiente carácter. Empieza en 2.67, que es básicamente adivinar al azar entre trece caracteres, y baja hasta 1.07.</p>
        <p class="dir">[Clic.]</p>
        <p>Pregunta para la sala: ¿por qué no llega a cero? Porque la mayor parte de cada línea es impredecible. Los números a y b los generamos al azar; ningún modelo puede adivinarlos. Solo lo que va después del signo igual es predecible. La curva se aplana justo ahí. Entonces, ¿aprendió a sumar?</p>`,
    },
    {
      id: 'sumas',
      title: '92.8 · 92.0 · 0.0',
      time: 360,
      particles: { shape: 'two', opacity: 0.12 },
      html: `
        <div class="t-label">Modelo 1 · sumas · inferencia con 500 sumas por grupo</div>
        <h2 class="t-title">¿Aprendió a sumar?</h2>
        <div class="su">
          <div><div class="k">Vistas</div><div class="big">92.8%</div><div class="d">pares del entrenamiento</div><div class="eg">16+70=<span class="bad">76</span></div></div>
          <div data-step="1"><div class="k">Escondidas</div><div class="big">92.0%</div><div class="d">mismo rango, nunca vistas</div><div class="eg">74+96=<span class="bad">160</span></div></div>
          <div data-step="2"><div class="k">3 cifras</div><div class="big bad">0.0%</div><div class="d">fuera de lo que vio</div><div class="eg">359+481=<span class="bad">129</span></div></div>
        </div>
        <div class="su-num" data-step="3">Y en los tres grupos, <em>el 100% de las veces contesta con un número</em>.</div>`,
      notes: `
        <p>Resultados. Sumas que vio: 92.8 por ciento. El error típico es el acarreo: dieciséis más setenta, setenta y seis. Se le olvidó llevar uno.</p>
        <p class="dir">[Clic.]</p>
        <p>Sumas escondidas, que nunca vio: 92.0. Casi igual. O sea, no memorizó; sí aprendió algo del patrón. Comparen con sus apuestas.</p>
        <p class="dir">[Clic.]</p>
        <p>Tres cifras: cero. Ni una.</p>
        <p class="dir">[Clic.]</p>
        <p>Y esto es lo que quiero que se lleven: en los tres grupos, el cien por ciento de las veces contestó con un número. Nunca dijo "no sé". Dentro de lo que vio, se equivoca una de cada trece veces. Fuera de eso, siempre se equivoca, y con la misma seguridad. ¿Y las filas?</p>`,
    },
    {
      id: 'filas',
      title: 'Filas inventadas',
      time: 360,
      particles: { shape: 'grid', opacity: 0.12 },
      html: () => `
        <div class="t-label">Modelo 2 · transacciones</div>
        <div class="pipe"><span>Entrenamos con 13,000 filas</span><i>→</i><span>Inferencia: le pedimos ${TX.n} filas nuevas</span><i>→</i><span class="acc">Revisamos cada una con código</span></div>
        <h2 class="t-title">Se ven bien. ¿Pasan las reglas del negocio?</h2>
        <div class="fi">
          <ul class="fi-m">
            ${TX.reglas.map(([k, v]) => `<li><span>${k}</span><span class="v">${v}</span></li>`).join('')}
            <li class="all" data-step="1"><span>Pasa todas</span><span class="v accent">${TX.todas}</span></li>
          </ul>
          <div data-step="2">
            <div class="t-label" style="margin-bottom:16px">Se ven bien y no lo están</div>
<pre class="code">${TX.malas.map(([f, why]) => `${f}\n<span class="why">↳ ${why}</span>`).join('\n')}</pre>
          </div>
        </div>`,
      notes: `
        <p>Ahora el segundo modelo, el de transacciones. Es otro modelo, entrenado con trece mil filas. Una vez entrenado, hicimos inferencia: le pedimos trescientas filas nuevas, que nunca existieron, y revisamos cada una con código contra el catálogo y las reglas del negocio.</p>
        <p class="dir">[Leer la tabla de arriba abajo.]</p>
        <p>Casi todas las filas tienen la forma correcta, y el cliente, el comercio, el método y la fecha existen: aprendió el catálogo.</p>
        <p class="dir">[Clic.]</p>
        <p>Si pedimos que pase todas las reglas a la vez, queda el 97.7 por ciento. Lo que falla es la aritmética: total igual a cantidad por precio. Igual que en las sumas.</p>
        <p class="dir">[Clic.]</p>
        <p>Y lo peligroso es cómo se ven. Cuatro por 63 da 252, no 292. Cuatro por 120.50 da 482, no 582. Y de vez en cuando, un cliente CLI-0000 que no existe. Si ven esto en un CSV de mil renglones, no les llama la atención.</p>
        <p class="dir">[Fe de erratas: en clase dijimos 74%. El script de evaluación cortaba el contexto cada 200 caracteres y cosía filas de dos mitades; corregido el 28 de nov.]</p>`,
    },
    {
      id: 'leccion',
      title: 'La lección',
      time: 180,
      class: 'middle',
      particles: { shape: 'converge', opacity: 0.3 },
      html: `
        <h2 class="le">Aprendió cómo <em>se ven</em> los datos. No qué es <em>verdad</em>.</h2>
        <p class="le-sub" data-step="1">Un modelo de frontera es esto mismo con más datos, más parámetros y más ajuste. Se equivoca mucho menos. Pero sigue sin decir "no sé" por su cuenta: eso se lo damos nosotros, con herramientas, contexto y evaluaciones.</p>`,
      notes: `
        <p>Esta es la lección de la primera hora: el modelo aprendió cómo se ven los datos. No aprendió qué es verdad.</p>
        <p class="dir">[Clic.]</p>
        <p>Un modelo de frontera, el que usan en su trabajo, es esto mismo con muchísimos más datos, parámetros y ajuste. Suma muchísimo mejor que el nuestro. Pero el objetivo con el que se entrenó es el mismo: producir lo que se ve plausible. Decir "no sé", verificar el total o llamar a una calculadora no viene de fábrica: eso lo construimos nosotros, y es exactamente de lo que trata el resto del programa.</p>
        <p>Diez minutos de pausa.</p>`,
    },
    {
      id: 'pausa',
      title: 'Pausa',
      time: 600,
      class: 'center',
      label: 'Pausa',
      particles: { shape: 'ring', opacity: 0.3 },
      html: `${Timer.html(10)}<h2 class="pa">10 min</h2><p class="t-sub" style="margin-top:36px">Si tu modelo de transacciones sigue entrenando, déjalo.</p>`,
      notes: `<p class="dir">[Cronómetro de 10 minutos. Al volver: tokens.]</p>`,
    },
  ]);

})();
