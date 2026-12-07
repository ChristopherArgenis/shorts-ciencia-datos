#!/usr/bin/env python3
"""Sube un video a YouTube como PRIVADO, con miniatura. Tú lo publicas después en YouTube Studio.

Uso básico:
    python youtube_upload.py video.mp4 --title "Título" --description-file desc.txt \
        --thumbnail miniatura.png --tags ciencia datos python

Varios canales (una autorización por canal, mismo client_secret.json):
    python youtube_upload.py video.mp4 --title "..." --profile canal2

Programar (opcional, el video queda privado hasta esa fecha y luego se publica solo):
    python youtube_upload.py video.mp4 --title "..." --publish-at "2026-12-10T09:00:00-08:00"

Primera vez por canal: abre el navegador para autorizar y guarda token_<perfil>.json.
Requiere client_secret.json (OAuth de Google Cloud, tipo "Aplicación de escritorio").
"""
import argparse
import sys
from datetime import datetime, timezone
from pathlib import Path

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError
from googleapiclient.http import MediaFileUpload

SCOPES = ["https://www.googleapis.com/auth/youtube.upload"]
HERE = Path(__file__).resolve().parent
CLIENT_SECRET = HERE / "client_secret.json"


def token_path(profile):
    return HERE / f"token_{profile}.json"


def get_service(profile):
    token = token_path(profile)
    creds = None
    if token.exists():
        creds = Credentials.from_authorized_user_file(str(token), SCOPES)
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            if not CLIENT_SECRET.exists():
                sys.exit(f"Falta {CLIENT_SECRET}. Mira SETUP_YOUTUBE.md, paso 3.")
            flow = InstalledAppFlow.from_client_secrets_file(str(CLIENT_SECRET), SCOPES)
            print(f"Autoriza el canal para el perfil '{profile}' en el navegador...")
            creds = flow.run_local_server(port=0)
        token.write_text(creds.to_json())
        token.chmod(0o600)
    return build("youtube", "v3", credentials=creds)


def parse_publish_at(value):
    dt = datetime.fromisoformat(value)
    if dt.tzinfo is None:
        sys.exit("--publish-at necesita zona horaria, ej. 2026-12-10T09:00:00-08:00")
    if dt <= datetime.now(timezone.utc):
        sys.exit("--publish-at debe ser una fecha futura.")
    return dt.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")


def upload(service, video, title, description, tags, category, thumbnail, made_for_kids, publish_at):
    status_body = {
        "privacyStatus": "private",  # siempre privado; lo publicas tú (o se programa)
        "selfDeclaredMadeForKids": made_for_kids,
    }
    if publish_at:
        status_body["publishAt"] = publish_at  # YouTube lo vuelve público a esa hora

    body = {
        "snippet": {
            "title": title[:100],
            "description": description,
            "tags": tags,
            "categoryId": category,
        },
        "status": status_body,
    }
    media = MediaFileUpload(str(video), chunksize=8 * 1024 * 1024, resumable=True)
    request = service.videos().insert(part="snippet,status", body=body, media_body=media)

    response = None
    while response is None:
        status, response = request.next_chunk()
        if status:
            print(f"Subiendo... {int(status.progress() * 100)}%")
    video_id = response["id"]
    print(f"Video subido (privado): https://studio.youtube.com/video/{video_id}/edit")
    if publish_at:
        print(f"Programado para publicarse: {publish_at}")

    if thumbnail:
        try:
            service.thumbnails().set(
                videoId=video_id, media_body=MediaFileUpload(str(thumbnail))
            ).execute()
            print("Miniatura puesta.")
        except HttpError as e:
            print(f"El video subió, pero la miniatura falló: {e}", file=sys.stderr)
            print("Suele pasar si el canal no está verificado por teléfono.", file=sys.stderr)
    return video_id


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("video", type=Path)
    p.add_argument("--title", required=True)
    p.add_argument("--description", default="")
    p.add_argument("--description-file", type=Path)
    p.add_argument("--thumbnail", type=Path)
    p.add_argument("--tags", nargs="*", default=[])
    p.add_argument("--category", default="27", help="27 = Educación, 28 = Ciencia y tecnología")
    p.add_argument("--made-for-kids", action="store_true")
    p.add_argument("--profile", default="default", help="nombre del canal/token (default: default)")
    p.add_argument("--publish-at", help="ISO 8601 con zona horaria; opcional")
    a = p.parse_args()

    if not a.video.exists():
        sys.exit(f"No existe el video: {a.video}")
    if a.thumbnail and not a.thumbnail.exists():
        sys.exit(f"No existe la miniatura: {a.thumbnail}")
    desc = a.description_file.read_text(encoding="utf-8") if a.description_file else a.description
    publish_at = parse_publish_at(a.publish_at) if a.publish_at else None

    upload(get_service(a.profile), a.video, a.title, desc, a.tags, a.category,
           a.thumbnail, a.made_for_kids, publish_at)


if __name__ == "__main__":
    main()
