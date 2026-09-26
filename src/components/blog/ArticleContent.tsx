import type { ContentBlock } from "@/types/blog";

/**
 * Renders structured content blocks. No markdown parser in the bundle;
 * inline formatting is limited to **bold** which is all the content needs.
 */
export function ArticleContent({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <div className="prose">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "heading": {
            const Tag = block.level === 2 ? "h2" : "h3";
            return (
              <Tag key={block.id ?? index} id={block.id}>
                {block.text}
              </Tag>
            );
          }
          case "paragraph":
            return <p key={index}>{renderInline(block.text)}</p>;
          case "list": {
            const Tag = block.ordered ? "ol" : "ul";
            return (
              <Tag key={index}>
                {block.items.map((item, i) => (
                  <li key={i}>{renderInline(item)}</li>
                ))}
              </Tag>
            );
          }
          case "callout":
            return (
              <aside
                key={index}
                className="rounded-xl border border-primary-100 bg-primary-50/60 p-5 text-[15px] leading-relaxed sm:p-6"
              >
                {block.title ? <p className="font-semibold text-ink">{block.title}</p> : null}
                <p className="mt-1 text-muted">{renderInline(block.text)}</p>
              </aside>
            );
          case "table":
            return (
              <table key={index}>
                <thead>
                  <tr>
                    {block.headers.map((header) => (
                      <th key={header} scope="col">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, r) => (
                    <tr key={r}>
                      {row.map((cell, c) => (
                        <td key={c}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            );
        }
      })}
    </div>
  );
}

/** Splits on **bold** markers; everything else is plain text. */
function renderInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  if (parts.length === 1) return text;
  return parts.map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i}>{part.slice(2, -2)}</strong>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}
