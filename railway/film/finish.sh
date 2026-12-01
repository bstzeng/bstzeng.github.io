set -e
SP=/tmp/claude-0/-home-user-bstzeng-github-io/851fb421-6e8d-545f-91d9-b7a7015b90b9/scratchpad
R=$SP/render; OUT=$SP/out; mkdir -p $OUT
printf "file '%s'\n" $R/seg0.mp4 $R/seg1.mp4 $R/seg2.mp4 > $R/list.txt
ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i $R/list.txt -c copy $R/video.mp4
# 響度：兩階段 loudnorm 到 -16 LUFS
J=$(ffmpeg -hide_banner -i $SP/audio/mix.wav -af loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
mi=$(echo "$J" | python3 -c "import json,sys;d=json.load(sys.stdin);print(d['input_i'],d['input_tp'],d['input_lra'],d['input_thresh'],d['target_offset'])")
set -- $mi
ffmpeg -hide_banner -loglevel error -y -i $SP/audio/mix.wav -af "loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=$1:measured_TP=$2:measured_LRA=$3:measured_thresh=$4:offset=$5:linear=true,aresample=48000" -t 90 $SP/audio/final.wav
# 1080p 成品
ffmpeg -hide_banner -loglevel error -y -i $R/video.mp4 -i $SP/audio/final.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -r 24 -c:a aac -b:a 256k -movflags +faststart -t 90 $OUT/紙上縱貫線-1080p.mp4
# 720p 網頁版（目標 ~18 MB：兩階段位元率）
VB=1450k
ffmpeg -hide_banner -loglevel error -y -i $R/video.mp4 -vf scale=1280:720:flags=lanczos -c:v libx264 -preset slow -b:v $VB -pass 1 -passlogfile $OUT/p -an -f mp4 /dev/null
ffmpeg -hide_banner -loglevel error -y -i $R/video.mp4 -i $SP/audio/final.wav -map 0:v -map 1:a -vf scale=1280:720:flags=lanczos -c:v libx264 -preset slow -b:v $VB -pass 2 -passlogfile $OUT/p -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart -t 90 $OUT/paper-railway-720p.mp4
ffmpeg -hide_banner -loglevel error -y -ss 5.2 -i $R/video.mp4 -frames:v 1 -vf scale=1280:720 -q:v 3 $OUT/poster.jpg
ls -la $OUT
ffmpeg -hide_banner -i $OUT/紙上縱貫線-1080p.mp4 -af loudnorm=I=-16:print_format=summary -f null - 2>&1 | grep -E "Input Integrated|True Peak"
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,r_frame_rate -of compact $OUT/紙上縱貫線-1080p.mp4
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height -of compact $OUT/paper-railway-720p.mp4
