import { safeImageUrl } from "../../utils/safeUrl.js";

describe("safeImageUrl", () => {
  test("allows https and http addresses", () => {
    expect(safeImageUrl("https://cdn.example.com/a.png")).toBe("https://cdn.example.com/a.png");
    expect(safeImageUrl("http://example.com/a.png")).toBe("http://example.com/a.png");
  });

  test.each(["javascript:alert(1)", "data:text/html,<script>alert(1)</script>", "file:///etc/passwd", "not a url", "", "N/A"])(
    "blocks %p",
    (url) => {
      expect(safeImageUrl(url)).toBe("");
    }
  );

  test("blocks values that are not strings", () => {
    expect(safeImageUrl(undefined)).toBe("");
    expect(safeImageUrl(null)).toBe("");
    expect(safeImageUrl({ toString: () => "https://x.test" })).toBe("");
  });
});
