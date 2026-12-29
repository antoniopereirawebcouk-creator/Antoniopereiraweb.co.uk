#!/usr/bin/env python3
"""Read-only HTTPS contract monitor for the APW institutional public release."""
import concurrent.futures
import hashlib
from pathlib import Path
import re
import ssl
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from html.parser import HTMLParser

ORIGIN = "https://antoniopereiraweb.co.uk"
GUIDE_PAIRS = (("/guides/", "/pt/guias/"),
               ("/guides/google-maps-jersey-uk/", "/pt/guias/google-maps-jersey-reino-unido/"),
               ("/guides/get-more-customers-from-google/", "/pt/guias/conseguir-clientes-atraves-do-google/"),
               ("/guides/holiday-let-cleaning-handover-checklist/", "/pt/guias/checklist-entrega-limpeza-alojamento/"))
GUIDES = tuple(route for pair in GUIDE_PAIRS for route in pair)
SERVICE_PAIRS = (('/services/', '/pt/servicos/'), ('/services/web-design-jersey/', '/pt/servicos/criacao-websites-jersey/'), ('/services/seo-services-jersey/', '/pt/servicos/servicos-seo-jersey/'), ('/services/ai-consultant-jersey/', '/pt/servicos/consultoria-ia-jersey/'), ('/services/business-automation-jersey/', '/pt/servicos/automacao-empresarial-jersey/'), ('/services/google-maps-optimisation-jersey/', '/pt/servicos/otimizacao-google-maps-jersey/'), ('/services/crm-systems-jersey/', '/pt/servicos/sistemas-crm-jersey/'))
SERVICE_PAIRS += (("/services/ai-receptionist-alba/", "/pt/servicos/rececionista-virtual-alba/"), ("/services/website-repairs/", "/pt/servicos/correcoes-websites/"), ("/services/digital-transformation-packages/", "/pt/servicos/pacotes-transformacao-digital/"))
SERVICES = tuple(route for pair in SERVICE_PAIRS for route in pair)
EXTRA_PAIRS = (("/experience/", "/pt/experimentar/"), ("/about/", "/pt/sobre/"))
EXTRAS = tuple(route for pair in EXTRA_PAIRS for route in pair)
PAGES = ("/", "/pt/", "/demo/", "/pt/demo/", "/privacy.html", "/terms.html", "/voice-agent-demo/", *GUIDES, *SERVICES, *EXTRAS)
PAIRS = {"/": ("/", "/pt/"), "/pt/": ("/", "/pt/"),
         "/demo/": ("/demo/", "/pt/demo/"), "/pt/demo/": ("/demo/", "/pt/demo/")}
PAIRS.update({route: pair for pair in (*GUIDE_PAIRS, *SERVICE_PAIRS, *EXTRA_PAIRS) for route in pair})
GUIDE_SOURCES = {
    f"https://support.google.com/business/answer/{number}?hl={lang}"
    for number in ("7091", "3038177", "3474122") for lang in ("en-GB", "pt-PT")
} | {"https://developers.google.com/search/docs/fundamentals/ai-optimization-guide",
     "https://support.google.com/webmasters/answer/7576553"}
FDE_PAGES = ("/experience/fde/", "/pt/experimentar/fde/")
FDE_ASSETS = tuple(route + name for route in FDE_PAGES for name in ("fde.css", "fde.js"))
FDE_HASHES = {
    "/experience/fde/fde.js": "9987c716f28acffed653d06e63d8d066a9d9488fca99d3661d58d0f8b0dc2cf9",
    "/pt/experimentar/fde/fde.js": "0e7b6a391fc859b78aee610b2227ba159fea7e500a1225789128c78ee488d554",
    **{route + "fde.css": "4136ec01523c9a1a07907776336940d2db5212e1518e5c23c517a86b86d484ff" for route in FDE_PAGES},
}
MOTION_HASHES = {
    "/premium-motion-v2.css": "f25a7ceca5e1226c5b60b2e13853319364e80d3c341c0deee50f0cf1acf7da2b",
    "/premium-motion-v2.js": "3c60b81b12fb555f9247c1bda1cec80444e0314a30771317fbe5511a985eaa84",
    "/apw-cinema.css": "147d7793761e19f74d16e1f83ad04812fd97fd660a8ec365eb76f3bf56560faf",
    "/apw-cinema.js": "e02ccb1591081b20a1177f8cca4ccbf2e8e04fdf580c55dc47fa9c04b0302b19",
}
MOTION_ASSETS = tuple(MOTION_HASHES)
ASSETS = (*FDE_ASSETS, *MOTION_ASSETS, "/fonts/manrope.woff2", "/premium-redesign-v1.css", "/media/premium-service-seo.webp", "/media/premium-service-alba.webp", "/media/premium-service-repairs.webp", "/media/premium-service-packages.webp", "/media/premium-service-web.webp", "/media/premium-service-automation.webp", "/media/premium-service-crm.webp", "/media/premium-service-ai.webp", "/media/bento-web.webp", "/media/bento-visibility.webp", "/media/bento-ai.webp", "/media/bento-automation.webp", "/voice-agent-demo/receptionist.js", "/voice-agent-demo/receptionist.css", "/guides/close-out-checklist.js", "/guides/close-out-checklist.css", "/guide.css", "/app.js", "/styles.css", "/commercial-packages-v1.css", "/demo/demo.js", "/demo/demo.css", "/legal.css",
          "/favicon.svg", "/apw-mark.svg", "/media/apw-intro.mp4", "/media/apw-poster.webp",
          "/media/apw-architecture.webp", "/favicon.ico", "/apple-touch-icon.png",
          "/site.webmanifest", "/android-chrome-192x192.png", "/android-chrome-512x512.png")
