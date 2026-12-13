import { describe, expect, it } from "vitest";
import { runCatalogTool } from "@/lib/catalog-ops";

const SAMPLE_HEADERS = "Content-Type: application/json\nX-Custom-Header: value\nCache-Control: no-store\n";

describe("http-headers-reference", () => {
    it("parses valid HTTP headers", async () => {
        const result = await runCatalogTool("http-headers-reference", {
            files: [],
            text: SAMPLE_HEADERS,
            fields: {},
        });
        expect(result.text).toContain("Content-Type: application/json");
        expect(result.text).toContain("X-Custom-Header: value");
        expect(result.text).toContain("Cache-Control: no-store");
    });

    it("returns error for empty input", async () => {
        const result = await runCatalogTool("http-headers-reference", {
            files: [],
            text: "",
            fields: {},
        });
        expect(result.text).toBe("No valid HTTP headers found. Paste headers in 'Key: Value' format, one per line.");
    });

    it("returns error for input without colons", async () => {
        const result = await runCatalogTool("http-headers-reference", {
            files: [],
            text: "just some text without headers",
            fields: {},
        });
        expect(result.text).toBe("No valid HTTP headers found. Paste headers in 'Key: Value' format, one per line.");
    });

    it("handles single header", async () => {
        const result = await runCatalogTool("http-headers-reference", {
            files: [],
            text: "Content-Type: text/html",
            fields: {},
        });
        expect(result.text).toBe("Content-Type: text/html");
    });

    it("handles multiline headers with trailing whitespace", async () => {
        const result = await runCatalogTool("http-headers-reference", {
            files: [],
            text: "Content-Type: application/json \nX-Custom: value \n",
            fields: {},
        });
        expect(result.text).toContain("Content-Type: application/json");
        expect(result.text).toContain("X-Custom: value");
    });

    it("handles case sensitivity in header keys", async () => {
        const result = await runCatalogTool("http-headers-reference", {
            files: [],
            text: "content-type: application/json",
            fields: {},
        });
        expect(result.text).toBe("content-type: application/json");
    });
});
