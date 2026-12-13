import { describe, expect, it } from "vitest";
import { cursiveTextGenerator } from "@/lib/tools/text";

describe("cursive text generator", () => {
    it("transforms text to cursive/italic Unicode characters", () => {
        const result = cursiveTextGenerator("Hello World");
        expect(result).not.toBe("Hello World");
    });

    it("handles empty string", () => {
        const result = cursiveTextGenerator("");
        expect(result).toBe("");
    });

    it("handles text with special characters and numbers", () => {
        const result = cursiveTextGenerator("Hello123!@#");
        expect(result).not.toBe("Hello123!@#");
    });

    it("handles multi-line text", () => {
        const result = cursiveTextGenerator("Line1\nLine2\nLine3");
        expect(result).toContain("\n");
    });

    it("handles Unicode input pass-through", () => {
        const result = cursiveTextGenerator("こんにちは世界");
        expect(result).toBe("こんにちは世界");
    });
});
