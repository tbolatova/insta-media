# превью: bash sheet.sh out.jpg 1 5 9 13 17 20
out=$1; shift; node render.js "$@" || exit 1
i=0; for t in "$@"; do mv still-$t.jpg _s$(printf %02d $i).jpg; i=$((i+1)); done
ffmpeg -v error -y -i _s%02d.jpg -vf "scale=360:-1,tile=6x$(( ($#+5)/6 ))" -frames:v 1 "$out"; rm _s*.jpg
