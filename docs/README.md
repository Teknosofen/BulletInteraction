# Documentation

`model-note.md` is the source; `model-note.docx` is generated from it by
`tools/build-docx.py`. Edit the Markdown, not the Word file — a rebuild will
overwrite the `.docx`.

Maths is written as LaTeX between `$…$` and `$$…$$`. Pandoc converts it to OMML,
so equations arrive in Word as native equation objects that open in the equation
editor. Two conventions are worth keeping to:

- **Display equations and genuine notation** go in LaTeX, so they stay editable.
- **Nomenclature and parameter tables** use ordinary text with `~sub~` and
  `^sup^` markup instead. They gain nothing from being equation objects, and as
  plain text they render in every viewer rather than only in Word.

The table of contents is a field. Word populates it on first open; if it ever
looks empty, select it and press F9.