PORTFOLIO = tuple(f"/assets/portfolio/{sector}{suffix}.webp" for sector in ("cleaning", "construction", "garage") for suffix in ("", "-pt"))
SOCIAL_CARD = "/media/apw-social-card.png"
TARGETS = (*PAGES, *FDE_PAGES, "/robots.txt", "/sitemap.xml", *ASSETS, *PORTFOLIO)
MAX = {**dict.fromkeys((*PAGES, *FDE_PAGES), 96*1024), **dict.fromkeys(FDE_ASSETS, 64*1024), **dict.fromkeys(MOTION_ASSETS, 24*1024), **dict.fromkeys(PORTFOLIO, 36000), "/styles.css": 128*1024, "/commercial-packages-v1.css": 16*1024,
       "/media/apw-intro.mp4": 2*1024*1024}
PACKAGES_CSS_HASH = "dcafd0aa033ce5328ed352b138ecb8a17afe377b6ac0fa51b6c3dfd1232d719c"
APPROVED_ENQUIRY_MAILTO = 'mailto:info@antoniopereiraweb.co.uk?subject=Business%20project%20enquiry'
APPROVED_ENQUIRY_MAILTO_PT = 'mailto:info@antoniopereiraweb.co.uk?subject=Pedido%20de%20or%C3%A7amento'
APPROVED_WHATSAPP = {'en': 'https://wa.me/447700704591?text=Hi%2C%20I%E2%80%99d%20like%20to%20discuss%20a%20project%20for%20my%20business.', 'pt': 'https://wa.me/447700704591?text=Ol%C3%A1%2C%20gostaria%20de%20falar%20sobre%20um%20projeto%20para%20a%20minha%20empresa.'}
LEGAL_EXTERNAL = {
    "https://www.whatsapp.com/legal/privacy-policy",
    "https://policies.google.com/privacy?hl=en-GB",
    "https://policies.google.com/privacy?hl=pt-PT",
    "mailto:info@antoniopereiraweb.co.uk?subject=Privacy%20enquiry",
    "https://www.zoho.com/privacy.html",
    "https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages",
    "https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement",
    "https://jerseyoic.org/guidance/data-protection/individual-rights/individual-rights-what-they-are-how-to-exercise-them-and-how-to-manage-them",
    "https://portal.jerseyoic.org/make-a-complaint/",
}
PRICE = re.compile(r"(?:[£$€]\s*\d|\b(?:GBP|EUR|USD)\s*\d|\d[\d.,]*\s*(?:GBP|EUR|USD)\b)", re.I)
# Exact approved enquiry-only sections; mirrored by institutional-quality.test.mjs.
APPROVED_OFFER_SECTIONS = {
    "/services/website-repairs/": """<section aria-labelledby="fixed-offers-heading" id="fixed-offers">
        <h2 id="fixed-offers-heading">Fixed-price website fixes</h2>
        <p><strong>£125 · Mobile Enquiry Fix</strong><br>Fix the path from one page to your existing quote or contact option. For fixes scoped to two hours or less, with mobile and desktop tests and before-and-after evidence.</p>
        <p><strong>£150 · Local SEO Fix</strong><br>Improve one service page’s title, meta description, internal links and basic indexing issues, as needed. No search ranking guarantees.</p>
        <p>Enquiries welcome from Jersey and the UK. Scope and payment terms agreed in writing before work starts.</p>
      </section>""",
    "/pt/servicos/correcoes-websites/": """<section aria-labelledby="fixed-offers-heading" id="fixed-offers">
        <h2 id="fixed-offers-heading">Correções de website a preço fixo</h2>
        <p><strong>£125 · Corrigir pedidos de orçamento no telemóvel</strong><br>Corrijo o percurso de uma página até à opção de orçamento ou contacto existente. Para correções de até duas horas, com testes em telemóvel e computador e prova do antes e depois.</p>
        <p><strong>£150 · Correção de SEO local</strong><br>Melhoro o título, a descrição e as ligações internas de uma página de serviço e corrijo problemas básicos de indexação, conforme o diagnóstico. Sem garantias de posição nas pesquisas.</p>
        <p>Aceito pedidos de Jersey e do Reino Unido. O âmbito e as condições de pagamento são acordados por escrito antes de começar.</p>
      </section>""",
}
APPROVED_PACKAGE_SECTIONS = {
    "/services/digital-transformation-packages/": """<section class="wrap section packages-section" id="commercial-packages" aria-labelledby="packages-heading">
    <header class="section-head">
      <div><p class="kicker">SCOPED PROJECTS &amp; ONGOING CARE</p><h2 id="packages-heading">Choose a practical starting point.</h2></div>
      <p class="section-note">Three complementary packages for small businesses. The existing fixed-price website fixes remain available.</p>
    </header>
    <div class="package-grid">
      <article class="package-card" aria-labelledby="package-essentials">
        <p class="package-label">01 · Website foundation</p>
        <h3 id="package-essentials">Digital Essentials</h3>
        <p class="package-price">£500</p>
        <p>One new or improved page (up to 600 words), clear call to action using the existing contact option or form, basic SEO, and mobile and desktop quality checks.</p>
        <ul class="package-details"><li>One revision; maximum 6 hours.</li><li>Estimated delivery: 1–2 weeks.</li></ul>
        <p class="package-payment"><strong>Payment:</strong> £250 at the start and £250 on delivery.</p>
        <a class="button button-quiet" href="#consultation" aria-label="Request a quote for Digital Essentials">Request a quote</a>
      </article>
      <article class="package-card package-featured" aria-labelledby="package-conversion">
        <p class="package-label">02 · Customer enquiry and workflow</p>
        <h3 id="package-conversion">Conversion &amp; Workflow</h3>
        <p class="package-price">£1,250</p>
        <p>Up to three pages with copy and SEO; one structured form or enquiry; one PDF or three follow-up drafts; one simple workflow using existing tools, with human review, tests and handover.</p>
        <ul class="package-details"><li>One revision per phase; maximum 16 hours.</li><li>Estimated delivery: 3–4 weeks.</li></ul>
        <p class="package-payment"><strong>Payment:</strong> £500 at the start, £500 after phase 1 and £250 on delivery.</p>
        <a class="button primary" href="#consultation" aria-label="Request a quote for Conversion and Workflow">Request a quote</a>
      </article>
      <article class="package-card" aria-labelledby="package-growth">
        <p class="package-label">03 · Monthly improvement</p>
        <h3 id="package-growth">Growth Care</h3>
        <p class="package-price">£400/month</p>
        <p>One SEO improvement and one conversion or process improvement, plus quality checks, monitoring and a report.</p>
        <ul class="package-details"><li>Up to 4 hours per month.</li><li>Payment at the start of each agreed month; renewal by explicit agreement.</li></ul>
        <p class="package-payment"><strong>Scope:</strong> agree the month's two improvements before work starts.</p>
        <a class="button button-quiet" href="#consultation" aria-label="Request a quote for Growth Care">Request a quote</a>
      </article>
    </div>
    <p class="package-note">All estimates are subject to access and availability. Scope, payment terms and any exclusions are confirmed in writing before work begins. No paid tools or additional charges are assumed; no guarantees of rankings, savings or sales. These are quote enquiries only, with no automatic payment or contract.</p>
  </section>""",
    "/pt/servicos/pacotes-transformacao-digital/": """<section class="wrap section packages-section" id="commercial-packages" aria-labelledby="packages-heading">
    <header class="section-head">
      <div><p class="kicker">PROJETOS DELIMITADOS E ACOMPANHAMENTO</p><h2 id="packages-heading">Escolhe um ponto de partida.</h2></div>
      <p class="section-note">Três pacotes complementares para pequenas empresas. As correções de website a preço fixo continuam disponíveis.</p>
    </header>
    <div class="package-grid">
      <article class="package-card" aria-labelledby="package-essentials">
        <p class="package-label">01 · Base digital</p>
        <h3 id="package-essentials">Digital Essentials</h3>
        <p class="package-price">£500</p>
        <p>Uma página nova ou melhorada (até 600 palavras), chamada para ação através do contacto ou formulário existente, SEO básico e testes de qualidade no telemóvel e computador.</p>
        <ul class="package-details"><li>Uma revisão; máximo de 6 horas.</li><li>Entrega estimada: 1–2 semanas.</li></ul>
        <p class="package-payment"><strong>Pagamento:</strong> £250 no início e £250 na entrega.</p>
        <a class="button button-quiet" href="#consultation" aria-label="Pedir orçamento para Digital Essentials">Pedir orçamento</a>
      </article>
      <article class="package-card package-featured" aria-labelledby="package-conversion">
        <p class="package-label">02 · Conversão e processos</p>
        <h3 id="package-conversion">Conversion &amp; Workflow</h3>
        <p class="package-price">£1.250</p>
        <p>Até três páginas com texto e SEO; um formulário ou pedido estruturado; um PDF ou três rascunhos de seguimento; um fluxo de trabalho simples com ferramentas existentes, revisão humana, testes e passagem de conhecimento.</p>
        <ul class="package-details"><li>Uma revisão por fase; máximo de 16 horas.</li><li>Entrega estimada: 3–4 semanas.</li></ul>
        <p class="package-payment"><strong>Pagamento:</strong> £500 no início, £500 após a fase 1 e £250 na entrega.</p>
        <a class="button primary" href="#consultation" aria-label="Pedir orçamento para Conversion and Workflow">Pedir orçamento</a>
      </article>
      <article class="package-card" aria-labelledby="package-growth">
        <p class="package-label">03 · Melhoria mensal</p>
        <h3 id="package-growth">Growth Care</h3>
        <p class="package-price">£400/mês</p>
        <p>Uma melhoria de SEO e uma melhoria de conversão ou processo, além de testes de qualidade, monitorização e um relatório.</p>
        <ul class="package-details"><li>Até 4 horas por mês.</li><li>Pagamento no início de cada mês acordado; renovação por acordo expresso.</li></ul>
        <p class="package-payment"><strong>Âmbito:</strong> as duas melhorias do mês são acordadas antes de iniciar.</p>
        <a class="button button-quiet" href="#consultation" aria-label="Pedir orçamento para Growth Care">Pedir orçamento</a>
      </article>
    </div>
    <p class="package-note">Todas as estimativas dependem do acesso e da disponibilidade. O âmbito, os pagamentos e eventuais exclusões são acordados por escrito antes de começar. Não se pressupõem ferramentas pagas nem encargos adicionais; sem garantias de posições nas pesquisas, poupanças ou vendas. Apenas pedidos de orçamento, sem pagamento automático nem contrato.</p>
  </section>""",
}
APPROVED_SAMPLE_PARAGRAPHS = {
    "/guides/holiday-let-cleaning-handover-checklist/": "<p>The checklist above is free. Cleaning Visit Close-Out is the full internal business-use template for recording exceptions, agreed extras, ownership and follow-up, priced at £4.99 per company. Request a free sample for your business before deciding whether to purchase. This page does not sell or take payment.</p>",
    "/pt/guias/checklist-entrega-limpeza-alojamento/": "<p>A checklist acima é gratuita. Cleaning Visit Close-Out é o modelo integral de utilização interna empresarial para registar exceções, extras, responsáveis e seguimento, por £4,99 por empresa. Pede uma amostra gratuita para a tua empresa antes de decidir comprar. Esta página não realiza vendas nem recebe pagamentos.</p>"
}
APPROVED_SAMPLE_MAILTO = {
    "/guides/holiday-let-cleaning-handover-checklist/": "mailto:info@antoniopereiraweb.co.uk?subject=Cleaning%20Visit%20Close-Out%20%E2%80%94%20checklist%20sample%20%28EN%29",
    "/pt/guias/checklist-entrega-limpeza-alojamento/": "mailto:info@antoniopereiraweb.co.uk?subject=Cleaning%20Visit%20Close-Out%20%E2%80%94%20checklist%20sample%20%28PT%29"
}
POSTCODE = re.compile(r"\bJE[1-5]\s*\d[A-Z]{2}\b", re.I)
SLOW = 4.5
TIMEOUT = 18
BODY_LIMIT = 3 * 1024 * 1024


