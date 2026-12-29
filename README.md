# vän: Piste

Lähes sanaton jatko-osa peliin [vän](https://hhuuskon.github.io/van-peli/). Hentryllä ja Heikki-sanilla on kämmenessä sama musta piste. Kun pisteet yhdistetään, maailmankaikkeus selittyy heidän aivojensa kautta, eikä sitä sen jälkeen pysty kertomaan kenellekään.

Avaa `index.html` selaimessa (WebGL2). Rakennusvaihetta ei ole.

| Tiedosto | Sisältö |
|---|---|
| `alkukuvat.js` | alkuanimaatio tunnusmusiikin tahdissa, lopussa VÄN II |
| `lopputekstit.js` | lopputekstit: kuvia selataan Heikki-sanin kameran näytöltä |
| `peli.js` | käsikirjoitus (lista `A` alussa), eteneminen ja ohjaus |
| `varjostimet.js` | kohtausten grafiikka, yksi varjostin kohtausta kohti |
| `aani.js` | matkan generatiivinen ääni, huoneiden musiikki |
| `kuvadata.js` | tekstuurit data-URIna |
| `kuvat/`, `aanet/` | ykkösosasta tuodut hahmot, tausta, musiikki |

Kokeilu: `?valikko` avaa suoraan aloitusvalikon, `?intro=83` näyttää yhden hetken alkukuvista, `?askel=14&aja` aloittaa halutusta askeleesta, `?koe=muste:8,aika:20` piirtää koearkin ja `?nopea=8` pelaa pelin itse läpi.

Kuvat ja musiikki on tehty tekoälyllä (Qwen-Image, Qwen-Image-Edit, SDXL, ACE-Step 1.5). Tunnusmusiikin miesääniversio on tehty Sunolla (suno.com). Kellon ääni: Stable Audio Open 1.0, Powered by Stability AI.
