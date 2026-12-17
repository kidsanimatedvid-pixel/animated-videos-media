#!/bin/bash
# usage: finish.sh <raw.mp4> <gain dB> <out.mp4>
ffmpeg -v error -y -i $1 -c:v copy -af "volume=$2dB,aresample=192000,alimiter=limit=0.78:attack=1:level=false,aresample=48000" -c:a aac -b:a 192k -movflags +faststart $3
ffmpeg -hide_banner -nostats -i $3 -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
