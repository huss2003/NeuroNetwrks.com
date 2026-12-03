#!/usr/bin/env python3
"""Connects the /survey page to the Google Form.
Usage: python3 tools/preview-gen/survey_ids.py <viewform URL or saved viewform .html>
Reads the form's public question data, matches each question to SURVEY_Q by its title, checks that every choice
text matches exactly, then writes SURVEY_FORM_ID and SURVEY_ENTRY into survey_page.py. Rebuild the site afterwards."""
import os, re, sys, json, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
src = sys.argv[1]
page = urllib.request.urlopen(src).read().decode() if src.startswith("http") else open(src, encoding="utf-8").read()
fid = re.search(r"/forms/d/e/([A-Za-z0-9_-]+)/", src + page)
data = json.loads(re.search(r"FB_PUBLIC_LOAD_DATA_\s*=\s*(.*?);\s*</script>", page, re.S).group(1))
items = data[1][1]
ns = {}
exec(open(os.path.join(HERE, "survey_page.py"), encoding="utf-8").read().split("def _sv_name")[0], {}, ns)
by_title = {q[2]: q for q in ns["SURVEY_Q"]}
entry, problems = {}, []
for it in items:
    title, answers = it[1], it[4]
    if not answers or title not in by_title: continue
    k, _, _, choices = by_title[title][:4]
    a = answers[0]; entry[k] = str(a[0])
    got = [c[0] for c in (a[1] or []) if c[0]]
    if choices and got[:len(choices)] != choices: problems.append(f"{k}: site has {choices}, form has {got}")
missing = [q[0] for q in ns["SURVEY_Q"] if q[0] not in entry]
if missing: problems.append("not found in the form: " + ", ".join(missing))
if problems: sys.exit("Not connected. Fix these first:\n" + "\n".join(problems))
p = os.path.join(HERE, "survey_page.py"); s = open(p, encoding="utf-8").read()
s = re.sub(r'^SURVEY_FORM_ID = ".*"$', f'SURVEY_FORM_ID = "{fid.group(1)}"', s, flags=re.M)
body = ",\n".join("    " + ", ".join(f'"{k}": "{entry[k]}"' for k in [q[0] for q in ns["SURVEY_Q"]][i:i + 8]) for i in range(0, 15, 8))
s = re.sub(r"^SURVEY_ENTRY = \{.*?^\}", "SURVEY_ENTRY = {  # question key -> Google Form entry number (the digits in entry.123456789)\n" + body + ",\n}", s, flags=re.M | re.S)
open(p, "w", encoding="utf-8").write(s)
print("Connected form", fid.group(1), "with", len(entry), "questions.")
