# Generates src/styles/tokens.css, src/styles/typography.css and src/data/design-tokens.ts
# from the exact Framer values. Re-run with: python3 scripts/gen_styles.py
import json, re, os

ROOT = os.path.join(os.path.dirname(__file__), "..")

# name, css var, value, note
COLORS = [
    ("Background/Page", "bg-page", "rgb(250, 249, 246)", "Page background"),
    ("Background/Surface", "bg-surface", "rgb(240, 238, 233)", "Panels and alternate sections"),
    ("Background/Card", "bg-card", "rgb(244, 242, 237)", "Card fill"),
    ("Background/Dark", "bg-dark", "rgb(17, 17, 15)", "Dark sections"),
    ("Background/Black", "bg-black", "rgb(10, 10, 10)", "Contact block, mobile menu"),
    ("Text/Ink", "text-ink", "rgb(10, 10, 10)", "Headings and primary text"),
    ("Text/White", "text-white", "rgb(255, 255, 255)", "Text on imagery"),
    ("Text/Muted", "text-muted", "rgb(110, 110, 110)", "Secondary text"),
    ("Text/Muted Inverse", "text-muted-inverse", "rgb(165, 165, 165)", "Secondary text on dark"),
    ("Text/Body", "text-body", "rgb(96, 96, 92)", "Paragraphs"),
    ("Text/Soft", "text-soft", "rgb(120, 120, 120)", "Captions and meta"),
    ("Text/Taupe", "text-taupe", "rgb(168, 163, 150)", "Numbers and idle labels"),
    ("Text/Taupe Light", "text-taupe-light", "rgb(186, 182, 172)", "Idle rows, text on dark"),
    ("Text/Gray Light", "text-gray-light", "rgb(160, 160, 160)", "Quiet labels on dark"),
    ("Text/Stone", "text-stone", "rgb(200, 198, 192)", "Quiet text on dark"),
    ("Text/On Dark", "text-on-dark", "rgb(247, 245, 240)", "Primary text on dark"),
    ("Text/On Dark 60", "text-on-dark-60", "rgba(247, 245, 240, 0.6)", "Quiet text on dark"),
    ("Text/White 85", "text-white-85", "rgba(255, 255, 255, 0.85)", "Hero body on imagery"),
    ("Text/White 90", "text-white-90", "rgba(255, 255, 255, 0.9)", "Hero labels on imagery"),
    ("Line/Subtle", "line-subtle", "rgb(215, 215, 215)", "Quiet divider"),
    ("Line/Soft", "line-soft", "rgb(222, 219, 212)", "Default hairline"),
    ("Line/Strong", "line-strong", "rgb(211, 207, 198)", "Emphasis hairline"),
    ("Line/Dark", "line-dark", "rgb(42, 41, 37)", "Hairline on dark"),
    ("Line/On Dark 25", "line-on-dark-25", "rgba(247, 245, 240, 0.25)", "Divider on dark"),
    ("Line/On Dark 18", "line-on-dark-18", "rgba(247, 245, 240, 0.18)", "Quiet divider on dark"),
    ("Line/Ink 8", "line-ink-8", "rgba(17, 17, 15, 0.08)", "Nav border"),
    ("Line/Page 40", "line-page-40", "rgba(250, 249, 246, 0.4)", "Divider on imagery"),
    ("Overlay/Dark 38", "overlay-dark-38", "rgba(0, 0, 0, 0.38)", "Hero scrim"),
    ("Overlay/Dark 40", "overlay-dark-40", "rgba(0, 0, 0, 0.4)", "Hero scrim, strong"),
    ("Overlay/Ink 68", "overlay-ink-68", "rgba(10, 10, 10, 0.68)", "CTA scrim"),
    ("Gray/800", "gray-800", "rgb(51, 51, 51)", "Rule on dark"),
    ("Gray/500", "gray-500", "rgb(140, 140, 140)", "Status dot"),
    ("Gray/200", "gray-200", "rgb(225, 225, 225)", "End rule"),
    ("Accent/Deep", "accent-deep", "rgb(90, 90, 90)", "Category label"),
]

