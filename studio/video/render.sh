#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p work/small
cd work
export LP_NUM_THREADS="${LP_NUM_THREADS:-2}" OPENBLAS_NUM_THREADS=1
node ../smaller.mjs
node ../prepare.mjs
g++ -O3 -std=c++17 -shared -fPIC ../compose.cpp -o mix.so
python -u ../encode.py
python ../finish.py
for i in {0..8}; do
 ffmpeg -nostdin -loglevel error -threads 1 -y -i "part$i.mp4" -filter_threads 1 -vf 'scale=1280:720:flags=lanczos' -c:v libx264 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -preset veryfast -crf 20 -threads 1 -maxrate 1050k -bufsize 1500k -g 48 "small/part$i.mp4"
done
python ../finish.py --small
cp english.srt ../../../The-AI-DLC-Factory.srt
cp chapters.txt ../chapters.txt
python ../verify.py ../../../The-AI-DLC-Factory{,-720p}.mp4
