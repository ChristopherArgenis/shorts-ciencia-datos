# youtube-uploader

Sube videos (Shorts o normales) a YouTube **en privado**, con miniatura, desde la terminal o desde una sesión de Claude Code. Tú los publicas después en YouTube Studio.

## Qué incluye

| Archivo | Para qué |
|---|---|
| `youtube_upload.py` | El script de subida |
| `SETUP_YOUTUBE.md` | Configuración única de credenciales de Google |
| `INSTRUCCIONES_CLAUDE_CODE.md` | Qué debe hacer Claude Code al recibir este paquete |
| `requirements.txt` | Dependencias |
| `gitignore.txt` | Líneas para tu `.gitignore` |

## Inicio rápido

```bash
pip install -r requirements.txt
# coloca client_secret.json junto al script (ver SETUP_YOUTUBE.md)
python youtube_upload.py short.mp4 --title "Mi short" \
    --description-file desc.txt --thumbnail mini.png --tags python datos
```

La primera vez abre el navegador para autorizar tu canal. Después es automático.

## Opciones

- `--profile NOMBRE`: un token por canal. Con el mismo `client_secret.json` puedes manejar varios canales (`--profile canal2`).
- `--publish-at "2026-12-10T09:00:00-08:00"`: opcional. YouTube sí permite programar un video que sube como privado: queda privado y se vuelve público solo a esa hora. Si no lo pones, queda privado hasta que lo publiques tú.
- `--category`: 27 Educación, 28 Ciencia y tecnología.
- `--made-for-kids`: marca el video como para niños.

## Reutilizarlo en otro repo o canal

1. Copia esta carpeta al repo nuevo.
2. Mismo `client_secret.json` (o uno nuevo si usas otro proyecto de Google).
3. Un perfil nuevo por canal: la primera vez te pide autorizar ese canal.

## Límites a tener presentes

- Miniatura personalizada: el canal debe estar verificado por teléfono.
- Cuota gratuita: 10,000 unidades al día, una subida cuesta ~1,600 (unos 6 videos al día).
- Proyectos de Google Cloud sin auditar: YouTube fuerza los videos a privado. Para este flujo no estorba.
- Nunca subas `client_secret.json` ni `token_*.json` a GitHub.