FONTS = {
    "Inter Display": "var(--font-display)",
    "Inter": "var(--font-sans)",
    "Inter Tight": "var(--font-ui)",
}

# name, font, weight, sizes (desktop, tablet, phone), line-height, letter-spacing (d,t,p), uppercase, color var, wrap
P = []
def add(name, font, w, sizes, lh, ls, upper=False, color="text-ink", wrap=None):
    if not isinstance(sizes, (list, tuple)): sizes = (sizes, sizes, sizes)
    if not isinstance(ls, (list, tuple)): ls = (ls, ls, ls)
    P.append(dict(name=name, font=font, weight=w, sizes=sizes, lh=lh, ls=ls, upper=upper, color=color, wrap=wrap))

D, I, T = "Inter Display", "Inter", "Inter Tight"
LSD = ("-0.035em", "-0.02em", "-0.02em")
# Responsive presets (three breakpoints)
add("Heading/Display Mega", D, 400, (300, 167, 100), "0.85em", LSD, color="text-body")
add("Heading/Display XL Inverse", D, 400, (112, 69, 40), "0.98em", LSD, color="text-white", wrap="balance")
add("Heading/Display L", D, 400, (80, 53, 33), "1em", LSD, wrap="balance")
add("Heading/Display L Inverse", D, 400, (80, 53, 33), "1em", LSD, color="text-white", wrap="balance")
add("Heading/Display M", D, 400, (60, 43, 30), "1em", LSD, color="text-body")
add("Heading/Display S", D, 400, (46, 35, 25), "1.05em", LSD, color="text-body")
add("Heading/H1", D, 400, (52, 37, 26), "1.06em", LSD, wrap="balance")
add("Heading/H2", D, 400, (36, 29, 22), "1.1em", LSD, wrap="balance")
add("Heading/H3", D, 400, (22, 20, 18), "1.2em", LSD)
add("Body/Large", T, 400, (21, 19, 17), "1.5em", "-0.005em")
add("Body/Large Muted", T, 400, (21, 19, 17), "1.5em", "-0.005em", color="text-muted")
add("Body/Base", T, 400, (17, 16, 15), "1.55em", "0em")
add("Body/Base Muted", T, 400, (17, 16, 15), "1.55em", "0em", color="text-muted")
add("Body/Base Inverse", T, 400, (17, 16, 15), "1.55em", "0em", color="text-white")
add("Body/Base Inverse Muted", T, 400, (17, 16, 15), "1.55em", "0em", color="text-muted-inverse")
add("Body/Small", T, 400, (13, 13, 12), "1.45em", "0.01em", color="text-muted")
add("Body/Small Ink", T, 400, (13, 13, 12), "1.45em", "0.01em")
add("Label/Ink", T, 500, 12, "1.4em", "0.06em", upper=True)
add("Label/Muted", T, 500, 12, "1.4em", "0.06em", upper=True, color="text-muted")
add("Label/Inverse", T, 500, 12, "1.4em", "0.06em", upper=True, color="text-white")
add("Label/Inverse Muted", T, 500, 12, "1.4em", "0.06em", upper=True, color="text-muted-inverse")
add("CTA/Eyebrow", T, 500, 12, "1.4em", "0.08em", upper=True, color="text-muted")
add("CTA/Meta", T, 400, (13, 13, 12), "1.55em", "0em", color="text-muted")
add("Footer/Email", I, 400, (26, 26, 21), "1.15em", "-0.02em", color="text-white")
add("Footer/Descriptor", T, 400, (19, 17, 16), "1.5em", "0em", color="text-muted-inverse")
add("Footer/Link", T, 400, (16, 15, 15), "1.55em", "0em", color="text-white")
add("Footer/Column", T, 500, 12, "1.4em", "0.08em", upper=True, color="text-muted-inverse")
add("Footer/Note", T, 400, (13, 13, 12), "1.45em", "0em", color="text-muted-inverse")
add("CMS/Paragraph", I, 400, (20, 18, 17), "1.62em", "-0.005em")
add("CMS/Heading 1", I, 400, (44, 34, 27), "1.08em", "-0.035em")
add("CMS/Heading 2", I, 400, (30, 25, 21), "1.12em", "-0.03em")
add("CMS/Heading 3", I, 400, (22, 19, 17), "1.2em", "-0.02em")
# Fixed presets (one size everywhere)
add("Heading/Mega 96", D, 400, 96, "1em", "-0.035em")
add("Heading/Display 88", D, 400, 88, "0.95em", "-0.04em")
add("Heading/Display 72", D, 400, 72, "1.02em", "-0.04em")
add("Heading/Display 64", D, 400, 64, "1.05em", "-0.035em")
add("Heading/Display 64 b", D, 400, 64, "1em", "-0.035em")
add("Heading/Display 60", D, 400, 60, "0.95em", "-0.04em")
add("Heading/Row Title", D, 400, 56, "1.05em", "-0.04em")
add("Heading/Display 48", D, 400, 48, "1.05em", "-0.03em")
add("Heading/Display 48 b", D, 400, 48, "1.05em", "-0.035em")
add("Heading/Display 48 b 2", D, 400, 48, "1em", "-0.04em")
add("Heading/Display 44", D, 400, 44, "1.02em", "-0.04em")
add("Heading/Display 44 b", D, 400, 44, "1.04em", "-0.035em")
add("Heading/Display 44 b 2", D, 400, 44, "1em", "-0.035em")
add("Heading/Display 42", I, 400, 42, "1.05em", "-0.04em")
add("Heading/Display 40", D, 400, 40, "1.05em", "-0.03em")
add("Heading/Display 40 b", D, 400, 40, "1.2em", "-0.02em")
add("Heading/Display XS", D, 400, 40, "1.04em", "-0.035em")
add("Heading/Display 36", D, 400, 36, "1.05em", "-0.035em")
add("Heading/Display 34", D, 400, 34, "1.02em", "-0.04em")
add("Heading/Display 34 b", D, 400, 34, "1.04em", "-0.035em")
add("Heading/Display 32", D, 400, 32, "1.05em", "-0.03em")
add("Heading/Display 32 b", D, 400, 32, "1.04em", "-0.035em")
add("Heading/Display 32 b 2", D, 400, 32, "1.2em", "-0.02em")
add("Heading/Title 30", I, 400, 30, "1.05em", "-0.04em")
add("Heading/Title 28", D, 400, 28, "1.2em", "-0.02em")
add("Heading/Title 26 b", T, 400, 26, "1.2em", "-0.02em")
add("Heading/Title 24", T, 400, 24, "1.2em", "0em")
add("Heading/Title 22", T, 400, 22, "1.2em", "-0.02em")
add("Heading/H5", D, 400, 22, "1.2em", "-0.03em")
add("Body/Regular 16", T, 400, 16, "1.5em", "0em")
add("Body/Medium", T, 400, 15, "1.55em", "0em")
add("Label/15", T, 400, 15, "1.5em", "0em")
add("Body/UI", T, 400, 14, "1.5em", "0em")
add("Body/Caption", T, 400, 13, "1.5em", "0em")
add("Label/12", T, 400, 12, "1.5em", "0.06em")
add("Label/12 b", T, 400, 12, "1.5em", "0em")
add("Label/Eyebrow Wide", T, 400, 12, "1.4em", "0.12em", upper=True)
add("Body/Tiny", T, 400, 11, "1.4em", "0.04em")

