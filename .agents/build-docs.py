#!/usr/bin/env python3
"""Render the brand documents' markdown into designed HTML pages.

Handles exactly the markdown features these documents use: headings,
tables, blockquotes, fenced code, lists, hr, and inline bold/italic/
code/links. Not a general-purpose markdown converter.

Usage:  python build_docs.py [plan|checklist|all]
"""
import html
import re
import sys
from pathlib import Path

AGENTS = Path(r"D:\PhotographyBusiness\.agents")

DOCS = {
    "plan": {
        "src": AGENTS / "website-development-plan.md",
        "out": AGENTS / "website-development-plan.html",
        "title": "Built to Be Read",
        "eyebrow": ["Website development plan", "Draft 2", "24 August 2026"],
        "hero": "Built to be read<br>by machines.",
        "meta": ["Brandi Landry Photography",
                 "Companion to brand-guidelines.md, Part 5"],
        "dek_line": 3,
        "callout_line": 5,
        "toc_label": "Contents",
    },
    "checklist": {
        "src": AGENTS / "pre-development-checklist.md",
        "out": AGENTS / "pre-development-checklist.html",
        "title": "Before We Start",
        "eyebrow": ["Pre-development checklist", "24 August 2026"],
        "hero": "Before we<br>start building.",
        "meta": ["Brandi Landry Photography",
                 "Companion to website-development-plan.md"],
        "dek_line": 3,
        "callout_line": None,
        "toc_label": "On this page",
    },
    "restructure": {
        "src": AGENTS / "package-restructure-plan.md",
        "out": AGENTS / "package-restructure-plan.html",
        "title": "One Ladder, One Axis",
        "eyebrow": ["Package restructure plan", "24 August 2026"],
        "hero": "One ladder.<br>One axis.",
        "meta": ["Brandi Landry Photography",
                 "Companion to packages-and-pricing.md"],
        "dek_line": 3,
        "callout_line": 5,
        "toc_label": "Contents",
    },
    "packages": {
        "src": AGENTS / "packages-and-pricing.md",
        "out": AGENTS / "packages-and-pricing.html",
        "title": "An Afternoon, Two Seasons, A Year",
        "eyebrow": ["Packages and pricing", "Draft 2", "24 August 2026"],
        "hero": "An afternoon.<br>Two seasons.<br>A year.",
        "meta": ["Brandi Landry Photography",
                 "Companion to package-restructure-plan.md"],
        "dek_line": 3,
        "callout_line": 5,
        "toc_label": "Contents",
    },
}

CODE_TOKEN = "\x00CODE%d\x00"


# ---------------------------------------------------------------- inline

def inline(text):
    codes = []

    def stash(m):
        codes.append(m.group(1))
        return CODE_TOKEN % (len(codes) - 1)

    text = re.sub(r"`([^`]+)`", stash, text)
    text = html.escape(text, quote=False)
    text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r'<a href="\2">\1</a>', text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"\*(.+?)\*", r"<em>\1</em>", text)
    for i, c in enumerate(codes):
        text = text.replace(
            CODE_TOKEN % i, "<code>%s</code>" % html.escape(c, quote=False)
        )
    return text


CHIP_RE = re.compile(r"^(?:<strong>)?([A-Z]{1,2}\d{1,2})(?:</strong>)?$")


def cell(text, header=False):
    body = inline(text.strip())
    m = CHIP_RE.match(body)
    if m and not header:
        return '<td class="c-id"><span class="chip">%s</span></td>' % m.group(1)
    tag = "th" if header else "td"
    return "<%s>%s</%s>" % (tag, body, tag)


SMALL = {"a", "an", "and", "or", "the", "of", "in", "to", "for", "on"}
ACRONYM = {"ai": "AI", "html": "HTML", "css": "CSS", "url": "URL"}


