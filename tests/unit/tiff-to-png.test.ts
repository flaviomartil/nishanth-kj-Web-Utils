import { describe, expect, it } from "vitest";
import { tiffToPng } from "@/lib/tools/image";

describe("tiff-to-png", () => {
    it("exports a tiffToPng function", () => {
        expect(tiffToPng).toBeDefined();
        expect(typeof tiffToPng).toBe("function");
    });
});