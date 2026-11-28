# ai4data · reglas del repo

Repo público del programa "Experto en IA Agéntica para Datos". Cada sesión vive en `sesiones/NN/`; las reglas del deck y del guion de cada sesión están en su `CLAUDE.md` y `PLAN.md`.

## Idioma
- **Identificadores en inglés** desde la sesión 02: nombres de archivos y carpetas, flags de línea de comandos, funciones, llaves de JSON y nombres de herramientas que ve el modelo.
- **Lo que lee el alumno en español**: lo que imprimen los scripts, `--help`, láminas, notas del orador y READMEs.
- La sesión 01 y las piezas que comparte (`herramientas/llm.py`, `caso/`, las variables del `.env`) se quedan como están: renombrarlas rompería la sesión 01.
- Mensajes de commit en inglés.

## Labs
- Carpetas `lab-<tema>/`, scripts con nombre de verbo o de lo que hacen: `ask.py`, `score.py`, `compare.py`.
- Las mismas flags en todos los scripts: `--no-thinking`, `--model`, `--openai` / `--claude`, `--runs`, `--rows`, `--questions`, `--trace`, `--samples`, `--temperature`, `--price-in` / `--price-out`.
- Todo se corre con `uv run` desde la raíz, en una sola línea: debe funcionar en PowerShell, cmd, macOS y Linux.
- Lo que genera un lab (marcadores, resultados) va en una carpeta ignorada por git dentro del lab.

## Qué no va en el repo
- Secretos: `.env`, tokens, llaves (ni en capturas de pantalla).
- Capturas sin tapar: datos personales, URLs de cuentas, correos. Las crudas van en `sesiones/NN/references/` (ignorada); las tapadas, en `sesiones/NN/assets/`.
- Notas internas del curso: viven fuera del repo, en `AI4DATA/`.
