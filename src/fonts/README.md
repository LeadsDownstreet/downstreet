# Site fonts

Served from our own site so pages don't wait on a second company's servers.

| File | Font | What's in it |
|---|---|---|
| `epilogue.woff2` | Epilogue (SIL Open Font License 1.1) | weights 400 to 800, Latin letters including Spanish accents |
| `overpass-800.woff2` | Overpass (SIL Open Font License 1.1) | weight 800 only, Latin letters (small labels on the Pro house) |

Made from the Google Fonts latin files with fontTools:

```bash
fonttools varLib.instancer epilogue-latin.woff2 wght=400:800 -o ep.ttf
pyftsubset ep.ttf --unicodes="U+0020-007E,U+00A0-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2010-2014,U+2018-201E,U+2022,U+2026,U+2032-2033,U+2039-203A,U+20AC,U+2122,U+2190-2193,U+2212" --layout-features='*' --flavor=woff2 --no-hinting --desubroutinize --output-file=epilogue.woff2
fonttools varLib.instancer overpass-latin.woff2 wght=800 -o ov.ttf
pyftsubset ov.ttf --unicodes="U+0020-007E,U+00A0-00FF,U+2013-2014,U+2018-201E,U+2022,U+2026" --layout-features='*' --flavor=woff2 --no-hinting --desubroutinize --output-file=overpass-800.woff2
```

`tools/build.py` copies them to `docs/assets/fonts/` and writes the `@font-face` rules into every page.
