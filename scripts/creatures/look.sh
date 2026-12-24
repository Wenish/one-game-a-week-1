#!/bin/sh
# Builds creatures and takes pictures of them: sh scripts/creatures/look.sh <out.png> <turn in degrees, or one for each: 30,60> <id…>
# BUILD=0 only takes the picture, SIDES=1 also shows the other side, MORE adds to the review room's address.
out=$1; turn=$2; shift 2
if [ "$BUILD" != 0 ]; then pnpm -s creatures --jobs ${JOBS:-3} "$@" 2>&1 | grep -v "^    at" || exit 1; fi
ids=$(echo "$@" | tr ' ' ','); n=$#; if [ "$SIDES" = 1 ]; then ids="$ids,$ids&sides=1"; n=$((n * 2)); fi
node scripts/art/gallery/shoot.mjs "$out" "view=showcase&ids=$ids&across=$n&up=8&turn=$turn&room=1.62$MORE" 1500 ${HIGH:-760} 2>&1 | grep -vE "404|^    at |could not be decoded|No picture for"
