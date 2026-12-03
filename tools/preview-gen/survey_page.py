# Student survey page (/survey). exec'd from build.py (shares its namespace).
# Owner request, 3 Dec 2026: the 15-question student survey as a page on the site, so visitors fill it here.
# Answers go into the same Google Form (and its responses Sheet) as the shared survey link, through the form's
# public formResponse endpoint. Choice text below must match the Google Form exactly (en dashes included).
#
# To connect it: set SURVEY_FORM_ID to the id in the form's published link
#   https://docs.google.com/forms/d/e/<SURVEY_FORM_ID>/viewform
# and fill SURVEY_ENTRY with each question's entry number. tools/preview-gen/survey_ids.py prints both from that link.
# While SURVEY_FORM_ID is empty the page still builds, but the Send button shows a "not open yet" message.

SURVEY_FORM_ID = "1FAIpQLSd7oVMcpnojdWlHrrwzyofTNxTPpvWjb4lm7eYKzWpKOvxyCg"
SURVEY_ENTRY = {  # question key -> Google Form entry number (the digits in entry.123456789)
    "q1": "216566699", "q2": "659258899", "q3": "886626162", "q4": "894286499", "q5": "1845381705", "q6": "228813130", "q7": "262160530", "q8": "839515396",
    "q9": "682845242", "q10": "2110662949", "q11": "450421376", "q12": "761293518", "q13": "1635694671", "q14": "1826247303", "q15": "1217032523",
}

# Google Form page order: 0 About you, 1 Your learning so far (Q5), 2 Your past courses (Q6-Q8, only if Q5 = Yes),
# 3 Learning AI and coding, 4 What you want in a course, 5 Last one. Sent as pageHistory so the branch is respected.
SURVEY_PAGES_YES, SURVEY_PAGES_NO = "0,1,2,3,4,5", "0,1,3,4,5"

SURVEY_Q = [  # key, kind, question, choices, required, help, other option
    ("q1", "radio", "What is your age?", ["Under 15", "15–17", "18–21", "22–25", "25+"], True, "", False),
    ("q2", "radio", "What are you doing right now?", ["Class 9–10", "Class 11–12", "College", "Working", "Other"], True, "", False),
    ("q3", "radio", "What is your stream or degree?", ["Science", "Commerce", "Arts", "Engineering", "Other"], True, "Still in school and not chosen yet? Pick Other.", False),
    ("q4", "text", "Which city do you live in?", [], True, "", False),
    ("q5", "radio", "Have you ever taken an online or offline course outside school or college?", ["Yes", "No"], True, "", False),
    ("q6", "check", "Which platforms have you used?", ["PW Skills", "GUVI", "GeeksforGeeks (GfG)", "Coursera", "Udemy", "YouTube"], True, "Tick all that apply.", True),
    ("q7", "radio", "What was your biggest problem with those courses?", ["Too theory-based", "No hands-on practice", "Poor doubt support", "Too expensive", "Fake placement promises", "Didn't finish"], True, "", True),
    ("q8", "text", "Why did you stop or not finish a course you started?", [], False, "Optional. A few words is fine.", False),
    ("q9", "para", "What frustrates you most about how AI or coding is taught today?", [], False, "Optional, but this helps us the most.", False),
    ("q10", "radio", "Do you have access to a good laptop or computer for practice?", ["Yes, a good one", "Yes, but it is slow", "Only a phone", "No"], True, "", False),
    ("q11", "check", "What matters most when choosing a course? Pick your top 3.", ["Price", "Certificate", "Hands-on lab", "Live classes", "Placement help", "Brand name", "Teacher quality"], True, "Choose up to 3.", False),
    ("q12", "radio", "Would a global certification (like AWS or Python Institute) make you more likely to join?", ["Yes", "No", "Not sure"], True, "", False),
    ("q13", "radio", "How many hours a week can you give to a course alongside school or college?", ["1–2", "3–4", "5–8", "8+"], True, "", False),
    ("q14", "radio", "Do you prefer recorded, live, or a mix of both?", ["Recorded", "Live", "Mix"], True, "", False),
    ("q15", "radio", "How much would you or your family pay for a 6-month AI course?", ["Up to ₹30,000", "₹30,000–50,000", "₹50,000–75,000", "₹75,000–1,00,000", "Above ₹1,00,000"], True, "", False),
]
SURVEY_STEPS = [  # step title, question keys
    ("About you", ["q1", "q2", "q3", "q4"]),
    ("Your learning so far", ["q5", "q6", "q7", "q8"]),
    ("Learning AI and coding", ["q9", "q10"]),
    ("What you want in a course", ["q11", "q12", "q13", "q14"]),
    ("Last one", ["q15"]),
]

def _sv_name(k):
    n = SURVEY_ENTRY.get(k, "")
    return f"entry.{n}" if n else k

