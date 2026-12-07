"""Build Outlook-ready drafts of the holiday email from edm/outlook-template.html.

Plain Outlook email: every word is live text in Outlook's font (Aptos), and the two GIFs
(edm/hero.gif, and edm/button.gif as the link after "in your browser:") are embedded in the message, so nothing has to be hosted.
Each .eml opens in Outlook as a new, unsent message: fill in To, check the name, press Send.

usage:   python3 edm/build_outlook.py [--first "[First name]"] [--sender "[Sender]"]
writes:  edm/outlook/<slug>.eml         one draft per company, with its own game link
         edm/outlook/_any-company.eml   one draft with the main link and "[Company]"
         edm/outlook/preview.html       the same email as a web page, for a look in the browser
"""
import argparse, base64, html, pathlib, sys
from email.message import EmailMessage

HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str(HERE))
from build import CLIENTS, SUBJECT  # noqa: E402

LIVE = "https://tuncarp-mighty-holiday-action.netlify.app"


def fill(tpl, company, url, first, sender, hero, button):
    return (tpl.replace("{{CLIENT_NAME}}", html.escape(company)).replace("{{PLAY_URL}}", html.escape(url, quote=True))
               .replace("{{FIRST_NAME}}", html.escape(first)).replace("{{SENDER}}", html.escape(sender))
               .replace("{{HERO}}", hero).replace("{{BUTTON}}", button))


def draft(page, hero_cid, button_cid, company):
    m = EmailMessage()
    m["Subject"] = SUBJECT
    m["X-Unsent"] = "1"      # Outlook opens it as a new message ready to send, not as a received one
    m.set_content(f"Thank you for this year. Play Mighty Holiday Action: {company}")
    m.add_alternative(page, subtype="html")
    part = m.get_payload()[1]
    for cid, name in ((hero_cid, "hero.gif"), (button_cid, "button.gif")):
        part.add_related((HERE / name).read_bytes(), "image", "gif", cid=cid, filename=name, disposition="inline")
    return m


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--first", default="[First name]")
    ap.add_argument("--sender", default="[Sender]")
    a = ap.parse_args()
    tpl = (HERE / "outlook-template.html").read_text(encoding="utf-8")
    out = HERE / "outlook"; out.mkdir(exist_ok=True)
    hc, tc = "<hero.gif@mighty-holiday>", "<button.gif@mighty-holiday>"   # short fixed ids: Outlook matches cid: links to these
    src = lambda c: "cid:" + c[1:-1]
    jobs = [("[Company]", LIVE, "_any-company")] + [(n, f"{LIVE}/{s}", s) for n, s in CLIENTS]
    for company, url, slug in jobs:
        page = fill(tpl, company, url, a.first, a.sender, src(hc), src(tc))
        assert "{{" not in page
        (out / f"{slug}.eml").write_bytes(bytes(draft(page, hc, tc, company)))
    b64 = lambda n: "data:image/gif;base64," + base64.b64encode((HERE / n).read_bytes()).decode()
    (out / "preview.html").write_text(fill(tpl, "[Company]", LIVE, a.first, a.sender, b64("hero.gif"), b64("button.gif")), encoding="utf-8")
    print(f"{len(jobs)} Outlook drafts -> {out}")


if __name__ == "__main__":
    main()
