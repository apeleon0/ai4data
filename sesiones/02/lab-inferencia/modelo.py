"""Carga tu modelo nanoGPT de la sesión 01 (sumas o transacciones) para los labs de inferencia."""
import json, pickle, sys
from pathlib import Path

import torch

RAIZ = Path(__file__).resolve().parents[3]
NANO = RAIZ.parent / 'nanoGPT'


def cargar(nombre, nano=NANO):
    """Devuelve (modelo, stoi, itos, carpeta_de_datos). Usa tu ckpt; si no existe, el respaldo del repo."""
    nano = Path(nano).resolve()
    if not (nano / 'model.py').exists():
        raise SystemExit(f'No encuentro nanoGPT en {nano}: debe estar junto a ai4data (AI4DATA/nanoGPT).')
    sys.path.insert(0, str(nano))
    from model import GPT, GPTConfig  # noqa: E402
    ck_path = nano / f'out-{nombre}' / 'ckpt.pt'
    if not ck_path.exists():
        ck_path = RAIZ / 'sesiones' / '01' / 'lab-nanogpt' / 'respaldo' / f'{nombre}.pt'
        print(f'(no encontré tu modelo entrenado; uso el respaldo {ck_path.name})')
    ck = torch.load(ck_path, map_location='cpu', weights_only=False)
    m = GPT(GPTConfig(**ck['model_args']))
    m.load_state_dict({k.removeprefix('_orig_mod.'): v for k, v in ck['model'].items()})
    m.eval()
    datos = nano / 'data' / nombre
    if not (datos / 'meta.pkl').exists():
        raise SystemExit(f'Falta {datos}/meta.pkl: corre primero sesiones/01/lab-nanogpt/preparar_datos.py')
    meta = pickle.load(open(datos / 'meta.pkl', 'rb'))
    return m, meta['stoi'], meta['itos'], datos


@torch.no_grad()
def probabilidades(m, ids, temperatura=1.0):
    """Distribución del siguiente carácter: logits -> (÷ temperatura) -> softmax."""
    x = torch.tensor([ids[-m.config.block_size:]])
    logits, _ = m(x)
    logits = logits[0, -1]
    if temperatura == 0:
        p = torch.zeros_like(logits); p[int(logits.argmax())] = 1.0
        return logits, p
    return logits, torch.softmax(logits / temperatura, dim=-1)