def _sv_field(q):
    k, kind, label, choices, req, hlp, other = q
    nm = _sv_name(k)
    num = int(k[1:])
    req_attr = ' data-req="1"' if req else ""
    opt = "" if req else ' <span class="opt">(optional)</span>'
    hid = f' aria-describedby="{k}-h {k}-m"' if hlp else f' aria-describedby="{k}-m"'
    hp = f'<p class="sv-help" id="{k}-h">{E(hlp)}</p>' if hlp else ""
    msg = f'<p class="msg" id="{k}-m"></p>'
    branch = ' data-branch="yes"' if k in ("q6", "q7", "q8") else ""
    if kind in ("text", "para"):
        ctl = (f'<input id="{k}" class="inp" name="{nm}" maxlength="120"{" required" if req else ""}{" autocomplete=\"address-level2\"" if k == "q4" else ""}{hid}>' if kind == "text"
               else f'<textarea id="{k}" class="inp" name="{nm}" maxlength="2000" rows="4"{hid}></textarea>')
        return f'<div class="field sv-q" id="{k}-f" data-q="{k}"{req_attr}{branch}><label for="{k}"><span class="sv-qn">{num}</span>{E(label)}{opt}</label>{hp}{ctl}{msg}</div>'
    t = "radio" if kind == "radio" else "checkbox"
    opts = "".join(f'<label class="radio"><input type="{t}" name="{nm}" value="{E(c)}"{" required" if req and t == "radio" and i == 0 else ""}> {E(c)}</label>' for i, c in enumerate(choices))
    if other:
        opts += (f'<label class="radio sv-other"><input type="{t}" name="{nm}" value="__other_option__" data-other="{k}-o"> Other</label>'
                 f'<input id="{k}-o" class="inp sv-other-inp" name="{nm}.other_option_response" maxlength="120" placeholder="Type your answer" aria-label="Other, please say which">')
    cls = "radios sv-opts" + (" sv-opts--wide" if max(len(c) for c in choices) > 18 else "")
    cap = ' data-max="3"' if k == "q11" else ""
    return f'<fieldset class="field sv-q" id="{k}-f" data-q="{k}"{req_attr}{branch}{cap}><legend class="lbl"><span class="sv-qn">{num}</span>{E(label)}</legend>{hp}<div class="{cls}">{opts}</div>{msg}</fieldset>'

def survey_page():
    Q = {q[0]: q for q in SURVEY_Q}
    action = f"https://docs.google.com/forms/d/e/{SURVEY_FORM_ID}/formResponse" if SURVEY_FORM_ID else ""
    n = len(SURVEY_STEPS)
    steps = ""
    for i, (title, keys) in enumerate(SURVEY_STEPS):
        steps += (f'<section class="sv-step" data-step="{i}" aria-labelledby="sv-s{i}"><h2 class="sv-step-h" id="sv-s{i}"><span class="ct-n">{i+1}</span>{E(title)}</h2>'
                  + "".join(_sv_field(Q[k]) for k in keys) + "</section>")
    hero = f"""<section class="ct-hero sv-hero" data-pd><div class="wrap"><p class="pd-crumbs"><a href="/">Home</a> / <span>Student survey</span></p>{eb("Student survey")}<h1 class="ad-h1"><span class="ln"><span>Tell us how you</span></span><span class="ln"><span>want to learn AI.</span></span></h1>
<p class="ab-lead">We are building a hands-on AI course for students in India, and we want to hear from you first. 15 short questions, about 3 minutes. Most are just a tap.</p>
<ul class="sv-facts"><li>{pi("history",16)} About 3 minutes</li><li>{pi("shield",16)} No name, email or phone</li><li>{pi("check",16)} Anonymous</li></ul></div></section>"""
    form = f"""<div class="ct-form sv-card"><div class="sv-prog" aria-hidden="true"><span class="sv-prog-t">Step <b data-sv-n>1</b> of {n}</span><span class="sv-bar"><i data-sv-bar></i></span></div>
<div id="sv-err" class="err-sum" role="alert" hidden></div>
<form id="survey" class="form sv-form" method="post" action="{action}" target="_blank" novalidate data-steps="{n}">
<input type="hidden" name="pageHistory" value="{SURVEY_PAGES_YES}" data-yes="{SURVEY_PAGES_YES}" data-no="{SURVEY_PAGES_NO}" data-q5="{_sv_name('q5')}">
<div class="sv-hp" aria-hidden="true"><label for="sv-web">Leave this empty</label><input id="sv-web" tabindex="-1" autocomplete="off"></div>
{steps}
<div class="sv-nav"><button type="button" class="sv-back" data-sv-back hidden>Back</button><button type="button" class="btn btn-primary sv-next" data-sv-next hidden>Next <i aria-hidden="true">→</i></button><button type="submit" class="btn btn-primary sv-send" id="sv-send">Send my answers <i aria-hidden="true">→</i></button></div>
<p class="sv-note">Your answers are anonymous and help us plan the course. See our <a href="/privacy#l5">privacy policy</a>.</p>
</form>
<div id="sv-ok" class="ok sv-ok" role="status"><span class="sv-ok-ic">{pi("check",28)}</span><h2>Thank you!</h2><p>Your answers will help us build a course that actually works for students like you.</p><div class="pd-actions"><a class="le-btn le-btn--p" href="/programs">See our programs {ARW}</a><a class="le-btn le-btn--s" href="/contact">Talk to us</a></div></div>
</div>"""
    body = hero + f'<section class="pd-sec sv-sec" data-pd><div class="wrap sv-wrap">{form}</div></section>'
    return layout("/survey", "Student survey: how do you want to learn AI?", body, "none",
                  desc="A 3-minute anonymous survey for students in India. Tell us how you learn, what goes wrong with courses, and what you want from an AI course.")
