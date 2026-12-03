import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  sanitizeHttpUrl,
  sanitizeImageUrl,
  sanitizeReferences,
} from "./urlSanitizer.js";

describe("urlSanitizer", () => {
  it("allows valid http and https URLs", () => {
    assert.equal(sanitizeHttpUrl("https://www.idx.co.id/id/data-pasar"), "https://www.idx.co.id/id/data-pasar");
    assert.equal(sanitizeHttpUrl("  http://sikapiuangmu.ojk.go.id  "), "http://sikapiuangmu.ojk.go.id/");
  });

  it("rejects javascript, vbscript, data, and malformed URLs", () => {
    assert.equal(sanitizeHttpUrl("javascript:alert(1)"), "");
    assert.equal(sanitizeHttpUrl("  JaVaScRiPt:alert(document.cookie)"), "");
    assert.equal(sanitizeHttpUrl("vbscript:msgbox(1)"), "");
    assert.equal(sanitizeHttpUrl("data:text/html,<script>alert(1)</script>"), "");
    assert.equal(sanitizeHttpUrl("not a url"), "");
    assert.equal(sanitizeHttpUrl(null), "");
  });

  it("allows safe raster data:image URIs under 2MB and blocks SVG/HTML data URIs", () => {
    const validPng = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
    assert.equal(sanitizeImageUrl(validPng), validPng);
    assert.equal(sanitizeImageUrl("https://cdn.example.com/chart.webp"), "https://cdn.example.com/chart.webp");
    assert.equal(sanitizeImageUrl("data:image/svg+xml;base64,PHN2Zy8+"), "");
    assert.equal(sanitizeImageUrl("data:text/html;base64,PHNjcmlwdD4="), "");
    assert.equal(sanitizeImageUrl("javascript:alert(1)"), "");
  });

  it("sanitizes reference entries without dropping legitimate text citations", () => {
    const cleaned = sanitizeReferences([
      { title: "BEI", url: "https://www.idx.co.id", source: "IDX" },
      { title: "XSS Ref", url: "javascript:alert(1)", source: "Malicious" },
    ]);
    assert.equal(cleaned.length, 2);
    assert.equal(cleaned[0].url, "https://www.idx.co.id/");
    assert.equal(cleaned[1].url, "");
    assert.equal(cleaned[1].title, "XSS Ref");
  });
});
