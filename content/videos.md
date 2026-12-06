# Videos

All videos are on YouTube. The site embeds them by video ID only (no playlist
or radio parameters), using youtube-nocookie.com, and only after a visitor
clicks play. Titles and ensembles below were confirmed against YouTube's
public oEmbed data on 2026-12-06. Source list: the site planning Google Doc.

| Order | Title | Composer | Ensemble | Video ID | URL |
|---|---|---|---|---|---|
| 1 (lead) | *Elijah Rock* | Moses Hogan | Lehigh Valley Chorale | `nUYDUa31pYE` | https://www.youtube.com/watch?v=nUYDUa31pYE |
| 2 | *Pure Imagination* | <!-- TODO: composer/arranger not confirmed --> | Delaware County Children's Chorus | `WWWx41mn19s` | https://www.youtube.com/watch?v=WWWx41mn19s |
| 3 | *My River Runs to Thee* | <!-- TODO: composer not confirmed --> | Women's Voices Chorus | `Hh9qdllGPTw` | https://www.youtube.com/watch?v=Hh9qdllGPTw |

### At the keyboard

Added 2026-12-06 from the site planning doc. Both are on Jayne Borras's own
YouTube channel; arrangers are taken from the YouTube titles.

| Order | Title | Arranger | Ensemble | Jayne's role | Video ID | URL |
|---|---|---|---|---|---|---|
| 4 | *Hold On* | arr. Victor Johnson | The Episcopal Academy | Accompanist | `duqBPQno62M` | https://www.youtube.com/watch?v=duqBPQno62M |
| 5 | *Christmas Medley* | arr. Mark Hayes | The Episcopal Academy | Organist | `EApwyYMIfh4` | https://www.youtube.com/watch?v=EApwyYMIfh4 |

## To change a video

1. Replace the ID in `index.html` (search for the old ID; it appears in the
   `data-video-id` attribute and the thumbnail file names).
2. Add the new ID to the `VIDEOS` list in `scripts/optimize-images.sh` and
   re-run it to fetch and optimize the new thumbnail.
