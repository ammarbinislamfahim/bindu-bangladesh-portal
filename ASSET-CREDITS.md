# Direction 04 (বিন্দু) — the country band

Eight plates on the home page, every one real footage of a real place under
a free licence. **Nothing in this band is generated.** A national portal that
prints an invented bridge has published a false document, and this design's
whole argument is that every figure and every destination on it can be
checked; the pictures are held to the same rule as the data.

Every credit below also appears in the caption printed under its plate, so
the attribution survives into the exported PDF and the artboards. Both CC BY
and CC BY-SA require it.

`scripts/fetch-media.sh` reproduces all of it from the sources.

## Moving plates

**পদ্মা সেতু** (`plate-bridge`) — the lead plate, re-cut from the original
source at its native 1920 rather than from direction 02's already-encoded
copy, because the lead runs the full measure and a twice-encoded 1600px
file was visibly soft at that size.
> *Padma River Bridge Drone View* by **Romance Post BD**
> YouTube · Creative Commons Attribution (reuse allowed) · 1920×1080
> https://youtu.be/VMiP4EFIYBo

**সাজেক ভ্যালি** (`plate-sajek`)
> *The majestic SAJEK VALLEY — DJI MINI 2 Cinematic Video [4k]* by **Nishaan Ahmed**
> YouTube · Creative Commons Attribution (reuse allowed) · 3840×2160
> https://youtu.be/WF9HC8SSjZc

**কক্সবাজার সৈকত** (`plate-sea`)
> *Aerial Footage of Cox's Bazar* by **Hakaluki** (Free 4k Drone Video no Copyright)
> YouTube · Creative Commons Attribution (reuse allowed) · 3840×2160
> https://youtu.be/QrikC6L2Jjs

### Two clips that were cut, and why

The first pass used the only two Bangladesh clips Wikimedia Commons actually
has for these subjects: `File:Karnaphuli Tunnel.webm` and
`File:View of Cox's Bazar beach, Bangladesh.webm`. Both are freely licensed
and both were wrong to ship. The tunnel clip is handheld phone video shot
from inside a moving car, with the door pillar in frame for most of its
length; the Cox's Bazar clip is a crowded overcast beach at eye level with
dozens of identifiable faces in the foreground. Amateur footage on a
national portal reads as amateur however correct its licence is, and
publishing recognisable members of the public who did not consent to appear
on a government homepage is a separate problem again.

Both were replaced with 4K drone cinematography from YouTube's
Creative-Commons-licensed pool, which is where the usable professional
material for Bangladesh actually is.

**The Karnaphuli Tunnel has no plate at all**, because no acceptable freely
licensed footage of it exists. A weak picture of a real project is worse
than not showing that project.

## Stills

**ঢাকা মেট্রোরেল** (`still-metro`)
> *Dhaka Metro Rail Track* by **S. M. M. Musabbir Uddin**
> Wikimedia Commons · CC BY 4.0 · 4000×3000
> https://commons.wikimedia.org/wiki/File:Dhaka_Metro_Rail_Track.jpg

**সুন্দরবন** (`still-sundarban`)
> *Beauty of Sundarban Mangrove* by **MD Sajjad Hossain**
> Wikimedia Commons · CC0 · 4668×3334
> https://commons.wikimedia.org/wiki/File:Beauty_of_Sundarban_Mangrove.jpg

**চা-বাগান** (`still-tea`)
> *A Nice scenery My Bangladesh 02* by **Bikash Chakroborty**
> Wikimedia Commons · CC BY-SA 4.0 · 5184×3456
> https://commons.wikimedia.org/wiki/File:A_Nice_scenery_My_Bangladesh_02.jpg

**রাতারগুল জলাবন** (`still-ratargul`)
> *A Peaceful Forest* by **Mehdad Hossain**
> Wikimedia Commons · CC BY-SA 4.0 · 5184×3456
> https://commons.wikimedia.org/wiki/File:A_Peaceful_Forest.jpg

## What was done to the footage

Centre-cropped to 16:9, scaled to 1600px wide, trimmed to 8–9 seconds, and
dissolved into its own first second so the loop has no visible cut. Every
clip is encoded **with no audio stream at all** — not as an optimisation, but
because a video that can make sound on a government homepage is a WCAG 1.4.2
problem the moment anything grants it playback. Each plate's still is pulled
from its own first frame, so the picture and the footage behind it can never
disagree. All EXIF is stripped: a 6000px original can carry GPS coordinates
and a camera serial, and a government page has no business republishing
either.

Nothing is sped up, slowed, reversed or composited, and no frame contains
anything that was not in the source.

## Why h264 mp4 only, and no WebM

VP9 in WebM is roughly 25% smaller on two of the three clips, and it cost a
whole engine family. With a bare `type="video/webm"` WebKit answers "maybe",
commits to that source, fails to decode VP9, and the lead plate silently
never plays on Safari — with nothing anywhere reporting it. Spelling out
`codecs="vp9"` fixes the negotiation in theory; shipping one universally
decodable file fixes it in fact. h264 also costs a cheap Android phone less
battery to decode than VP9, which matters more to this design's citizen than
a few hundred kilobytes.

A light `hqdn3d` denoise runs before the encoder on all three. Two of them
are handheld phone clips, and sensor noise is random detail that h264 spends
real bitrate preserving; the denoise took the tunnel plate from 1.9 MB to
well under half that with no visible softening at 1600px.

The whole band — three clips and four stills — is **4.1 MB**.

## What was deliberately excluded

Press Information Department files on Wikimedia Commons are public domain and
technically usable, but the overwhelming majority of those covering these
projects are political press photography. None are used here. The band shows
the works and the places, not the people who opened them.

## The map

`bangladesh-dots.json` is generated by `scripts/make-map-dots.py` from Natural
Earth 1:10m admin-0, Bangladesh point-of-view edition
(`ne_10m_admin_0_countries_bdg`), public domain. The border is simplified by
under half a pixel and rings smaller than 6 square units are left out of the
outline; nothing is hand-drawn.

The rivers in the same file are added by `scripts/make-map-rivers.py` from
Natural Earth 1:10m rivers and lake centerlines
(`ne_10m_rivers_lake_centerlines`), public domain, clipped to that border.
Run it after `make-map-dots.py`, which rewrites the file without them.

## State symbols

`national-flag.svg` and `gov-seal.svg` are the official artwork, not redrawings.
