#!/usr/bin/env python3
"""
Pull the simulator's script out of bullet-interaction-sim.html into build/sim.js
so the test suite can exercise the shipped code rather than a copy of it.

There is deliberately no second implementation of the physics in this repo. The
HTML file is the single source of truth; everything under test/ drives it.

    python3 tools/extract-js.py            # -> build/sim.js
"""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "bullet-interaction-sim.html")
OUT_DIR = os.path.join(ROOT, "build")
OUT = os.path.join(OUT_DIR, "sim.js")

# Internals the tests need to reach. Kept in one place so a rename in the
# simulator produces a clear failure here rather than a mysterious one later.
EXPORTS = [
    "S", "refresh", "applyCartridge", "layout", "fleetAt", "solveMatrix",
    "runTrajectory", "forcesOn", "makeBullet", "buildF", "makeField",
    "coneShockAngle", "patternAt", "spanOfPts", "CART",
]


def main():
    with open(SRC, encoding="utf-8") as fh:
        html = fh.read()

    start = html.index("<script>") + len("<script>")
    end = html.rindex("</script>")
    js = html[start:end]

    missing = [n for n in EXPORTS if not re.search(r"\b(?:function|const|let|var)\s+" + n + r"\b", js)]
    if missing:
        sys.exit("extract-js: these names are no longer defined in the simulator: " + ", ".join(missing))

    tail = "\n\n/* appended by tools/extract-js.py */\n"
    tail += "".join("global.__%s = %s;\n" % (n, n) for n in EXPORTS)

    os.makedirs(OUT_DIR, exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as fh:
        fh.write(js + tail)
    print("extract-js: wrote %s (%d KB, %d exports)" % (
        os.path.relpath(OUT, ROOT), len(js) // 1024, len(EXPORTS)))


if __name__ == "__main__":
    main()
