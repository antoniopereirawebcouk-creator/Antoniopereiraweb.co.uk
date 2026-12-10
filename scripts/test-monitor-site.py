"""Offline release-monitor regressions. Run with python3 scripts/test-monitor-site.py."""
import runpy
import unittest
from pathlib import Path
M = runpy.run_path(str(Path(__file__).with_name("monitor-site.py")))


class MonitorTests(unittest.TestCase):
    def test_public_routes_are_fixed(self):
        self.assertEqual(len(M["PAGES"]), 26)
        self.assertEqual(len(M["GUIDES"]), 6)
        self.assertEqual(len(M["SERVICES"]), 14)
        self.assertIn("/services/seo-services-jersey/", M["PAGES"])
        self.assertIn("/pt/servicos/servicos-seo-jersey/", M["PAGES"])
        self.assertEqual(len(set(M["PAGES"])), 26)
        for route in M["PAGES"]:
            self.assertNotRegex(route, r"admin|api|oauth")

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

    def test_missing_policy_registration_fails(self):
        doc = M["parse"](b'<p>Antonio Pereira</p>')
        self.assertIn(("LEGAL", "PRIVACY_IDENTITY_OR_BILINGUAL_MISSING"), M["audit_page"]("/privacy.html", doc))

    def test_off_policy_navigation_fails_without_fetch(self):
        doc = M["parse"](b'<a href="https://external.invalid/">Other</a><a href="/new-link">New</a>')
        issues = M["audit_links"]("/", doc, {"/": doc})
        self.assertIn(("SECURITY", "UNAPPROVED_NAVIGATION_TARGET"), issues)
        self.assertIn(("LINKS", "UNAPPROVED_INTERNAL_TARGET"), issues)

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


if __name__ == "__main__":
    unittest.main()