class Fault(Exception):
    pass


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


class Document(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.tags = []
        self.text = []
        self.ids = set()
        self.refs = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.tags.append((tag, a))
        if a.get("id"):
            self.ids.add(a["id"])
        for attr in ("href", "src", "poster"):
            if a.get(attr):
                self.refs.append((tag, attr, a[attr]))

    def handle_data(self, data):
        self.text.append(data)


def parse(body):
    d = Document()
    d.source = body.decode("utf-8")
    d.feed(d.source)
    return d


def fetch(route, timeout=TIMEOUT):
    if route not in (*TARGETS, SOCIAL_CARD):
        raise Fault("TARGET_NOT_ALLOWLISTED")
    req = urllib.request.Request(ORIGIN + route, headers={
        "User-Agent": "Antonio-Pereira-Public-Monitor/1.0",
        "Accept-Encoding": "identity", "Cache-Control": "no-cache",
    })
    try:
        start = time.monotonic()
        with urllib.request.build_opener(NoRedirect()).open(req, timeout=timeout) as r:
            # Response-header latency, not Core Web Vitals or lab page-load time.
            timing = time.monotonic() - start
            if r.status != 200:
                raise Fault("UNEXPECTED_HTTP_STATUS")
            expected_type = {"html": "text/html", "css": "text/css", "mp4": "video/mp4",
                             "webp": "image/webp", "svg": "image/svg+xml", "png": "image/png", "txt": "text/plain"}
            extension = "html" if route in (*PAGES, *FDE_PAGES) else route.rsplit(".", 1)[-1]
            mime = r.headers.get_content_type()
            if ((extension in expected_type and mime != expected_type[extension])
                or (extension == "js" and mime not in {"text/javascript","application/javascript"})
                or (extension == "xml" and mime not in {"text/xml","application/xml"})
                or (extension == "woff2" and mime not in {"font/woff2", "application/font-woff2"})):
                raise Fault("UNEXPECTED_CONTENT_TYPE")
            if route in PAGES and "noindex" in r.headers.get("X-Robots-Tag", "").lower():
                raise Fault("SEO_NOINDEX_HEADER")
            body = r.read(BODY_LIMIT+1)
            if len(body) > BODY_LIMIT:
                raise Fault("PERFORMANCE_RESPONSE_OVER_LIMIT")
            if not body:
                raise Fault("EMPTY_RESPONSE")
            return body, timing
    except urllib.error.HTTPError as e:
        if 300 <= e.code < 400:
            raise Fault("UNEXPECTED_REDIRECT") from None
        raise Fault("HTTP_" + str(e.code)) from None
    except urllib.error.URLError as e:
        if isinstance(e.reason, ssl.SSLError):
            raise Fault("TLS_VALIDATION") from None
        raise Fault("TIMEOUT" if isinstance(e.reason, TimeoutError) else "NETWORK_ERROR") from None
    except TimeoutError:
        raise Fault("TIMEOUT") from None
    except OSError:
        raise Fault("NETWORK_ERROR") from None


def retry(get, route, sleep=time.sleep):
    try:
        return get(route)
    except Fault:
        sleep(2)
        return get(route)


def timed(get, route, sleep=time.sleep):
    first = retry(get, route, sleep)
    slow = False
    if first[1] > SLOW:
        sleep(2)
        slow = retry(get, route, sleep)[1] > SLOW
    return first, slow


def has_unapproved_price(route, doc, visible_text):
    approved = APPROVED_OFFER_SECTIONS.get(route) or APPROVED_SAMPLE_PARAGRAPHS.get(route) or APPROVED_PACKAGE_SECTIONS.get(route)
    if not approved:
        return bool(PRICE.search(visible_text))
    parts = doc.source.split(approved)
    if len(parts) != 2:
        return bool(PRICE.search(visible_text))
    # Neutralise only prices in the exact, route-specific approved block.
    source = parts[0] + approved.replace("£", "") + parts[1]
    price_doc = Document()
    price_doc.feed(source)
    return bool(PRICE.search(" ".join(" ".join(price_doc.text).split())))


# Exact bounded demo fields: no contact details, editable text, form submission or persistence.
FDE_NUMERIC = {
    "party": ("1", "500", "1", "11"), "contact": ("1", "500", "1", "12"),
    "reservation": ("1", "500", "1", "11"), "volume": ("0", "10000", "1", "30"),
    "rate": ("0", "1000", "0.5", "18"), "before": ("0", "480", "0.5", "10"),
    "after": ("0", "480", "0.5", "4"),
}
FDE_SELECTS = ("request", "channel", "timing", "details")
FDE_BUTTONS = ("run", "scenario", "reset", "enqueue", "clear")
FDE_CSP = {"default-src 'none'", "style-src 'self'", "script-src 'self'",
           "connect-src 'none'", "form-action 'none'", "base-uri 'none'",
           "img-src 'none'", "object-src 'none'"}


def audit_fde_asset(route, body):
    """Pin each independently validated local-only JS/CSS asset to reviewed bytes."""
    issues = set()
    if hashlib.sha256(body).hexdigest() != FDE_HASHES[route]:
        issues.add(("SECURITY", "FDE_ASSET_DIGEST_MISMATCH"))
    if route.endswith(".js") and re.search(
        rb"\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|localStorage|sessionStorage|indexedDB|CookieStore|getUserMedia|cookie)\b",
        body, flags=re.I
    ):
        issues.add(("SECURITY", "FDE_NETWORK_OR_STORAGE"))
    return issues


def audit_fde_page(route, doc):
    issues = set()
    pt = route.startswith("/pt/")
    meta = {}
    inputs, selects, buttons, scripts, styles = [], [], [], [], []
    texts = " ".join(doc.text).lower()
    for tag, a in doc.tags:
        if tag in {"form", "textarea", "iframe", "object", "embed", "base", "video", "audio"} or any(
            key.startswith("on") or key in {"contenteditable", "srcdoc", "style", "form", "formaction", "name"} and tag in {"input", "select", "button"} for key in a
        ):
            issues.add(("SECURITY", "FDE_INTERACTIVE_DATA_OR_EMBED"))
        if any(key.startswith("on") or key in {"contenteditable", "srcdoc", "style"} for key in a):
            issues.add(("SECURITY", "FDE_INLINE_CODE"))
        if tag == "meta":
            key = (a.get("name") or a.get("http-equiv") or "").lower()
            meta.setdefault(key, []).append(a.get("content") or "")
            if key == "refresh":
                issues.add(("SECURITY", "META_REDIRECT"))
        if tag == "input":
            inputs.append(a.get("id") or "")
            expected = FDE_NUMERIC.get(a.get("id"))
            if not expected or a.get("type") != "number" or tuple(a.get(k) for k in ("min", "max", "step", "value")) != expected:
                issues.add(("SECURITY", "FDE_UNAPPROVED_INPUT"))
        elif tag == "select":
            selects.append(a.get("id") or "")
            if set(a) != {"id"}:
                issues.add(("SECURITY", "FDE_UNAPPROVED_SELECT"))
        elif tag == "button":
            buttons.append(a.get("id") or "")
            if a.get("type") != "button":
                issues.add(("SECURITY", "FDE_UNAPPROVED_BUTTON"))
        elif tag == "script":
            scripts.append(a.get("src"))
        elif tag == "link":
            styles.append((a.get("rel"), a.get("href")))
    if sorted(inputs) != sorted(FDE_NUMERIC) or sorted(selects) != sorted(FDE_SELECTS) or sorted(buttons) != sorted(FDE_BUTTONS):
        issues.add(("FUNCTION", "FDE_CONTROLS_CHANGED"))
    if scripts != ["./fde.js"] or styles != [("stylesheet", "./fde.css")]:
        issues.add(("SECURITY", "FDE_UNAPPROVED_ASSETS"))
    if meta.get("robots") != ["noindex,nofollow"]:
        issues.add(("SEO", "FDE_NOINDEX_MISSING"))
    policies = meta.get("content-security-policy", [])
    directives = [" ".join(d.split()) for p in policies for d in p.split(";") if d.strip()]
    if len(policies) != 1 or len(directives) != len(FDE_CSP) or set(directives) != FDE_CSP:
        issues.add(("SECURITY", "CSP_REGRESSION"))
    required = ("simulação fictícia", "não são solicitados dados pessoais", "sem mensagens, marcações, integrações ou armazenamento persistente", "não é um agente de ia", "não constitui uma oferta nem um contrato") if pt else (
        "fictional simulation", "no personal information is requested", "no messages, bookings, integrations or persistent storage", "not an ai agent", "no offer or contract")
    if not all(part in texts for part in required):
        issues.add(("FUNCTION", "FDE_DISCLAIMER_MISSING"))
    links = [ref for tag, _, ref in doc.refs if tag == "a"]
    if links != (["/pt/experimentar/", "/experience/fde/"] if pt else ["/experience/", "/pt/experimentar/fde/"]):
        issues.add(("FUNCTION", "FDE_NAVIGATION_CHANGED"))
    if POSTCODE.search(texts) or PRICE.search(texts):
        issues.add(("SECURITY", "FDE_UNAPPROVED_PRICE_OR_ADDRESS"))
    return issues


def audit_page(route, doc):
    if route in FDE_PAGES:
        return audit_fde_page(route, doc)
    issues = set()
    txt = " ".join(" ".join(doc.text).split())
    meta = {}
    canonical, alt = [], {}
    for tag, a in doc.tags:
        if tag in {"form", "input", "textarea", "iframe", "object", "embed", "base"}:
            issues.add(("SECURITY", "INTERACTIVE_DATA_OR_EMBED"))
        if tag == "meta":
            key = (a.get("name") or a.get("http-equiv") or a.get("property") or "").lower()
            meta.setdefault(key, []).append(a.get("content") or "")
        if tag == "link" and a.get("rel") == "canonical":
            canonical.append(a.get("href"))
        if tag == "link" and a.get("rel") == "alternate" and a.get("hreflang"):
            alt.setdefault(a["hreflang"], []).append(a.get("href"))
    if route in {"/", "/pt/"} and "og:image" in meta:
        # The production graph checks the home metadata after the new card is advertised.
        if meta.get("og:image") != [ORIGIN + SOCIAL_CARD]:
            issues.add(("SEO", "UNEXPECTED_SOCIAL_IMAGE"))
    if canonical != [ORIGIN + route] or not any(meta.get("description", [])):
        issues.add(("SEO", "CANONICAL_OR_DESCRIPTION"))
    if any("noindex" in s.lower() for s in meta.get("robots", []) + meta.get("googlebot", [])):
        issues.add(("SEO", "NOINDEX"))
    if has_unapproved_price(route, doc, txt) or any(tag == "a" and ref in {"#pricing", "/#pricing", "/pt/#pricing"}
                                for tag, _, ref in doc.refs):
        issues.add(("SECURITY", "PRICE_OR_LEGACY_NAV"))
    if route in APPROVED_PACKAGE_SECTIONS and '<main id="main"' in doc.source:
        if doc.source.count(APPROVED_PACKAGE_SECTIONS[route]) != 1:
            issues.add(("FUNCTION", "APPROVED_PACKAGES_MISSING_OR_CHANGED"))
        if doc.source.count('<link rel="stylesheet" href="/commercial-packages-v1.css">') != 1:
            issues.add(("FUNCTION", "APPROVED_PACKAGES_STYLE_MISSING"))
    if POSTCODE.search(txt):
        issues.add(("LEGAL", "POSTCODE_REVIEW"))
    if route in PAIRS:
        en, pt = PAIRS[route]
        if alt != {"en": [ORIGIN+en], "pt": [ORIGIN+pt], "x-default": [ORIGIN+en]}:
            issues.add(("SEO", "BILINGUAL_ALTERNATES"))
    if route in PAIRS or route == "/voice-agent-demo/":
        policies = meta.get("content-security-policy", [])
        script_policy = "script-src 'none'" if route in (*SERVICES, *EXTRAS) else "script-src 'self'"
        required = {"default-src 'self'", script_policy, "connect-src 'none'",
                    "object-src 'none'", "base-uri 'none'", "form-action 'none'"}
        directives = [" ".join(d.split()) for p in policies for d in p.split(";") if d.strip()]
        if len(policies) != 1 or not required <= set(directives) or len({d.split()[0] for d in directives}) != len(directives):
            issues.add(("SECURITY", "CSP_REGRESSION"))
        if any(tag == "meta" and "refresh" == (a.get("http-equiv") or "").lower()
               for tag, a in doc.tags):
            issues.add(("SECURITY", "META_REDIRECT"))
    approved_email = APPROVED_ENQUIRY_MAILTO_PT if route.startswith('/pt/') else APPROVED_ENQUIRY_MAILTO
    if route in {"/", "/pt/"}:
        if any(doc.source.count(marker) != 1 for marker in (
            'id="cinema-alba"', 'id="cinema-products-title"',
            '<link rel="stylesheet" href="/apw-cinema.css">', '<script src="/apw-cinema.js" defer></script>',
            '<link rel="stylesheet" href="/premium-motion-v2.css">', '<script src="/premium-motion-v2.js" defer></script>'
        )):
            issues.add(("FUNCTION", "APPROVED_CINEMATIC_HOME_MISSING"))
        demo = "/demo/" if route == "/" else "/pt/demo/"
        anchors = {ref.split("#")[0] for tag, _, ref in doc.refs if tag == "a"}
        experience = "/experience/" if route == "/" else "/pt/experimentar/"
        if not {demo, experience, "/privacy.html", "/terms.html"} <= anchors or "consultation" not in doc.ids or doc.source.count('class="premium-card card-') != 8:
            issues.add(("FUNCTION", "INSTITUTIONAL_NAV_MISSING"))
        cta, scope = (('Contact by Email', 'Open to new project enquiries.') if route == '/'
                      else ('Contactar por e-mail', 'Aceito pedidos para novos projetos.'))
        mail_links = [ref for tag, _, ref in doc.refs if tag == "a" and ref.lower().startswith("mailto:")]
        if cta not in txt or scope not in txt or mail_links != [approved_email]:
            issues.add(("FUNCTION", "INSTITUTIONAL_CTA_MISSING"))
    if route in PAGES and route not in {"/privacy.html", "/terms.html"}:
        lang = "pt" if route.startswith("/pt/") else "en"
        wa_links = [ref for tag, _, ref in doc.refs if tag == "a" and urllib.parse.urlsplit(ref).netloc.lower()=="wa.me"]
        if wa_links != [APPROVED_WHATSAPP[lang]]:
            issues.add(("FUNCTION", "APPROVED_WHATSAPP_PATH_MISSING"))
    if route in (*GUIDES, *SERVICES, *EXTRAS, "/voice-agent-demo/"):
        contact = "/pt/#contact" if route.startswith("/pt/") else "/#contact"
        if not any(tag == "a" and ref == contact for tag, _, ref in doc.refs):
            issues.add(("FUNCTION", "JERSEY_CONTACT_PATH_MISSING"))
    if route in APPROVED_SAMPLE_MAILTO:
        mail_links = [ref for tag, _, ref in doc.refs if tag == "a" and ref.lower().startswith("mailto:")]
        if (mail_links != [APPROVED_SAMPLE_MAILTO[route]] or doc.source.count(APPROVED_SAMPLE_PARAGRAPHS[route]) != 1
                or "info@antoniopereiraweb.co.uk" in txt):
            issues.add(("FUNCTION", "SAMPLE_CONTACT_PATH_MISSING"))
    if route == "/voice-agent-demo/":
        if "/voice-agent-demo/receptionist.js" not in {r for tag, _, r in doc.refs if tag == "script"}:
            issues.add(("FUNCTION", "VOICE_DEMO_SCRIPT_MISSING"))
        if not all(word in txt.lower() for word in ("fictional", "no actual calls", "no real appointments", "no microphone access")):
            issues.add(("FUNCTION", "VOICE_DEMO_DISCLAIMER_MISSING"))
    if "/demo/" in route:
        mail_links = [ref for tag, _, ref in doc.refs if tag == "a" and ref.lower().startswith("mailto:")]
        if mail_links != [approved_email]*2 or approved_email.split(":",1)[1].split("?",1)[0] in txt:
            issues.add(("FUNCTION", "DEMO_CONTACT_PATH_MISSING"))
        if "/demo/demo.js" not in {r for tag, _, r in doc.refs if tag == "script"}:
            issues.add(("FUNCTION", "DEMO_SCRIPT_MISSING"))
        if not re.search(r"\b(?:fictional|fictício|fictícios)\b", txt, flags=re.I):
            issues.add(("FUNCTION", "DEMO_DISCLAIMER_MISSING"))
    if route in {"/privacy.html", "/terms.html"}:
        if ("Antonio Pereira" not in txt or not {"english", "portugues"} <= doc.ids
            or (route == "/privacy.html" and ("104300" not in txt or "JOIC" not in txt))):
            issues.add(("LEGAL", "PRIVACY_IDENTITY_OR_BILINGUAL_MISSING" if route == "/privacy.html"
                        else "TERMS_IDENTITY_OR_BILINGUAL_MISSING"))
    return issues


FDE_ALLOWED_LINKS = {"/experience/": "/experience/fde/", "/services/ai-consultant-jersey/": "/experience/fde/", "/pt/experimentar/": "/pt/experimentar/fde/", "/pt/servicos/consultoria-ia-jersey/": "/pt/experimentar/fde/"}

def audit_links(route, doc, docs):
    issues = set()
    for tag, attr, ref in doc.refs:
        if tag == "a" and ((route == "/privacy.html" and ref in LEGAL_EXTERNAL)
                           or (route in {"/", "/pt/", "/demo/", "/pt/demo/"} and ref == (APPROVED_ENQUIRY_MAILTO_PT if route.startswith('/pt/') else APPROVED_ENQUIRY_MAILTO))
                           or (route in PAGES and route not in {"/privacy.html", "/terms.html"}
                               and ref == APPROVED_WHATSAPP["pt" if route.startswith("/pt/") else "en"])
                           or (route in APPROVED_SAMPLE_MAILTO and ref == APPROVED_SAMPLE_MAILTO[route])
                           or (route in GUIDES and ref in GUIDE_SOURCES)
                           or (route in SERVICES and ref == "https://support.google.com/business/answer/7091?hl=en")):
            continue
        url = urllib.parse.urlsplit(urllib.parse.urljoin(ORIGIN + route, ref))
        allowed_query = (tag == "a" and url.path in ("/demo/", "/pt/demo/")
                         and url.query in {"sector=cleaning", "sector=construction", "sector=garage"})
        if url.scheme != "https" or url.netloc != urllib.parse.urlsplit(ORIGIN).netloc:
            issues.add(("SECURITY", "UNAPPROVED_NAVIGATION_TARGET"))
        elif url.path not in TARGETS or (url.query and not allowed_query):
            issues.add(("LINKS", "UNAPPROVED_INTERNAL_TARGET"))
        elif url.path in FDE_PAGES and tag == "a" and not (FDE_ALLOWED_LINKS.get(route) == url.path or route in FDE_PAGES and route != url.path):
            issues.add(("LINKS", "FDE_UNAPPROVED_ENTRY_POINT"))
        elif url.path in FDE_ASSETS and not (route in FDE_PAGES and url.path.startswith(route) and tag in {"script", "link"}):
            issues.add(("SECURITY", "FDE_UNAPPROVED_ASSET_REFERENCE"))
        elif url.fragment and url.path in docs and urllib.parse.unquote(url.fragment) not in docs[url.path].ids:
            issues.add(("LINKS", "MISSING_INTERNAL_FRAGMENT"))
    return issues


def audit_seo(bodies):
    expected = {ORIGIN + p for p in PAGES}
    issues = set()
    if "/robots.txt" in bodies:
        txt = bodies["/robots.txt"].decode("utf-8", errors="replace")
        if (f"Sitemap: {ORIGIN}/sitemap.xml" not in txt.splitlines()
            or any(re.match(r"\s*disallow\s*:\s*/", line, re.I) for line in txt.splitlines())):
            issues.add(("/robots.txt", "SEO", "ROBOTS_POLICY"))
    if "/sitemap.xml" in bodies:
        try:
            nodes = ET.fromstring(bodies["/sitemap.xml"]).findall("./{*}url/{*}loc")
            got = [n.text for n in nodes]
            if set(got) != expected or len(got) != len(expected):
                raise ValueError
        except (ET.ParseError, ValueError):
            issues.add(("/sitemap.xml", "SEO", "SITEMAP_CONTRACT"))
    return issues


def fault_category(code):
    if code.startswith("SEO_"):
        return "SEO"
    if code.startswith("PERFORMANCE_"):
        return "PERFORMANCE"
    if code in {"UNEXPECTED_REDIRECT", "TLS_VALIDATION"}:
        return "SECURITY"
    return "AVAILABILITY"


def advisory(issue):
    return issue[1:] == ("PERFORMANCE", "SLOW_TWICE")


def exit_status(issues):
    return int(any(not advisory(issue) for issue in issues))


def deployment_status(expected, get, attempts=8, pause=12, sleep=time.sleep):
    """Wait for actual release bytes, not for a marker shared by older deploys."""
    routes = ("/sitemap.xml", *PAGES, *FDE_PAGES, *FDE_ASSETS, *MOTION_ASSETS)
    for attempt in range(1, attempts + 1):
        waiting = []
        for route in routes:
            try:
                body, _ = get(route)
            except Fault as error:
                code = str(error)
                if code not in {"HTTP_404", "HTTP_502", "HTTP_503", "HTTP_504", "TIMEOUT", "NETWORK_ERROR"}:
                    return False, ((route, code),)
                waiting.append((route, code))
            else:
                if body != expected[route]:
                    waiting.append((route, "RELEASE_BYTES_DIFFER"))
            if route == "/sitemap.xml" and waiting:
                # Avoid duplicate traffic while the site's root manifest is stale.
                break
        if not waiting:
            print(f"DEPLOY_READY canonical_routes={len(PAGES)} attempt={attempt}")
            return True, ()
        print(f"DEPLOY_WAIT attempt={attempt}/{attempts} {waiting}", flush=True)
        if attempt < attempts:
            sleep(pause)
    return False, tuple(waiting)


def gate():
    root = Path(__file__).resolve().parents[1]
    expected = {route: (root / (route.lstrip("/") + ("index.html" if route.endswith("/") else ""))).read_bytes()
                for route in ("/sitemap.xml", *PAGES, *FDE_PAGES, *FDE_ASSETS, *MOTION_ASSETS)}
    def bounded_fetch(route):
        return fetch(route, timeout=5)
    # Parallelise the bounded read set to keep the verification within the job timeout.
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        cache = {}
        def fetch_release(route):
            if route == "/sitemap.xml":
                cache.clear()
                return bounded_fetch(route)
            if not cache:
                cache.update({p: pool.submit(bounded_fetch, p) for p in (*PAGES, *FDE_PAGES, *FDE_ASSETS, *MOTION_ASSETS)})
            return cache[route].result()
        ok, findings = deployment_status(expected, fetch_release)
    if not ok:
        print("ACTION_REQUIRED DEPLOY_NOT_READY_OR_CHANGED", findings)
    return int(not ok)


def main():
    bodies, docs, issues = {}, {}, set()
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        futures = {pool.submit(timed, fetch, p): p for p in TARGETS}
        for future in concurrent.futures.as_completed(futures):
            path = futures[future]
            try:
                (content, duration), slow = future.result()
                print("OBSERVED", path, "bytes=" + str(len(content)), "header_ms=" + str(round(duration*1000)))
                bodies[path] = content
                if slow:
                    issues.add((path, "PERFORMANCE", "SLOW_TWICE"))
                if len(content) > MAX.get(path, 256*1024):
                    issues.add((path, "PERFORMANCE", "SIZE_BUDGET"))
                if path in MOTION_HASHES and hashlib.sha256(content).hexdigest() != MOTION_HASHES[path]:
                    issues.add((path, "FUNCTION", "MOTION_ASSET_DIGEST_MISMATCH"))
                if path == "/commercial-packages-v1.css" and hashlib.sha256(content).hexdigest() != PACKAGES_CSS_HASH:
                    issues.add((path, "FUNCTION", "PACKAGE_STYLESHEET_DIGEST_MISMATCH"))
                if path in (*PAGES, *FDE_PAGES):
                    docs[path] = parse(content)
                if path in FDE_ASSETS:
                    issues.update((path, kind, code) for kind, code in audit_fde_asset(path, content))
            except Fault as e:
                code = str(e)
                issues.add((path, fault_category(code), code))
            except (ValueError, OSError):
                issues.add((path, "DIAGNOSTIC", "RESPONSE_COULD_NOT_BE_PARSED"))
    for path, doc in docs.items():
        try:
            issues.update((path, kind, code) for kind, code in audit_page(path, doc) | audit_links(path, doc, docs))
        except ValueError:
            issues.add((path, "SECURITY", "MALFORMED_PUBLIC_REFERENCE"))
    issues.update(audit_seo(bodies))
    advertised = any(tag == "meta" and a.get("property") == "og:image" and a.get("content") == ORIGIN+SOCIAL_CARD
                     for doc in docs.values() for tag, a in doc.tags)
    if advertised:
        try:
            (content, duration), slow = timed(fetch, SOCIAL_CARD)
            bodies[SOCIAL_CARD] = content
            print("OBSERVED", SOCIAL_CARD, "bytes=" + str(len(content)), "header_ms=" + str(round(duration*1000)))
            if not content.startswith(b"\x89PNG\r\n\x1a\n") or content[16:24] != b"\x00\x00\x04\xb0\x00\x00\x02\x76":
                issues.add((SOCIAL_CARD, "SEO", "SOCIAL_IMAGE_DIMENSIONS"))
            if len(content) > 512*1024:
                issues.add((SOCIAL_CARD, "PERFORMANCE", "SIZE_BUDGET"))
            if slow:
                issues.add((SOCIAL_CARD, "PERFORMANCE", "SLOW_TWICE"))
        except Fault as error:
            issues.add((SOCIAL_CARD, fault_category(str(error)), str(error)))
    checked = len(TARGETS) + int(advertised)
    for item in sorted(issues):
        path, kind, code = item
        print("ADVISORY" if advisory(item) else "ACTION_REQUIRED", kind, path, code)
    status = exit_status(issues)
    print("RESULT", "FAIL" if status else "PASS", f"public_routes={len(bodies)}/{checked} findings={len(issues)}")
    return status


if __name__ == "__main__":
    import sys
    raise SystemExit(gate() if sys.argv[1:] == ["--wait-deploy"] else main())
