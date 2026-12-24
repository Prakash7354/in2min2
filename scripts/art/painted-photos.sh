#!/bin/bash
# The owner's painted example pictures (Nano Banana, images/photos/painted/, not in git) made into the website's card
# photos (public/site/pt-*-s.jpg, then WebP, 675 x 900): a little more contrast, brightness and colour so they hold up beside the
# borders at small size, then lightly sharpened (owner, 17 Dec 2026).
#   bash scripts/art/painted-photos.sh
set -e
cd "$(dirname "$0")/../.."
FF="${FFMPEG:-$HOME/in2min2-tools/ffmpeg}"
# make <source> <name> [crop] [size]: size defaults to 675:900 (portrait); crop (ffmpeg crop=w:h:x:y on the 1752 x 2336 source) zooms in on the person first.
make() {
  "$FF" -loglevel error -y -i "images/photos/painted/$1.jpeg" \
    -vf "${3:+crop=$3,}scale=${4:-675:900}:flags=lanczos,eq=contrast=1.08:brightness=0.02:saturation=1.15,unsharp=5:5:0.5" \
    -q:v 4 "public/site/$2-s.jpg"
  echo "public/site/$2-s.jpg"
}
make bride-groom-003 pt-wedding-arch
make anniversary-couple-002 pt-engagement-rings 1752:1752:0:420 800:800   # square: it sits in a round photo
make wedding-south-indian-couple-001 pt-wedding-marigold
make anniversary-couple-003 pt-anniversary-walk
make birthda-child-asian-002 pt-pasni
make birthday-child-close-001 pt-birthday-child-close
make birthday-30-close-001 pt-birthday-30-close
make graduation-close-001 pt-graduation-close
make musical-show-001 pt-mela-stage
make tihar-community-close-001 pt-tihar-community
make dinner-party-001 pt-dinner-hall
make wedding-blush-close-001 pt-wedding-blush
make wedding-blue-close-001 pt-wedding-blue
make wedding-emerald-close-001 pt-wedding-emerald
make birthday-65-close-001 pt-birthday-65
make birthday-74-close-001 pt-birthday-74 1490:1987:131:150   # paper edge on the dark green card
make birthday-50-close-001 pt-birthday-50 1300:1733:366:250   # he sat small in the oval
make newyear-close-001 pt-newyear 1490:1987:131:150   # white paper edge showed on the navy card
make charity-close-001 pt-charity
make sport-close-001 pt-sport-arch 1490:1987:131:150   # the Gold trophy border keeps photos in the arch (17 Dec 2026)
make cultural-evening-001 pt-cultural-evening   # the /community page (17 Dec 2026)
make house-warming-001 pt-house-warming         # the /party page
make panjabi-wedding-001 pt-wedding-panjabi 1490:1987:131:150   # "The big days" (dark emerald card, so no paper edge)

# The website serves WebP: turn the new .jpg files into .webp (and delete the .jpg).
node scripts/art/site-webp.mjs
