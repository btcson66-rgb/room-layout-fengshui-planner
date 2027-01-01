`iansui-common.woff2` holds 5,533 common Traditional Chinese characters and punctuation marks from Iansui 芫荽 Regular (`@fontsource/iansui` 6.0.1, SIL Open Font License 1.1, text in `public/fonts/OFL.txt`). Its character shapes follow the Taiwan Ministry of Education standard, like 標楷體. Hinting and layout tables are removed.

It is a source file and is never served. `scripts/postbuild-kai-font.mjs` cuts one small file per Chinese page from it after each build. A character that is not in it shows in the visitor's own font.