def titlecase(t):
    """ALL-CAPS part titles to headline case, keeping acronyms intact."""
    words = t.split()
    out = []
    for i, w in enumerate(words):
        key = w.lower().strip(",")
        tail = w[len(w.rstrip(",")):]
        if key in ACRONYM:
            out.append(ACRONYM[key] + tail)
        elif key in SMALL and i not in (0, len(words) - 1):
            out.append(key + tail)
        else:
            out.append(w.capitalize())
    return " ".join(out)


def slugify(s):
    s = re.sub(r"<[^>]+>", "", s)
    s = re.sub(r"[^a-zA-Z0-9 ]", "", s).strip().lower()
    return re.sub(r"\s+", "-", s) or "s"


# ---------------------------------------------------------------- parts

PART_NUM = re.compile(r"^PART (\d+) — (.+)$")
PART_LET = re.compile(r"^([A-Z]) · (.+)$")
SECTION = re.compile(r"^([A-Z]?\d+) · (.+)$")
RULE_H = re.compile(r"^([A-Z]{1,2}\d{1,2}) · (.+)$")


def part_parts(title):
    """(anchor-id, small label or None, display title) for a `# ` heading."""
    m = PART_NUM.match(title)
    if m:
        return "part-%s" % m.group(1), "Part %s" % m.group(1), titlecase(m.group(2))
    m = PART_LET.match(title)
    if m:
        return "part-%s" % m.group(1), m.group(1), m.group(2)
    return "part-" + slugify(title), None, title


# ---------------------------------------------------------------- blocks

def render(lines):
    out = []
    i = 0
    n = len(lines)

    while i < n:
        line = lines[i]
        stripped = line.strip()

        if not stripped:
            i += 1
            continue

        if stripped == "---":
            j = i + 1
            while j < n and not lines[j].strip():
                j += 1
            if j < n and lines[j].startswith("# "):
                i += 1
                continue
            out.append('<hr class="rule">')
            i += 1
            continue

        if stripped.startswith("```"):
            lang = stripped[3:].strip()
            i += 1
            buf = []
            while i < n and not lines[i].strip().startswith("```"):
                buf.append(lines[i])
                i += 1
            i += 1
            code = []
            for raw in buf:
                esc = html.escape(raw, quote=False)
                esc = re.sub(r"(^\s*#.*$)", r'<span class="cm">\1</span>', esc)
                esc = re.sub(r"(\s{2,}#.*$)", r'<span class="cm">\1</span>', esc)
                code.append(esc)
            label = ('<span class="code-lang">%s</span>' % html.escape(lang)
                     if lang else "")
            out.append('<div class="code">%s<pre><code>%s</code></pre></div>'
                       % (label, "\n".join(code)))
            continue

        if line.startswith("# "):
            anchor, label, title = part_parts(line[2:].strip())
            lab = ('<span class="part-n">%s</span>' % html.escape(label)
                   if label else "")
            out.append('<div class="part" id="%s">%s<h2 class="part-t">%s</h2>'
                       "</div>" % (anchor, lab, inline(title)))
            i += 1
            continue

        if line.startswith("## "):
            title = line[3:].strip()
            m = SECTION.match(title)
            if m:
                out.append(
                    '<h3 class="sec" id="s-%s"><span class="sec-n">%s</span>'
                    "<span>%s</span></h3>"
                    % (m.group(1).lower(), m.group(1), inline(m.group(2)))
                )
            else:
                body = inline(title)
                out.append('<h3 class="sec sec-plain" id="%s"><span>%s</span>'
                           "</h3>" % (slugify(body), body))
            i += 1
            continue

        if line.startswith("### "):
            title = line[4:].strip()
            m = RULE_H.match(title)
            if m:
                out.append('<h4 class="rule-h"><span class="chip">%s</span>%s'
                           "</h4>" % (m.group(1), inline(m.group(2))))
            else:
                out.append("<h4>%s</h4>" % inline(title))
            i += 1
            continue

        if stripped.startswith("|") and i + 1 < n and re.match(
            r"^\s*\|[\s:|-]+\|\s*$", lines[i + 1]
        ):
            def split(row):
                return row.strip().strip("|").split("|")

            head = split(lines[i])
            i += 2
            body = []
            while i < n and lines[i].strip().startswith("|"):
                body.append(split(lines[i]))
                i += 1
            thead = "".join(cell(c, True) for c in head)
            rows = ["<tr>%s</tr>" % "".join(cell(c) for c in r) for r in body]
            out.append('<div class="tw"><table><thead><tr>%s</tr></thead>'
                       "<tbody>%s</tbody></table></div>"
                       % (thead, "".join(rows)))
            continue

        if stripped.startswith(">"):
            buf = []
            while i < n and lines[i].strip().startswith(">"):
                buf.append(re.sub(r"^\s*>\s?", "", lines[i]))
                i += 1
            out.append("<blockquote>%s</blockquote>" % render(buf))
            continue

        if re.match(r"^- ", stripped):
            items = []
            while i < n and re.match(r"^- ", lines[i].strip()):
                items.append("<li>%s</li>" % inline(lines[i].strip()[2:]))
                i += 1
            out.append("<ul>%s</ul>" % "".join(items))
            continue

        if re.match(r"^\d+\. ", stripped):
            items = []
            while i < n and re.match(r"^\d+\. ", lines[i].strip()):
                items.append("<li>%s</li>"
                             % inline(re.sub(r"^\d+\.\s+", "", lines[i].strip())))
                i += 1
            out.append("<ol>%s</ol>" % "".join(items))
            continue

        buf = []
        while i < n and lines[i].strip() and not re.match(
            r"^(#{1,3} |> |- |\d+\. |\||```|---\s*$)", lines[i].strip()
        ):
            buf.append(lines[i].strip())
            i += 1
        para = " ".join(buf)
        cls = ""
        if para.startswith("*") and para.endswith("*") and not para.startswith("**"):
            cls = ' class="note"'
        out.append("<p%s>%s</p>" % (cls, inline(para)))

    return "\n".join(out)


