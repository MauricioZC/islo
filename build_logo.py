"""Builds the site's logo files from the ISLO design system master (../assets/islo-logo.svg).

python build_logo.py   ->  templates/_logo.html (sprite) and static/logo.svg, avatar.svg, favicon.svg
Never redraw the logo by hand: replace ../assets/*.svg with the design system's files and re-run.
"""
import re
from pathlib import Path

HERE = Path(__file__).parent
ASSETS = HERE.parent / "assets"
CREAM, RED, BLACK = "#f3e6cc", "#c8321e", "#141414"  # the website's own logo colours (cream top, red bottom)

src = (ASSETS / "islo-logo.svg").read_text(encoding="utf-8")
islo = re.search(r'<g id="islo">.*?</g>', src, re.S).group(0)
nyraw = re.search(r'<g id="nyraw">.*?</g>', src, re.S).group(0)

CUT = 30                                     # the cut: bottom half sits 30 units to the right
NY = 'transform="translate(80.21,651.64) scale(0.45833)"'
VIEW_LOCKUP = "121 44 1692 868"               # tight crop of ISLO + NY SLICE (islo-logo coordinates)
VIEW_ISLO = "121 44 826 868"                 # tight crop of ISLO alone (the avatar version)

mark = (
    f'<g clip-path="url(#lg-top)" style="fill:var(--lt,{CREAM})"><use href="#islo"/></g>'
    f'<g clip-path="url(#lg-bot)" style="fill:var(--lb,{RED})"><use href="#islo" transform="translate({CUT},0)"/></g>'
)
defs = (
    f"{islo}{nyraw}"
    '<clipPath id="lg-top"><rect x="-400" y="-61" width="2800" height="538"/></clipPath>'
    '<clipPath id="lg-bot"><rect x="-400" y="477" width="2800" height="600"/></clipPath>'
    f'<g id="mk">{mark}<g {NY} style="fill:var(--ln,{RED})"><use href="#nyraw"/></g></g>'
    f'<g id="mkh">{mark}<g transform="translate(-75,0)" style="fill:var(--ln,{RED})"><use href="#nyraw"/></g></g>'
    f'<g id="mki">{mark}</g>'
)
(HERE / "templates" / "_logo.html").write_text(
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>'
    + defs + "</defs></svg>\n", encoding="utf-8")


def standalone(view, use):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}"><defs>{defs}</defs>'
            f'<use href="#{use}"/></svg>\n')


static = HERE / "static"
(static / "logo.svg").write_text(standalone(VIEW_LOCKUP, "mkh"), encoding="utf-8")
(static / "avatar.svg").write_text(standalone(VIEW_ISLO, "mki"), encoding="utf-8")
(static / "favicon.svg").write_text(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="95 18 880 920"><rect x="95" y="18" width="880" height="920" fill="{BLACK}"/>'
    f'<defs>{defs}</defs><use href="#mki"/></svg>\n', encoding="utf-8")
print("logo files written")