def slug(name):
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")

TAB = "@media (min-width: 768px) and (max-width: 1439.98px)"
PH = "@media (max-width: 767.98px)"

def rules(p, sel, i):
    r = [f"font-family:{FONTS[p['font']]}", f"font-weight:{p['weight']}", f"font-size:{p['sizes'][i]}px",
         f"line-height:{p['lh']}", f"letter-spacing:{p['ls'][i]}",
         f"text-transform:{'uppercase' if p['upper'] else 'none'}"]
    if p["font"] == D:
        r.append('font-variation-settings:"opsz" 32')
    else:
        r.append("font-variation-settings:normal")
    return f"{sel}{{{';'.join(r)}}}"

css = ["/* Text styles. Generated by scripts/gen_styles.py from the Framer presets. Do not edit by hand. */",
       "/* .ts-*      every breakpoint (Desktop values, then Tablet and Phone values from the preset) */",
       "/* .t-ts-*    Tablet only override (768px to 1439px) */",
       "/* .p-ts-*    Phone only override (below 768px) */", ""]
base, tab, ph = [], [], []
for p in P:
    s = slug(p["name"])
    base.append(rules(p, f".ts-{s}", 0) + f".ts-{s}{{color:var(--{p['color']})}}" + (f".ts-{s}{{text-wrap:{p['wrap']}}}" if p["wrap"] else ""))
    if p["sizes"][1] != p["sizes"][0] or p["ls"][1] != p["ls"][0]:
        tab.append(f".ts-{s}{{font-size:{p['sizes'][1]}px;letter-spacing:{p['ls'][1]}}}")
    if p["sizes"][2] != p["sizes"][0] or p["ls"][2] != p["ls"][0]:
        ph.append(f".ts-{s}{{font-size:{p['sizes'][2]}px;letter-spacing:{p['ls'][2]}}}")
