import { serializeJsonLd } from "@/lib/schema";

type JsonLdData = Record<string, unknown> | Record<string, unknown>[];

/**
 * Renders one JSON-LD script tag. Server component — zero client JS.
 * Pass an array to emit multiple graphs in a single tag.
 */
export function JsonLd({ data }: { data: JsonLdData }) {
  return (
    <script
      type="application/ld+json"
      // Serialized with `<` escaped, so this is safe to inline.
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
