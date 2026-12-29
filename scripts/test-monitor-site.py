"""Offline release-monitor regressions. Run with python3 scripts/test-monitor-site.py."""
import runpy
import hashlib
import unittest
from pathlib import Path
M = runpy.run_path(str(Path(__file__).with_name("monitor-site.py")))


class MonitorTests(unittest.TestCase):
    def test_public_routes_are_fixed(self):
        self.assertEqual(len(M["PAGES"]), 39)
        self.assertEqual(len(M["GUIDES"]), 8)
        self.assertEqual(len(M["SERVICES"]), 20)
        self.assertIn("/services/seo-services-jersey/", M["PAGES"])
        self.assertIn("/pt/servicos/servicos-seo-jersey/", M["PAGES"])
        self.assertEqual(len(set(M["PAGES"])), 39)
        for route in M["PAGES"]:
            self.assertNotRegex(route, r"admin|api|oauth")

    def test_fde_is_allowlisted_as_noncanonical_and_strict_local_simulation(self):
        root = Path(__file__).resolve().parents[1]
        for route in ("/experience/fde/", "/pt/experimentar/fde/"):
            with self.subTest(route=route):
                self.assertIn(route, M["TARGETS"])
                self.assertNotIn(route, M["PAGES"])
                self.assertNotIn(route, (root / "sitemap.xml").read_text())
                path = root / route.strip("/")
                source = (path / "index.html").read_bytes()
                doc = M["parse"](source)
                self.assertEqual(M["audit_page"](route, doc), set())
                self.assertEqual(M["audit_links"](route, doc, {}), set())
                for altered in (
                    source.replace(b"noindex,nofollow", b"index,follow"),
                    source.replace(b"connect-src 'none'", b"connect-src *"),
                    source.replace(b"type=\"number\"", b"type=\"text\""),
                    source.replace(b'max="500"', b'max="999999"'),
                    source.replace(b'<select id="request">', b'<select id="request" name="personal">'),
                    source.replace(b'<button id="run"', b'<button onclick="fetch(123)" id="run"'),
                    source + b'<form action="https://example.invalid"></form>',
                    source.replace(b'./fde.js', b'https://example.invalid/fde.js'),
                ):
                    bad = M["parse"](altered)
                    self.assertTrue(M["audit_page"](route, bad) or M["audit_links"](route, bad, {}))
                for suffix in ("fde.css", "fde.js"):
                    asset = route + suffix
                    self.assertIn(asset, M["TARGETS"])
                    body = (path / suffix).read_bytes()
                    self.assertEqual(M["audit_fde_asset"](asset, body), set())
                    self.assertTrue(M["audit_fde_asset"](asset, body + b"\nfetch('https://example.invalid')"))

    def test_monitor_routes_preserve_all_linked_html_and_assets(self):
        root = Path(__file__).resolve().parents[1]
        documents = {}
        for route in (*M["PAGES"], *M["FDE_PAGES"]):
            path = root / (route.lstrip("/") + ("index.html" if route.endswith("/") else ""))
            documents[route] = M["parse"](path.read_bytes())
        for route, doc in documents.items():
            with self.subTest(route=route):
                self.assertEqual(M["audit_page"](route, doc), set())
                self.assertEqual(M["audit_links"](route, doc, documents), set())

    def test_voice_demo_route_and_safeguards(self):
        route = "/voice-agent-demo/"
        self.assertIn(route, M["PAGES"])
        for asset in ("receptionist.js", "receptionist.css"):
            self.assertIn(route + asset, M["ASSETS"])
        page = Path(__file__).resolve().parents[1] / "voice-agent-demo" / "index.html"
        content = page.read_bytes()
        self.assertEqual(M["audit_page"](route, M["parse"](content)), set())
        damaged = content.replace(b"connect-src 'none'", b"connect-src *")
        self.assertIn(("SECURITY", "CSP_REGRESSION"), M["audit_page"](route, M["parse"](damaged)))
        damaged = content.replace(b"No actual calls", b"Actual calls")
        self.assertIn(("FUNCTION", "VOICE_DEMO_DISCLAIMER_MISSING"), M["audit_page"](route, M["parse"](damaged)))

    def test_transient_retry_does_not_alert(self):
        outcomes = iter([M["Fault"]("TIMEOUT"), (b"ok", 0.1)])
        def fetch(_):
            result = next(outcomes)
            if isinstance(result, Exception):
                raise result
            return result
        self.assertEqual(M["retry"](fetch, "/", lambda _: None), (b"ok", 0.1))

    def test_repeat_failure_retains_diagnostic(self):
        def fetch(_):
            raise M["Fault"]("HTTP_503")
        with self.assertRaisesRegex(M["Fault"], "HTTP_503"):
            M["retry"](fetch, "/", lambda _: None)

    def test_legacy_template_and_prices_fail(self):
        html = '<title>Old</title><nav><a href="#pricing">Pricing</a></nav><p>£195</p>'
        doc = M["parse"](html.encode())
        issues = M["audit_page"]("/", doc)
        self.assertIn(("SECURITY", "PRICE_OR_LEGACY_NAV"), issues)

    def test_pricing_compatibility_anchor_only_is_ok(self):
        doc = M["parse"](b'<span id="pricing"></span><p>There are no public prices.</p>')
        self.assertNotIn(("SECURITY", "PRICE_OR_LEGACY_NAV"), M["audit_page"]("/", doc))

    def test_exact_homepage_offer_exception_is_narrow(self):
        audit = M["audit_page"]
        fail = ("SECURITY", "PRICE_OR_LEGACY_NAV")
        sections = M["APPROVED_OFFER_SECTIONS"]
        for route, block in sections.items():
            home = Path(__file__).resolve().parents[1] / route.strip("/") / "index.html"
            source = home.read_bytes()
            self.assertIn(block.encode(), source)
            self.assertNotIn(fail, audit(route, M["parse"](source)))
            for changed in (block+block, block.replace("£125", "£150"),
                            block.replace("</section>", "<p>£175</p></section>"),
                            block+"<p>175 GBP</p>", block+'<a href="#pricing">Legacy pricing</a>'):
                self.assertIn(fail, audit(route, M["parse"](changed.encode())))
            other_home = next(p for p in sections if p != route)
            for other in (other_home, "/demo/"):
                self.assertIn(fail, audit(other, M["parse"](block.encode())))

    def test_approved_packages_are_required_and_exact_only_on_their_own_home(self):
        root = Path(__file__).resolve().parents[1]
        price_fail = ("SECURITY", "PRICE_OR_LEGACY_NAV")
        section_fail = ("FUNCTION", "APPROVED_PACKAGES_MISSING_OR_CHANGED")
        audit, parse = M["audit_page"], M["parse"]
        for route, block in M["APPROVED_PACKAGE_SECTIONS"].items():
            source = (root / route.strip("/") / "index.html").read_text()
            self.assertEqual(source.count(block), 1)
            self.assertEqual(audit(route, parse(source.encode())), set())
            for changed in (block+block, block.replace("£500", "£550", 1),
                            block.replace("6 hours", "7 hours").replace("6 horas", "7 horas"),
                            block+'<p>175 GBP</p>'):
                self.assertIn(price_fail, audit(route, parse(source.replace(block, changed).encode())))
            self.assertIn(section_fail, audit(route, parse(source.replace(block, "").encode())))
            other = next(p for p in M["APPROVED_PACKAGE_SECTIONS"] if p != route)
            self.assertIn(price_fail, audit(other, parse(block.encode())))
            self.assertIn(price_fail, audit("/demo/", parse(block.encode())))

    def test_versioned_package_stylesheet_exists_is_monitored_and_required(self):
        import hashlib
        root = Path(__file__).resolve().parents[1]
        style = "/commercial-packages-v1.css"
        self.assertIn(style, M["ASSETS"])
        self.assertEqual(hashlib.sha256((root / style.lstrip("/")).read_bytes()).hexdigest(), M["PACKAGES_CSS_HASH"])
        missing = ("FUNCTION", "APPROVED_PACKAGES_STYLE_MISSING")
        for route in M["APPROVED_PACKAGE_SECTIONS"]:
            source = (root / route.strip("/") / "index.html").read_bytes()
            self.assertNotIn(missing, M["audit_page"](route, M["parse"](source)))
            self.assertIn(missing, M["audit_page"](route, M["parse"](source.replace(b'<link rel="stylesheet" href="/commercial-packages-v1.css">', b""))))

    def test_sample_contact_and_price_exceptions_are_narrow(self):
        root = Path(__file__).resolve().parents[1]
        price_fail = ("SECURITY", "PRICE_OR_LEGACY_NAV")
        nav_fail = ("SECURITY", "UNAPPROVED_NAVIGATION_TARGET")
        contact_fail = ("FUNCTION", "SAMPLE_CONTACT_PATH_MISSING")
        for route, block in M["APPROVED_SAMPLE_PARAGRAPHS"].items():
            ref = M["APPROVED_SAMPLE_MAILTO"][route]
            source = (root / (route.lstrip("/") + "index.html")).read_bytes()
            audit, links, parse = M["audit_page"], M["audit_links"], M["parse"]
            self.assertEqual(audit(route, parse(source)), set())
            self.assertIn(contact_fail, audit(route, parse(source.replace(ref.encode(), b"#contact"))))
            for modified in (block+block, block.replace("£4", "£6"), block+"<p>GBP 175</p>"):
                self.assertIn(price_fail, audit(route, parse(modified.encode())))
            other = next(r for r in M["APPROVED_SAMPLE_PARAGRAPHS"] if r != route)
            self.assertIn(price_fail, audit(other, parse(block.encode())))
            self.assertIn(price_fail, audit("/demo/", parse(block.encode())))
            link = lambda href: parse(f'<a href="{href}">Email</a>'.encode())
            self.assertEqual(links(route, link(ref), {}), set())
            self.assertIn(nav_fail, links(route, link(ref+"&bcc=x@example.invalid"), {}))
            self.assertIn(nav_fail, links(other, link(ref), {}))
            self.assertIn(nav_fail, links("/guides/", link(ref), {}))

    def test_missing_policy_registration_fails(self):
        doc = M["parse"](b'<p>Antonio Pereira</p>')
        self.assertIn(("LEGAL", "PRIVACY_IDENTITY_OR_BILINGUAL_MISSING"), M["audit_page"]("/privacy.html", doc))

    def test_off_policy_navigation_fails_without_fetch(self):
        doc = M["parse"](b'<a href="https://external.invalid/">Other</a><a href="/new-link">New</a>')
        issues = M["audit_links"]("/", doc, {"/": doc})
        self.assertIn(("SECURITY", "UNAPPROVED_NAVIGATION_TARGET"), issues)
        self.assertIn(("LINKS", "UNAPPROVED_INTERNAL_TARGET"), issues)

    def test_only_known_sector_queries_on_bilingual_demo_anchors(self):
        for href in ('/demo/?sector=garage', '/pt/demo/?sector=construction', '/pt/demo/?sector=cleaning'):
            with self.subTest(href=href):
                doc = M["parse"](f'<a href="{href}">Demo</a>'.encode())
                self.assertEqual(M["audit_links"]("/", doc, {}), set())
        for href in ('/demo/?sector=other', '/demo/?sector=garage&amp;ref=a', '/services/?sector=garage'):
            with self.subTest(href=href):
                doc = M["parse"](f'<a href="{href}">Demo</a>'.encode())
                self.assertIn(("LINKS", "UNAPPROVED_INTERNAL_TARGET"), M["audit_links"]("/", doc, {}))

    def test_invalid_fragment_fails(self):
        doc = M["parse"](b'<a href="/#lost">Missing</a>')
        self.assertIn(("LINKS", "MISSING_INTERNAL_FRAGMENT"), M["audit_links"]("/", doc, {"/": doc}))

    def test_noindex_in_header_or_html(self):
        self.assertIn(("SEO", "NOINDEX"), M["audit_page"]("/", M["parse"](b'<meta name=robots content="noindex">')))

    def test_only_repeatable_latency_is_advisory(self):
        advisory = (("/", "PERFORMANCE", "SLOW_TWICE"),)
        self.assertEqual(M["exit_status"](advisory), 0)
        self.assertEqual(M["exit_status"]([*advisory, ("/", "AVAILABILITY", "TIMEOUT")]), 1)

    def test_timing_spike_must_repeat(self):
        events = iter([(b"a", 8.0), (b"a", 0.1)])
        result, slow = M["timed"](lambda _: next(events), "/", sleep=lambda _: None)
        self.assertEqual(result, (b"a", 8.0))
        self.assertFalse(slow)


    def test_service_csp_must_block_all_scripts(self):
        root = Path(__file__).resolve().parents[1]
        for route in M["SERVICES"]:
            source = (root / (route.lstrip("/") + "index.html")).read_bytes()
            with self.subTest(route=route):
                security = ("SECURITY", "CSP_REGRESSION")
                self.assertNotIn(security, M["audit_page"](route, M["parse"](source)))
                self.assertIn(security, M["audit_page"](route, M["parse"](
                    source.replace(b"script-src 'none'", b"script-src 'self'"))))
                self.assertIn(security, M["audit_page"](route, M["parse"](
                    source.replace(b"script-src 'none';", b"script-src 'none'; script-src 'none';"))))

    def test_pre_existing_interactive_pages_keep_their_csp(self):
        source = (Path(__file__).resolve().parents[1] / "index.html").read_bytes()
        self.assertNotIn(("SECURITY", "CSP_REGRESSION"), M["audit_page"]("/", M["parse"](source)))
        self.assertIn(("SECURITY", "CSP_REGRESSION"), M["audit_page"]("/", M["parse"](
            source.replace(b"script-src 'self'", b"script-src *"))))

    def test_only_exact_business_link_is_allowed_on_home_and_demo_pages(self):
        en = M["APPROVED_ENQUIRY_MAILTO"]
        pt = M["APPROVED_ENQUIRY_MAILTO_PT"]
        a = M["audit_links"]
        link = lambda ref: M["parse"](f'<a href="{ref}">Email</a>'.encode())
        unapproved = ("SECURITY", "UNAPPROVED_NAVIGATION_TARGET")
        for route in ("/", "/pt/", "/demo/", "/pt/demo/"):
            m, wrong = (pt, en) if route.startswith("/pt/") else (en, pt)
            self.assertEqual(a(route, link(m), {}), set())
            self.assertIn(unapproved, a(route, link(wrong), {}))
            self.assertIn(unapproved, a(route, link(m + "&bcc=other@example.invalid"), {}))
            self.assertIn(unapproved, a(route, link("mailto:other@example.invalid"), {}))
        self.assertIn(unapproved, a("/guides/", link(en), {}))

    def test_demo_contact_checks_require_two_exact_links_and_no_visible_address(self):
        for route in ("/demo/", "/pt/demo/"):
            source = (Path(__file__).resolve().parents[1] / (route.strip("/") + "/index.html")).read_bytes()
            addr = M["APPROVED_ENQUIRY_MAILTO_PT" if route.startswith("/pt/") else "APPROVED_ENQUIRY_MAILTO"].encode()
            self.assertEqual(source.count(addr), 2)
            issue = ("FUNCTION", "DEMO_CONTACT_PATH_MISSING")
            self.assertNotIn(issue, M["audit_page"](route, M["parse"](source)))
            self.assertIn(issue, M["audit_page"](route, M["parse"](source.replace(addr, b"#contact-start", 1))))
            self.assertIn(issue, M["audit_page"](route, M["parse"](source.replace(b"</main>", b"<p>info@antoniopereiraweb.co.uk</p></main>"))))

    def test_whatsapp_requires_exact_locale_and_no_extra_params(self):
        audit=M["audit_links"]
        links=M["APPROVED_WHATSAPP"]
        link=lambda url: M["parse"](f'<a href="{url}">WhatsApp</a>'.encode())
        fail=("SECURITY", "UNAPPROVED_NAVIGATION_TARGET")
        self.assertEqual(audit("/demo/", link(links["en"]), {}), set())
        self.assertEqual(audit("/pt/demo/", link(links["pt"]), {}), set())
        self.assertIn(fail, audit("/demo/",link(links["pt"]),{}))
        self.assertIn(fail, audit("/demo/",link(links["en"]+"&x=2"),{}))
        self.assertIn(fail, audit("/privacy.html",link(links["en"]),{}))

    def test_cinematic_home_and_motion_assets(self):
        for route, name in (("/", "index.html"), ("/pt/", "pt/index.html")):
            source = (Path(__file__).resolve().parents[1] / name).read_bytes()
            issue = ("FUNCTION", "APPROVED_CINEMATIC_HOME_MISSING")
            self.assertNotIn(issue, M["audit_page"](route, M["parse"](source)))
            self.assertIn(issue, M["audit_page"](route, M["parse"](source.replace(b'<script src="/apw-cinema.js" defer></script>', b""))))
        for route in M["MOTION_ASSETS"]:
            self.assertIn(route, M["ASSETS"])
            self.assertEqual(M["MOTION_HASHES"][route], hashlib.sha256((Path(__file__).resolve().parents[1] / route.lstrip("/")).read_bytes()).hexdigest())

    def test_gate_fetches_all_motion_assets_in_parallel_cache(self):
        root = Path(__file__).resolve().parents[1]
        seen = []
        def fake_fetch(route, timeout=5):
            seen.append(route)
            local = root / (route.lstrip("/") + ("index.html" if route.endswith("/") else ""))
            return local.read_bytes(), 0
        namespace = M["gate"].__globals__
        original = namespace["fetch"]
        namespace["fetch"] = fake_fetch
        try:
            self.assertEqual(M["gate"](), 0)
        finally:
            namespace["fetch"] = original
        self.assertEqual(set(seen), {"/sitemap.xml", *M["PAGES"], *M["FDE_PAGES"], *M["FDE_ASSETS"], *M["MOTION_ASSETS"]})

    def test_deploy_waits_for_new_sitemap_and_all_pages(self):
        rev = M["deployment_status"]
        pages = (*M["PAGES"], *M["FDE_PAGES"], *M["FDE_ASSETS"], *M["MOTION_ASSETS"])
        expected = dict.fromkeys(("/sitemap.xml", *pages), b"new")
        replies = iter([b"old", b"new", b"new"])
        notices = []
        missing = pages[-1]
        n = 0
        def get(route):
            nonlocal n
            if route == "/sitemap.xml":
                n += 1
                return next(replies), 0
            if n == 2 and route == missing:
                raise M["Fault"]("HTTP_404")
            return b"new", 0
        self.assertEqual(rev(expected, get, attempts=3, sleep=notices.append), (True, ()))
        self.assertEqual(len(notices), 2)

    def test_permanent_deploy_error_fails(self):
        expected = dict.fromkeys(("/sitemap.xml", *M["PAGES"], *M["FDE_PAGES"], *M["FDE_ASSETS"], *M["MOTION_ASSETS"]), b"new")
        self.assertEqual(M["deployment_status"](expected, lambda _: (b"old", 0), attempts=2,
                         sleep=lambda _: None), (False, (("/sitemap.xml", "RELEASE_BYTES_DIFFER"),)))

    def test_deploy_does_not_defer_security_fault(self):
        expected = dict.fromkeys(("/sitemap.xml", *M["PAGES"], *M["FDE_PAGES"], *M["FDE_ASSETS"], *M["MOTION_ASSETS"]), b"new")
        def get(route):
            if route == "/sitemap.xml":
                return b"new", 0
            raise M["Fault"]("SEO_NOINDEX_HEADER")
        def never(_):
            self.fail("No delay for security or policy findings")
        self.assertEqual(M["deployment_status"](expected, get, sleep=never),
                         (False, (("/", "SEO_NOINDEX_HEADER"),)))


if __name__ == "__main__":
    unittest.main()