css += base
css += ["", TAB + "{", *tab, "}", PH + "{", *ph, "}", ""]
# breakpoint overrides: swap to another preset on one breakpoint only (keeps node color)
t_over, p_over = [], []
for p in P:
    s = slug(p["name"])
    t_over.append(rules(p, f".t-ts-{s}", 1))
    p_over.append(rules(p, f".p-ts-{s}", 2))
css += [TAB + "{", *t_over, "}", PH + "{", *p_over, "}", ""]
open(os.path.join(ROOT, "src/styles/typography.css"), "w").write("\n".join(css))

tok = [":root{"]
for name, var, val, note in COLORS:
    tok.append(f"  --{var}: {val}; /* {name}: {note} */")
tok += [
    "",
    "  /* Fonts */",
    '  --font-display: "Inter Variable", "Inter", system-ui, sans-serif;',
    '  --font-sans: "Inter Variable", "Inter", system-ui, sans-serif;',
    '  --font-ui: "Inter Tight Variable", "Inter Tight", "Inter Variable", system-ui, sans-serif;',
    "",
    "  /* Layout */",
    "  --page-x: 64px;        /* side padding: 64 desktop, 32 tablet, 20 phone */",
    "  --nav-h: 72px;",
    "  --hairline: 1px;",
    "  --radius: 0px;          /* the system has no rounded corners */",
    "  --ease: cubic-bezier(0.16, 1, 0.3, 1);",
    "  --ease-soft: cubic-bezier(0.22, 1, 0.36, 1);",
    "}",
    "@media (min-width: 768px) and (max-width: 1439.98px){:root{--page-x:32px}}",
    "@media (max-width: 767.98px){:root{--page-x:20px}}",
    "",
]
open(os.path.join(ROOT, "src/styles/tokens.css"), "w").write("\n".join(tok) + "\n")
util = ["/* Color utilities. Loaded after typography.css so a node color beats its text style color. */"]
for name, var, val, note in COLORS:
    util.append(f".c-{var}{{color:var(--{var})}}")
for name, var, val, note in COLORS:
    util.append(f".bg-{var}{{background-color:var(--{var})}}")
open(os.path.join(ROOT, "src/styles/utilities.css"), "w").write("\n".join(util) + "\n")

data = {
    "colors": [dict(name=n, var=v, value=val, note=no) for n, v, val, no in COLORS],
    "textStyles": [dict(name=p["name"], cls="ts-" + slug(p["name"]), font=p["font"], weight=p["weight"],
                        sizes=list(p["sizes"]), lineHeight=p["lh"], letterSpacing=p["ls"][0],
                        uppercase=p["upper"], color=p["color"]) for p in P],
}
open(os.path.join(ROOT, "src/data/design-tokens.ts"), "w").write(
    "// Generated by scripts/gen_styles.py. Mirrors the Framer color styles and text styles.\n"
    "export const designTokens = " + json.dumps(data, indent=2, ensure_ascii=False) + " as const;\n")
print(len(P), "text styles,", len(COLORS), "colors")
