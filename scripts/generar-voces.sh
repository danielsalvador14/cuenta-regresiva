#!/usr/bin/env bash
# Genera las voces de la cuenta en src/assets/voces/ (requiere espeak-ng y ffmpeg).
# Para usar grabaciones propias, reemplaza los .mp3 conservando sus nombres; cada número
# debe durar menos de 0.7 s para no encimarse con el siguiente.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../src/assets/voces"

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

generar() { # <archivo> <velocidad> <texto>
  espeak-ng -v es-419 -s "$2" -p 45 -a 180 -w "$tmp/$1.wav" "$3"
  # Recorta los silencios de los extremos para que la voz caiga justo en el segundo.
  local recorte="silenceremove=start_periods=1:start_threshold=-45dB"
  ffmpeg -loglevel error -y -i "$tmp/$1.wav" \
    -af "$recorte,areverse,$recorte,areverse,alimiter=limit=0.95" \
    -ar 44100 -ac 1 -b:a 96k "$1.mp3"
}

numeros=(cero uno dos tres cuatro cinco seis siete ocho nueve diez)
for n in {1..10}; do generar "$n" 150 "¡${numeros[$n]}!"; done
generar feliz 135 "¡Feliz año nuevo!"