CSS = r"""
:root{
  --paper:#F5F1EA; --linen:#EAE4D9; --stone:#D9D2C6; --stone-soft:#E2DBCF;
  --bark:#2C2825; --driftwood:#6B635A; --clay:#8A5F44; --sage:#5F6552;
  --chip-bg:#E5D9CE; --chip-ink:#7A5238;
  --f-display:'Fraunces','Iowan Old Style',Georgia,'Times New Roman',serif;
  --f-body:'Work Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;
  --f-mono:'IBM Plex Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
  --measure:45rem;
}
@media (prefers-color-scheme:dark){
  :root:not([data-theme="light"]){
    --paper:#1B1816; --linen:#23201D; --stone:#3A342E; --stone-soft:#2C2825;
    --bark:#EFE9DE; --driftwood:#A99E91; --clay:#C68F66; --sage:#8E9679;
    --chip-bg:#33291F; --chip-ink:#D8A87E;
  }
}
:root[data-theme="dark"]{
  --paper:#1B1816; --linen:#23201D; --stone:#3A342E; --stone-soft:#2C2825;
  --bark:#EFE9DE; --driftwood:#A99E91; --clay:#C68F66; --sage:#8E9679;
  --chip-bg:#33291F; --chip-ink:#D8A87E;
}

*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{
  margin:0; background:var(--paper); color:var(--bark);
  font-family:var(--f-body); font-size:17px; line-height:1.7;
  font-weight:400; -webkit-font-smoothing:antialiased;
}

.wrap{max-width:calc(var(--measure) + 13rem); margin:0 auto;
  padding:0 1.5rem 8rem}
/* Running text holds the measure; tables and code run wider, because on
   these documents the tables are the substance. */
.col > p,.col > ul,.col > ol,.col > blockquote,.col > hr,
.col > h2,.col > h3,.col > h4,.col > .part{max-width:var(--measure)}

/* ---- masthead ---- */
.mast{padding:6rem 0 3rem; max-width:var(--measure)}
.eyebrow{font-family:var(--f-mono); font-size:11.5px; font-weight:500;
  letter-spacing:.14em; text-transform:uppercase; color:var(--driftwood);
  display:flex; flex-wrap:wrap; gap:.75rem; align-items:center; margin:0 0 2rem}
.eyebrow .dot{width:3px;height:3px;border-radius:50%;background:var(--stone);
  display:inline-block}
h1.hero{
  font-family:var(--f-display); font-optical-sizing:none;
  font-variation-settings:'SOFT' 0,'WONK' 0,'opsz' 144,'wght' 400;
  font-weight:400; font-size:clamp(2.75rem,7vw,4.25rem); line-height:1.04;
  letter-spacing:-.026em; margin:0 0 1.5rem; text-wrap:balance;
}
.dek{font-family:var(--f-display); font-optical-sizing:none;
  font-variation-settings:'SOFT' 0,'WONK' 0,'opsz' 40,'wght' 300;
  font-weight:300; font-size:1.2rem; line-height:1.65;
  color:var(--driftwood); margin:0}
.settled{margin:1.75rem 0 0; padding:1rem 1.25rem;
  background:var(--linen); border-left:2px solid var(--sage);
  font-size:.95rem; line-height:1.6; color:var(--bark)}
.settled strong{font-weight:600}
.meta{margin-top:2.5rem; padding-top:1.5rem; border-top:1px solid var(--stone);
  font-family:var(--f-mono); font-size:12px; letter-spacing:.04em;
  color:var(--driftwood); display:flex; flex-wrap:wrap; gap:.5rem 2rem}

/* ---- contents ---- */
.toc{margin:0 0 5rem; padding:1.75rem 0 1.5rem;
  border-top:1px solid var(--stone); border-bottom:1px solid var(--stone)}
.toc h2{font-family:var(--f-mono); font-size:11.5px; font-weight:500;
  letter-spacing:.14em; text-transform:uppercase; color:var(--driftwood);
  margin:0 0 1.25rem}
.toc ul{list-style:none; margin:0; padding:0;
  display:grid; grid-template-columns:repeat(auto-fit,minmax(230px,1fr));
  gap:.4rem 2.5rem}
.toc a{display:flex; gap:.85rem; align-items:baseline; text-decoration:none;
  color:var(--bark); padding:.2rem 0}
.toc a:hover{color:var(--clay)}
.toc-n{font-family:var(--f-mono); font-size:11px; color:var(--clay);
  font-weight:500; min-width:1.2rem}

/* ---- part dividers ---- */
.part{margin:7rem 0 3rem; padding-top:2rem; border-top:2px solid var(--bark);
  scroll-margin-top:2rem}
.part-n{font-family:var(--f-mono); font-size:11.5px; font-weight:500;
  letter-spacing:.16em; text-transform:uppercase; color:var(--clay);
  display:block; margin-bottom:.6rem}
.part-t{font-family:var(--f-display); font-optical-sizing:none;
  font-variation-settings:'SOFT' 0,'WONK' 0,'opsz' 40,'wght' 400;
  font-weight:400; font-size:clamp(1.8rem,4vw,2.4rem); line-height:1.15;
  letter-spacing:-.015em; margin:0; text-wrap:balance}

/* ---- headings ---- */
h3.sec{font-family:var(--f-display); font-optical-sizing:none;
  font-variation-settings:'SOFT' 0,'WONK' 0,'opsz' 40,'wght' 400;
  font-weight:400; font-size:clamp(1.45rem,3vw,1.75rem); line-height:1.25;
  letter-spacing:-.01em; margin:3.5rem 0 1.25rem; display:flex; gap:1.25rem;
  align-items:baseline; text-wrap:balance; scroll-margin-top:2rem}
.sec-n{font-family:var(--f-mono); font-size:12px; font-weight:500;
  color:var(--clay); letter-spacing:.04em; flex:0 0 auto;
  transform:translateY(-.15em)}
h3.sec-plain{margin-top:4rem}
h4{font-family:var(--f-body); font-weight:600; font-size:1.05rem;
  line-height:1.35; margin:2.5rem 0 .85rem}
h4.rule-h{display:flex; gap:.75rem; align-items:baseline; flex-wrap:wrap}
h2{font-family:var(--f-display); font-optical-sizing:none;
  font-variation-settings:'SOFT' 0,'WONK' 0,'opsz' 40,'wght' 400;
  font-weight:400; font-size:1.9rem; margin:4rem 0 1rem}

/* ---- text ---- */
p{margin:0 0 1.25rem; max-width:var(--measure)}
p.note{color:var(--driftwood); font-size:.95rem; line-height:1.6}
strong{font-weight:600}
em{font-style:italic}
a{color:var(--clay); text-decoration:underline;
  text-underline-offset:.16em; text-decoration-thickness:.05em}
a:hover{text-decoration-thickness:.12em}
a:focus-visible,.toc a:focus-visible{outline:2px solid var(--clay);
  outline-offset:3px; border-radius:2px}
ul,ol{max-width:var(--measure); margin:0 0 1.5rem; padding-left:1.4rem}
li{margin-bottom:.5rem; padding-left:.25rem}
li::marker{color:var(--driftwood)}
ol li::marker{font-family:var(--f-mono); font-size:.85em}
hr.rule{border:0; height:1px; background:var(--stone);
  margin:3.5rem 0; max-width:var(--measure)}

blockquote{margin:2rem 0; padding:.15rem 0 .15rem 1.75rem;
  border-left:2px solid var(--clay); max-width:var(--measure)}
blockquote p{font-family:var(--f-display); font-optical-sizing:none;
  font-variation-settings:'SOFT' 0,'WONK' 0,'opsz' 40,'wght' 300;
  font-weight:300; font-size:1.15rem; line-height:1.6; margin-bottom:1rem}
blockquote p:last-child{margin-bottom:0}
blockquote strong{font-weight:600}

/* ---- code ---- */
code{font-family:var(--f-mono); font-size:.86em; background:var(--linen);
  padding:.12em .4em; border-radius:2px; color:var(--bark);
  border:1px solid var(--stone-soft)}
.code{position:relative; margin:1.75rem 0; background:var(--linen);
  border:1px solid var(--stone); border-radius:3px; overflow:hidden}
.code pre{margin:0; padding:1.4rem 1.5rem; overflow-x:auto}
.code code{font-size:13px; line-height:1.65; background:none; border:0;
  padding:0; white-space:pre; color:var(--bark)}
.code-lang{position:absolute; top:0; right:0; font-family:var(--f-mono);
  font-size:10.5px; letter-spacing:.12em; text-transform:uppercase;
  color:var(--driftwood); padding:.45rem .75rem}
.cm{color:var(--driftwood)}

/* ---- chips ---- */
.chip{display:inline-block; font-family:var(--f-mono); font-size:11.5px;
  font-weight:500; letter-spacing:.06em; background:var(--chip-bg);
  color:var(--chip-ink); padding:.2rem .5rem; border-radius:2px;
  white-space:nowrap; transform:translateY(-.08em)}

/* ---- tables ---- */
.tw{overflow-x:auto; margin:1.75rem 0 2.25rem;
  border-top:1px solid var(--bark); border-bottom:1px solid var(--stone)}
table{border-collapse:collapse; width:100%; min-width:min(100%,540px);
  font-size:15px; line-height:1.6; font-variant-numeric:tabular-nums}
thead th{font-family:var(--f-mono); font-size:10.5px; font-weight:500;
  letter-spacing:.12em; text-transform:uppercase; color:var(--driftwood);
  text-align:left; padding:.85rem 1.25rem .85rem 0; vertical-align:bottom;
  border-bottom:1px solid var(--stone)}
tbody td{padding:1rem 1.25rem 1rem 0; vertical-align:top;
  border-bottom:1px solid var(--stone-soft)}
tbody tr:last-child td{border-bottom:0}
th:last-child,td:last-child{padding-right:0}
td.c-id{white-space:nowrap; width:1%}
tbody td strong{font-weight:600}

/* ---- footer ---- */
.foot{margin-top:6rem; padding-top:2rem; border-top:1px solid var(--stone);
  font-family:var(--f-mono); font-size:11.5px; letter-spacing:.05em;
  color:var(--driftwood); max-width:var(--measure)}

@media (max-width:720px){
  body{font-size:16px}
  .wrap{padding:0 1.15rem 5rem}
  .mast{padding:3.5rem 0 2rem}
  h3.sec{gap:.75rem; margin-top:2.75rem}
  .part{margin-top:4.5rem}
  .toc ul{grid-template-columns:1fr}
  thead th,tbody td{padding-right:1rem}
}
@media (prefers-reduced-motion:reduce){
  *{animation:none!important; transition:none!important}
}
"""


