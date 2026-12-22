#!/bin/sh
# Every place at one size, three browsers side by side: survey.sh <out folder> <width>x<height>
cd "$(dirname "$0")"; out=$1; wh=$2; mkdir -p "$out"
node survey.js $out $wh kitchen rooftop chai dumplings medal mexico frontdoor city un > $out/1.log 2>&1 &
node survey.js $out $wh map bahamas table garden wardrobe booth tarot bar jail > $out/2.log 2>&1 &
node survey.js $out $wh lake park sled cake flat sneak ring reef puntacana walk lib > $out/3.log 2>&1 &
wait; cat $out/*.log
