#!/bin/bash
# Сборка рилса: ./make.sh моё_видео.mp4 готовый_рилс.mp4 [секунда_начала]
set -e
D=$(cd "$(dirname "$0")" && pwd); T=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$D/ekran.mp4")
ffmpeg -v error -y -stream_loop -1 -ss "${3:-0}" -i "$1" -i "$D/ekran.mp4" -loop 1 -i "$D/mask.png" -loop 1 -i "$D/text.png" -filter_complex "
[0:v]fps=30,scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,setsar=1,format=yuv420p,eq=gamma=1.15:saturation=1.05,unsharp=5:5:0.3[bg];
[1:v]scale=860:570:flags=lanczos,format=rgba[s];[2:v]format=gray[m];[s][m]alphamerge[win];
[bg][3:v]overlay=0:0:format=auto[b];[b][win]overlay=110:940:format=auto,format=yuv420p[v]" \
 -map "[v]" -t "$T" -r 30 -c:v libx264 -preset medium -crf 17 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart "$2"
