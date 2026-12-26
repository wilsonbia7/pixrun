#!/bin/bash
# bash toplu45.sh <script.py> name… : four pictures at a time, each its own process, one failure does not stop the rest
S=/tmp/claude-0/s/472705152981/scratchpad; cd "$(dirname "$0")"; p=$1; shift; mkdir -p $S/log45
printf '%s\n' "$@" | BL=1 THR=1 xargs -P 4 -I{} sh -c "timeout 200 $S/bpyenv/bin/python $p {} > $S/log45/{}.txt 2>&1 || echo FAIL {}"
grep -lE "Error|FAIL" $(printf "$S/log45/%s.txt " "$@") 2>/dev/null; echo bitti