def build(key):
    cfg = DOCS[key]
    raw = cfg["src"].read_text(encoding="utf-8").split("\n")
    first_rule = raw.index("---")
    dek = raw[cfg["dek_line"]].strip().strip("*")
    callout = (raw[cfg["callout_line"]].strip()
               if cfg["callout_line"] is not None else None)
    body_lines = raw[first_rule + 1:]

    toc = []
    in_fence = False
    for ln in body_lines:
        if ln.strip().startswith("```"):
            in_fence = not in_fence
        elif not in_fence and ln.startswith("# "):
            anchor, label, title = part_parts(ln[2:].strip())
            num = ('<span class="toc-n">%s</span>'
                   % html.escape(label.replace("Part ", "")) if label else "")
            toc.append('<li><a href="#%s">%s%s</a></li>'
                       % (anchor, num, html.escape(title)))

    eyebrow = '<span class="dot"></span>'.join(
        "<span>%s</span>" % html.escape(e) for e in cfg["eyebrow"]
    )
    meta = "".join("<span>%s</span>" % html.escape(m) for m in cfg["meta"])
    callout_html = ('\n    <p class="settled">%s</p>' % inline(callout)
                    if callout else "")

    page = f"""<title>{html.escape(cfg["title"])}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300..700&family=IBM+Plex+Mono:wght@400;500&family=Work+Sans:wght@400;500;600&display=swap">
<style>{CSS}</style>

<div class="wrap">
  <header class="mast">
    <p class="eyebrow">{eyebrow}</p>
    <h1 class="hero">{cfg["hero"]}</h1>
    <p class="dek">{inline(dek)}</p>{callout_html}
    <p class="meta">{meta}</p>
  </header>

  <nav class="toc" aria-label="Contents">
    <h2>{html.escape(cfg["toc_label"])}</h2>
    <ul>{"".join(toc)}</ul>
  </nav>

  <main class="col">
{render(body_lines)}
  </main>

  <footer class="foot">
    Brandi Landry Photography · {html.escape(cfg["eyebrow"][0])} · {html.escape(cfg["eyebrow"][-1])}
  </footer>
</div>
"""
    cfg["out"].write_text(page, encoding="utf-8")
    print("wrote %s  (%d bytes, %d toc entries)"
          % (cfg["out"].name, len(page), len(toc)))


if __name__ == "__main__":
    which = sys.argv[1] if len(sys.argv) > 1 else "all"
    for k in (DOCS if which == "all" else [which]):
        build(k)
