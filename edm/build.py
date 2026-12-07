"""Build one ready-to-send holiday email (EDM) per client from edm/template.html.

Each email greets the client by name and links to their own route of the game
(e.g. https://<host>/aldar), so the game opens already personalised.

usage:
  python3 edm/build.py --base https://<where-the-game-is-hosted>
  python3 edm/build.py --base http://localhost:8765        # local preview

writes:
  edm/out/<slug>.html   one email per client (paste into your email tool, or send as HTML)
  edm/out/links.csv     client, link, subject line, preview text (for mail-merge tools)

The hero GIF and logo load from <base>/edm/, so host the game folder as-is.
"""
import argparse, csv, html, pathlib

CLIENTS = [  # (name shown in the email, route slug) - same 25 companies as the game
    ("Aldar", "aldar"), ("Wasl", "wasl"), ("Publicis PH", "publicis-ph"), ("Publicis Japan", "publicis-japan"),
    ("Valtech SG", "valtech-sg"), ("Valtech UAE", "valtech-uae"), ("Moonjar", "moonjar"),
    ("Tribal Experience", "tribal-experience"), ("Roosterpunk", "roosterpunk"), ("Metropolis", "metropolis"),
    ("Mission+", "mission-plus"), ("This is Definition", "this-is-definition"), ("Omnicom", "omnicom"),
    ("Battenhall", "battenhall"), ("BoniPrime", "boniprime"), ("Loft Spaces", "loft-spaces"),
    ("A&R Biz", "ar-biz"), ("Waystone", "waystone"), ("Yumami PH", "yumami-ph"),
    ("Fore Management", "fore-management"),
    ("Hyrewise", "hyrewise"), ("We are Boutique", "we-are-boutique"), ("SJ", "sj"),
    ("Engine Service Design", "engine-service-design"), ("Imerza", "imerza"),
]
SUBJECT = "Wishing you a mighty holiday. Action!"
PREVIEW = "Hi {first}, thank you for this year. That's the short version."


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", required=True, help="public address of the hosted game, no trailing slash")
    ap.add_argument("--first", default="[First name]", help="greeting name, or a mail-merge tag such as *|FNAME|*")
    ap.add_argument("--sender", default="[Sender]", help="who signs the email")
    args = ap.parse_args()
    base = args.base.rstrip("/")
    here = pathlib.Path(__file__).parent
    tpl = (here / "template.html").read_text(encoding="utf-8")
    out = here / "out"; out.mkdir(exist_ok=True)
    rows = []
    for name, slug in CLIENTS:
        url = f"{base}/{slug}"
        page = (tpl.replace("{{CLIENT_NAME}}", html.escape(name))
                   .replace("{{PLAY_URL}}", html.escape(url, quote=True))
                   .replace("{{ASSET_BASE}}", html.escape(base, quote=True))
                   .replace("{{FIRST_NAME}}", html.escape(args.first))
                   .replace("{{SENDER}}", html.escape(args.sender)))
        assert "{{" not in page, f"unfilled placeholder in {slug}"
        (out / f"{slug}.html").write_text(page, encoding="utf-8")
        rows.append([name, url, SUBJECT, PREVIEW.format(first=args.first)])
    with open(out / "links.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f); w.writerow(["client", "link", "subject", "preview_text"]); w.writerows(rows)
    print(f"{len(rows)} emails -> {out}  (largest {max((out / f'{s}.html').stat().st_size for _, s in CLIENTS)} bytes)")


if __name__ == "__main__":
    main()
