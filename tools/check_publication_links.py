"""Offline regression cases for links under the GitHub Pages project prefix."""

import html
from pathlib import Path
import tempfile
import unittest

from check_publication import verify_links

WEBSITE = "https://uwarring82.github.io/moon-twin/"


class PublicationLinkTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name) / "site"
        self.root.mkdir()
        self.write("index.html", '<h1 id="welcome">Moon Twin</h1>')
        self.write("docs/guide.html", '<h1 id="evidence">Evidence</h1><p id="données">Sources</p>')
        self.write("knowledge/entities/flag.html", '<h1 id="history">Flag history</h1>')
        self.write("data/example.json", '{}')

    def write(self, path, text):
        target = self.root / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(text, encoding="utf-8")

    def check(self, *links, page="index.html"):
        content = '<h1 id="welcome">Moon Twin</h1>'
        content += "".join(f'<a href="{html.escape(link, quote=True)}">Reference</a>' for link in links)
        self.write(page, content)
        return verify_links(self.root, WEBSITE)

    def test_canonical_relative_and_project_root_links_resolve_with_queries_and_fragments(self):
        self.check(
            "docs/guide.html?view=short#evidence",
            WEBSITE + "docs/guide.html?view=short#evidence",
            "//uwarring82.github.io/moon-twin/docs/guide.html#evidence",
            "/moon-twin/docs/guide.html#donn%C3%A9es",
            WEBSITE + "#welcome",
            "https://uwarring82.github.io/moon-twin#welcome",
            "/moon-twin/?view=short#welcome",
            "/moon-twin#welcome",
            "?view=short#welcome",
            "data/example.json#record",
        )

    def test_relative_parent_and_directory_index_links_work_from_nested_visitor_page(self):
        self.check("../index.html#welcome", "../#welcome", "/moon-twin/#welcome", page="docs/navigation.html")

    def test_missing_canonical_or_root_relative_page_is_not_silently_skipped(self):
        for link in (WEBSITE + "missing.html", "//uwarring82.github.io/moon-twin/missing.html", "/moon-twin/missing.html"):
            with self.subTest(link=link), self.assertRaisesRegex(AssertionError, "missing published target"):
                self.check(link)

    def test_missing_html_fragment_fails_for_canonical_and_nested_targets(self):
        for link in (WEBSITE + "docs/guide.html#missing", "knowledge/entities/flag.html#missing"):
            with self.subTest(link=link), self.assertRaisesRegex(AssertionError, "missing HTML fragment"):
                self.check(link)

    def test_nested_target_fragments_are_checked_without_crawling_external_archives(self):
        self.write("archive/retained.html", '<h1 id="history">Retained source</h1><a href="missing-source-copy.html">Historical external page</a>')
        self.check(WEBSITE + "knowledge/entities/flag.html#history", "archive/retained.html#history")
        with self.assertRaisesRegex(AssertionError, "missing HTML fragment"):
            self.check("archive/retained.html#missing")

    def test_nested_knowledge_pages_are_scanned_with_the_supplied_publication_root(self):
        self.write("knowledge/entities/flag.html", '<h1 id="history">Flag</h1><a href="../../docs/guide.html#evidence">Evidence</a>')
        pages = self.check()
        self.assertIn(self.root / "knowledge/entities/flag.html", pages)

    def test_outgoing_knowledge_links_fail_even_without_an_inbound_visitor_link(self):
        for link, message in (("unpublished.html", "missing published target"),
                              (WEBSITE + "docs/guide.html#missing", "missing HTML fragment")):
            self.write("knowledge/entities/flag.html", f'<h1 id="history">Flag</h1><a href="{link}">Evidence</a>')
            with self.subTest(link=link), self.assertRaisesRegex(AssertionError, message):
                self.check()

    def test_external_services_and_other_publications_are_not_probed_locally(self):
        self.check(
            "https://science.nasa.gov/moon/missing.html#unverified",
            "https://uwarring82.github.io/another-project/missing.html",
            "https://uwarring82.github.io/moon-twin-related/missing.html",
            "https://uwarring82.github.io.example.org/moon-twin/missing.html",
            "//example.org/moon-twin/missing.html",
            "mailto:example@example.org",
            "data:image/svg+xml,test",
        )

    def test_project_prefix_is_required_for_root_relative_links(self):
        with self.assertRaisesRegex(AssertionError, "missing published project prefix"):
            self.check("/docs/guide.html#evidence")

    def test_internal_traversal_and_symlinks_cannot_escape_the_published_root(self):
        (self.root.parent / "outside.html").write_text('<h1 id="outside">Outside</h1>', encoding="utf-8")
        for link in ("../outside.html", "/moon-twin/../outside.html", WEBSITE + "%2e%2e/outside.html"):
            with self.subTest(link=link), self.assertRaisesRegex(AssertionError, "escapes publication root"):
                self.check(link)
        (self.root / "escape.html").symlink_to(self.root.parent / "outside.html")
        with self.assertRaisesRegex(AssertionError, "escapes publication root"):
            self.check("escape.html#outside")


if __name__ == "__main__":
    unittest.main()
