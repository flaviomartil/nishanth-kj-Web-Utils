"use client";

import { FileTool } from "@/components/tools/_file-tool";
import { imageBorderFrame } from "@/lib/tools/image";
import { catalogSpec } from "@/lib/catalog-kind";

function mapCatalogFieldToFileToolField(field: import("@/lib/catalog-kind").CatalogField): import("@/components/tools/_file-tool").FileToolField {
    return {
        id: field.id,
        label: field.label,
        type: field.type === "select" ? undefined : field.type,
        placeholder: field.placeholder,
    };
}

export function ImageBorderFramePage() {
    const spec = catalogSpec("image-border-frame");
    const fields = (spec.fields ?? []).map(mapCatalogFieldToFileToolField);

    return (
        <FileTool
            name="Image Border Frame"
            description="Image Border Frame edits images in this tab. Nothing is uploaded."
            accept="image/*"
            multiple={false}
            fields={fields}
            runTool={(files, fields, text) => imageBorderFrame(files, fields, text)}
        />
    );
}
