import { afterEach, describe, expect, it, vi } from "vitest";
import { catalogSpec } from "@/lib/catalog-kind";
import { runCatalogTool } from "@/lib/catalog-ops";

function stubCanvasAndBitmap(width = 10, height = 10) {
    const ctx = {
        filter: "none",
        fillStyle: "",
        drawImage: vi.fn(),
        getImageData: vi.fn((_x: number, _y: number, w: number, h: number) => ({
            data: new Uint8ClampedArray(w * h * 4),
            width: w,
            height: h,
        })),
        putImageData: vi.fn(),
        setTransform: vi.fn(),
        fillRect: vi.fn(),
    };
    const canvas = {
        width: 0,
        height: 0,
        getContext: () => ctx,
        toBlob: vi.fn((callback: (blob: Blob | null) => void, mime?: string) => {
            callback(new Blob(["bordered"], { type: mime ?? "image/png" }));
        }),
    };
    vi.stubGlobal(
        "createImageBitmap",
        vi.fn(async () => ({ width, height, close: vi.fn() })),
    );
    vi.stubGlobal("document", {
        createElement: () => canvas,
    });
    return { canvas, ctx };
}

describe("image border frame", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("has correct catalog spec with border fields", () => {
        const spec = catalogSpec("image-border-frame");
        expect(spec.op).toBe("image");
        expect(spec.accept).toBe("image/*");
        expect(spec.ui).toBe("files");
        expect(spec.fields).toBeDefined();
        expect(spec.fields?.length).toBe(5);
        const fieldIds = spec.fields!.map((f) => f.id);
        expect(fieldIds).toContain("width");
        expect(fieldIds).toContain("height");
        expect(fieldIds).toContain("text");
        expect(fieldIds).toContain("borderColor");
        expect(fieldIds).toContain("borderWidth");
    });

    it("runs successfully with valid image and border settings", async () => {
        const { canvas, ctx } = stubCanvasAndBitmap(10, 10);
        const imageFile = new File(["fake-png"], "test.png", { type: "image/png" });

        const result = await runCatalogTool("image-border-frame", {
            files: [imageFile],
            fields: {
                borderColor: "#ff0000",
                borderWidth: "5",
            },
            text: "",
        });

        expect(result.files).toHaveLength(1);
        expect(result.files![0].mime).toBe("image/png");
        expect(result.files![0].name).toContain("image-border-frame");
        expect(result.files![0].bytes.byteLength).toBeGreaterThan(0);
        // Border expands the 10x10 canvas by borderWidth on every side.
        expect(canvas.width).toBe(20);
        expect(canvas.height).toBe(20);
        expect(ctx.fillStyle).toBe("#ff0000");
    });

    it("uses default border color and width when not specified", async () => {
        const { canvas, ctx } = stubCanvasAndBitmap(10, 10);
        const imageFile = new File(["fake-png"], "test.png", { type: "image/png" });

        const result = await runCatalogTool("image-border-frame", {
            files: [imageFile],
            fields: {},
            text: "",
        });

        expect(result.files).toHaveLength(1);
        expect(result.files![0].mime).toBe("image/png");
        expect(result.files![0].bytes.byteLength).toBeGreaterThan(0);
        // Defaults come from the catalog field placeholders: #ffffff, 10px.
        expect(canvas.width).toBe(30);
        expect(canvas.height).toBe(30);
        expect(ctx.fillStyle).toBe("#ffffff");
    });

    it("throws error when no file provided", async () => {
        await expect(
            runCatalogTool("image-border-frame", {
                files: [],
                fields: { borderColor: "#000", borderWidth: "5" },
                text: "",
            }),
        ).rejects.toThrow("Add an image first.");
    });

    it("uses correct output filename format for jpeg input", async () => {
        stubCanvasAndBitmap(10, 10);
        const imageFile = new File(["fake-jpeg"], "my-image.jpg", { type: "image/jpeg" });

        const result = await runCatalogTool("image-border-frame", {
            files: [imageFile],
            fields: { borderColor: "#fff", borderWidth: "8" },
            text: "",
        });

        // processImage always encodes slugs without jpg/jpeg/webp as PNG.
        expect(result.files![0].name).toBe("my-image-image-border-frame.png");
        expect(result.files![0].mime).toBe("image/png");
    });
});
