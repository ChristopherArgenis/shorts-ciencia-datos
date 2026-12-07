# Guía paso a paso: subir los Shorts a YouTube (privado) desde este repo

Todo es gratis: la YouTube Data API no cobra. La cuota diaria es de 10,000 unidades y cada subida cuesta ~1,600, así que alcanzan unos **6 videos al día**.

> 📷 Donde diga **[CAPTURA]** pega tu propia captura de pantalla.
> **Antes de pegarla, tapa el ID de cliente y el secreto de cliente.** Nunca subas `client_secret.json` ni `token_*.json` a GitHub: el `.gitignore` ya los bloquea.

---

## Parte 1 · Credenciales de Google (una sola vez)

### 1. Crear el proyecto
1. Entra a **console.cloud.google.com** con la cuenta dueña del canal.
2. Arriba a la izquierda, junto al logo, abre el **selector de proyectos** y elige **Proyecto nuevo** (*New project*).
3. Nombre: `shorts-uploader` (o el que quieras). Da clic en **Crear**.

**[CAPTURA 1: selector de proyectos → Proyecto nuevo]**

### 2. Activar la API de YouTube
1. Menú ☰ → **APIs y servicios** → **Biblioteca**.
2. Busca **YouTube Data API v3**, ábrela y da clic en **Habilitar**.

**[CAPTURA 2: YouTube Data API v3 → Habilitar]**

### 3. Pantalla de consentimiento OAuth
1. Menú ☰ → **APIs y servicios** → **Pantalla de consentimiento de OAuth** (en la versión nueva: **Google Auth Platform** → **Branding / Público**).
2. Tipo de usuario: **Externo**. Llena el nombre de la app (`shorts-uploader`) y tu correo de soporte.
3. En **Público** → **Usuarios de prueba**, da clic en **Agregar usuarios** y pon **tu correo** (el de la cuenta del canal).
4. Déjala en modo **Prueba**. No hace falta publicarla: con el modo de prueba, YouTube sube los videos como privados, que es justo lo que queremos.

**[CAPTURA 3: Usuarios de prueba con tu correo]**

### 4. Crear el ID de cliente
1. Menú ☰ → **APIs y servicios** → **Credenciales**.
2. **+ Crear credenciales** → **ID de cliente de OAuth**.
3. Tipo de aplicación: **App de escritorio** (*Desktop app*). Nombre: `shorts-uploader-pc`.
4. Da clic en **Crear** y luego en **Descargar JSON**.
5. Renombra el archivo a **`client_secret.json`** y guárdalo en **`tools/youtube-uploader/`**.

**[CAPTURA 4: tipo "App de escritorio" — sin mostrar el ID ni el secreto]**

### 5. Verificar el canal (para la miniatura personalizada)
Entra a **youtube.com/verify** y verifica el canal con tu teléfono. Si no lo haces, el video sube igual, pero sin la miniatura.

---

## Parte 2 · Preparar tu computadora (una sola vez)

La primera autorización abre el navegador **en la máquina donde corre el script**, así que esto se hace en **tu computadora**, no en la sesión de la nube.

```bash
git clone https://github.com/ChristopherArgenis/shorts-ciencia-datos.git
cd shorts-ciencia-datos
pip install -r tools/youtube-uploader/requirements.txt
```

Después copia `client_secret.json` a `tools/youtube-uploader/`.

---

## Parte 3 · Subir un Short

1. **Trae el video y la miniatura.** Claude te los manda en el chat. Guárdalos con su nombre en:
   - `out/<ID>.mp4` (ejemplo: `out/Ciber2-Usb.mp4`)
   - `out/miniaturas/Mini<ID>.png` (ejemplo: `out/miniaturas/MiniCiber2-Usb.png`)
2. **Revisa** lo que se va a subir. Este paso no sube nada:
   ```bash
   python tools/youtube-uploader/subir.py Ciber2-Usb
   ```
   Te muestra el título, la descripción con hashtags, las etiquetas y si existen el video y la miniatura. Todo sale de `PUBLICAR.md`.
3. **Sube** cuando estés de acuerdo:
   ```bash
   python tools/youtube-uploader/subir.py Ciber2-Usb --subir
   ```
   - La **primera vez** se abre el navegador. Elige tu canal y da clic en **Permitir**.
   - Si aparece "Google no verificó esta app", entra a **Configuración avanzada** → **Ir a shorts-uploader**. Sale porque la app es tuya y está en modo de prueba.
   - Se guarda `token_default.json` y, de ahí en adelante, ya no vuelve a preguntar.
4. Abre el enlace que imprime (**YouTube Studio**). El video queda **privado** y lo publicas tú.

**[CAPTURA 5: el video privado en YouTube Studio con su miniatura]**

Para ver todos los Shorts que hay en `PUBLICAR.md` y cuáles ya tienes renderizados:

```bash
python tools/youtube-uploader/subir.py --lista
```

---

## Parte 4 · Agregar un canal nuevo (u otro repo)

- **Otro canal, mismo proyecto de Google:** usa un perfil nuevo.
  ```bash
  python tools/youtube-uploader/subir.py <ID> --subir --profile canal2
  ```
  La primera vez te pide autorizar ese canal y guarda `token_canal2.json`. Agrega también el correo de esa cuenta como **usuario de prueba** (Parte 1, paso 3).
- **Otro repo:** copia la carpeta `tools/youtube-uploader/` con el mismo `client_secret.json`. `subir.py` lee el `PUBLICAR.md` de ese repo, con el mismo formato de entradas: Título, Miniatura, Descripción y #.

---

## Problemas comunes

| Mensaje | Qué hacer |
|---|---|
| `Falta client_secret.json` | Repite la Parte 1, paso 4, y revisa el nombre y la carpeta del archivo. |
| La miniatura falló (403) | El canal no está verificado: entra a youtube.com/verify. El video sí quedó subido. |
| `quotaExceeded` | Se acabó la cuota del día (~6 videos). Espera al día siguiente; no reintentes en bucle. |
| `access_denied` al autorizar | Tu correo no está en **Usuarios de prueba** (Parte 1, paso 3). |
