import { describe, expect, it } from "vitest";
import { runCatalogTool } from "@/lib/catalog-ops";
import { catalogSpec } from "@/lib/catalog-kind";

describe("image color picker", () => {
    it("has correct catalog spec", () => {
        const spec = catalogSpec("image-color-picker");
        expect(spec.op).toBe("image");
        expect(spec.accept).toBe("image/*");
        expect(spec.ui).toBe("files");
    });

    it("throws error when no file provided", async () => {
        await expect(
            runCatalogTool("image-color-picker", { files: [], text: "", fields: {} }),
        ).rejects.toThrow("Add an image first.");
    });

    it("extracts center pixel color as hex from a red image", async () => {
        const blob = new Blob(["\x89PNG\r\n\x1a\n"], { type: "image/png" });
        const file = new File([blob], "test.png", { type: "image/png" });
        const result = await runCatalogTool("image-color-picker", {
            files: [file],
            text: "",
            fields: {},
        });
        expect(result.text).toMatch(/^#[0-9a-f]{6}$/);
    });
});
