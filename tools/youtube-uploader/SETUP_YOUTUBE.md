# Configuración única para subir a YouTube

1. Instala dependencias:
   `pip install google-api-python-client google-auth-oauthlib`

2. En https://console.cloud.google.com crea un proyecto y activa **YouTube Data API v3**.

3. En "Credenciales" crea un **ID de cliente OAuth** tipo **Aplicación de escritorio**.
   Descarga el JSON y guárdalo como `client_secret.json` junto a `youtube_upload.py`.

4. En "Pantalla de consentimiento OAuth" agrega tu correo como **usuario de prueba**.

5. Corre una vez `python youtube_upload.py video.mp4 --title "Prueba"`.
   Se abre el navegador, autorizas tu canal y se guarda `token_default.json` (o `token_<perfil>.json` si usas `--profile`).
   Desde ahí es automático.

Notas:
- Todo se sube como **privado**. Lo publicas tú en YouTube Studio.
- Mientras el proyecto de Google Cloud no esté auditado, YouTube fuerza los videos a privado;
  para este flujo no importa.
- La miniatura personalizada requiere canal verificado por teléfono.
- Cada subida cuesta ~1,600 unidades de la cuota diaria de 10,000 (unos 6 videos al día).
- No subas `client_secret.json` ni `token_*.json` a GitHub. Agrégalos al `.gitignore`.
