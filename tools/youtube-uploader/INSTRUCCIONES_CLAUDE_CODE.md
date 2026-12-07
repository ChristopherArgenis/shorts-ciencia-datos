# Instrucciones para Claude Code

Este paquete sube videos a YouTube como privados, con miniatura. El usuario (Argenis) quiere ver los videos en esta sesión, pedir cambios, y que al final se suban solos. Él los publica después.

## Objetivo

1. Integrar `youtube_upload.py` en el repo de shorts (por ejemplo en `tools/youtube-uploader/`).
2. Dejar el flujo "generar video + miniatura → subir en privado" como un solo paso.
3. Dejar una guía ilustrada para repetirlo en otro repo o canal.

## Pasos

1. **Copiar** la carpeta al repo y agregar al `.gitignore` las líneas de `gitignore.txt`. Verificar con `git status` que `client_secret.json` y `token_*.json` no queden rastreados.
2. **Instalar** dependencias: `pip install -r requirements.txt`.
3. **Credenciales de Google** (las hace el usuario, tú lo guías):
   - Sigue `SETUP_YOUTUBE.md`. Explica cada paso antes de pedirle que lo haga y espera a que confirme.
   - No pidas ni leas el contenido de `client_secret.json` ni de los tokens. Solo confirma que el archivo existe.
4. **Primera subida de prueba**: con un video corto, `--title "Prueba"`. Confirma que quedó privado y con miniatura en YouTube Studio.
5. **Integrar al flujo de shorts**: busca dónde el repo genera el video final y la miniatura, y agrega un comando o script (por ejemplo `subir.sh` o una función) que reciba: video, miniatura, título, descripción y tags, y llame a `youtube_upload.py`. Antes de subir, muestra al usuario título, descripción, tags y miniatura, y espera su visto bueno ("yo nomás lo tengo que aceptar").
6. **Registrar el flujo en el `CLAUDE.md` del repo**, con algo como:
   > Para subir un short: genera video y miniatura, muéstrale título/descripción/tags al usuario, y tras su aprobación ejecuta `python tools/youtube-uploader/youtube_upload.py <video> --title ... --thumbnail ...`. Siempre se sube privado. No publiques ni programes sin que lo pida.
7. **Guía ilustrada** (`GUIA_ILUSTRADA.md`): un instructivo paso a paso de las credenciales de Google con capturas o frames de cada pantalla.
   - Si tienes un navegador disponible, abre Google Cloud Console y toma las capturas de cada paso. No captures pantallas que muestren secretos (ID de cliente, secreto de cliente, tokens): tápalos o no las incluyas.
   - Si no puedes capturar pantallas, deja en la guía el nombre exacto de cada pantalla y botón, y marca los espacios donde el usuario pegará sus propias capturas.
   - Debe servir para otro repo o para otro canal: incluye la sección "agregar un canal nuevo" (`--profile`).

## Reglas

- Todo se sube como privado. No cambies a público ni agregues `--publish-at` salvo que el usuario lo pida expresamente.
- No imprimas ni registres credenciales ni tokens.
- Si la miniatura falla por canal no verificado, dilo claro y deja el video subido.
- Si la cuota diaria se agota (error `quotaExceeded`), avisa y no reintentes en bucle.
