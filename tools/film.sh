#!/bin/bash
# Prépare le film d'ouverture pour le jeu : tools/film.sh video.mp4 [images à couper au début, 1 par défaut]
# La première image des vidéos Kling peut être la planche des images de référence : vérifier avec ffmpeg avant de publier.
D="$(dirname "$0")/../src/web/film"; N=${2:-1}; T=$(python3 -c "print($N/24)"); mkdir -p "$D"
F="[0:v]trim=start_frame=$N,setpts=PTS-STARTPTS,scale='min(720,iw)':-2[v];[0:a]atrim=start=$T,asetpts=PTS-STARTPTS[a]"
ffmpeg -loglevel error -y -i "$1" -filter_complex "$F" -map '[v]' -map '[a]' -c:v libx264 -profile:v high -crf 24 -preset slow -pix_fmt yuv420p -g 48 -c:a aac -b:a 96k -movflags +faststart "$D/ouverture.mp4" &
ffmpeg -loglevel error -y -i "$1" -filter_complex "$F" -map '[v]' -map '[a]' -c:v libvpx-vp9 -crf 36 -b:v 0 -row-mt 1 -cpu-used 3 -g 48 -c:a libopus -b:a 80k "$D/ouverture.webm" & wait; ls -la "$D"
