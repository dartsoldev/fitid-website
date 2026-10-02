import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { isSafeUrl, type RichDoc, type RichMark, type RichNode } from "@/lib/content/schema";
import { headingIds } from "@/lib/content/toc";

/**
 * Renders the structured content model to React.
 *
 * This is the only path from stored content to HTML. It understands a fixed
 * set of node types and attributes, so nothing arbitrary can be injected —
 * there is no dangerouslySetInnerHTML anywhere in the blog.
 */
export function RichContent({ doc, className = "prose" }: { doc: RichDoc; className?: string }) {
  const { ids } = headingIds(doc);
  return (
    <div className={className}>
      {doc.content.map((node, index) => (
        <Block key={index} node={node} headingId={ids.get(index)} />
      ))}
    </div>
  );
}

function applyMarks(text: string, marks: RichMark[] | undefined, key: number): ReactNode {
  let out: ReactNode = text;
  for (const mark of marks ?? []) {
    switch (mark.type) {
      case "bold":
        out = <strong key={`${key}-b`}>{out}</strong>;
        break;
      case "italic":
        out = <em key={`${key}-i`}>{out}</em>;
        break;
      case "underline":
        out = <u key={`${key}-u`}>{out}</u>;
        break;
      case "strike":
        out = <s key={`${key}-s`}>{out}</s>;
        break;
      case "code":
        out = <code key={`${key}-c`}>{out}</code>;
        break;
      case "link": {
        const href = mark.attrs?.href;
        if (!isSafeUrl(href)) break;
        const external = /^https?:\/\//i.test(href) || href.startsWith("mailto:");
        out = external ? (
          <a key={`${key}-l`} href={href} target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer">
            {out}
          </a>
        ) : (
          <Link key={`${key}-l`} href={href}>
            {out}
          </Link>
        );
        break;
      }
    }
  }
  return out;
}

function Inline({ nodes }: { nodes: RichNode[] | undefined }) {
  if (!nodes) return null;
  return (
    <>
      {nodes.map((node, i) => {
        if (node.type === "text") return <span key={i}>{applyMarks(node.text ?? "", node.marks, i)}</span>;
        if (node.type === "hardBreak") return <br key={i} />;
        if (node.type === "image") return <Block key={i} node={node} />;
        return null;
      })}
    </>
  );
}

function Blocks({ nodes }: { nodes: RichNode[] | undefined }) {
  if (!nodes) return null;
  return (
    <>
      {nodes.map((node, i) => (
        <Block key={i} node={node} />
      ))}
    </>
  );
}

function Block({ node, headingId }: { node: RichNode; headingId?: string }): ReactNode {
  switch (node.type) {
    case "paragraph":
      return (
        <p>
          <Inline nodes={node.content} />
        </p>
      );
    case "heading": {
      const level = Number(node.attrs?.level ?? 2);
      const Tag = level === 3 ? "h3" : level === 4 ? "h4" : "h2";
      return (
        <Tag id={headingId}>
          <Inline nodes={node.content} />
        </Tag>
      );
    }
    case "bulletList":
      return (
        <ul>
          <Blocks nodes={node.content} />
        </ul>
      );
    case "orderedList":
      return (
        <ol start={Number(node.attrs?.start ?? 1) || 1}>
          <Blocks nodes={node.content} />
        </ol>
      );
    case "listItem":
      return (
        <li>
          <Blocks nodes={node.content} />
        </li>
      );
    case "blockquote":
      return (
        <blockquote>
          <Blocks nodes={node.content} />
        </blockquote>
      );
    case "codeBlock":
      return (
        <pre tabIndex={0}>
          <code>{node.content?.map((n) => n.text ?? "").join("")}</code>
        </pre>
      );
    case "horizontalRule":
      return <hr />;
    case "hardBreak":
      return <br />;
    case "image": {
      const src = node.attrs?.src;
      if (!isSafeUrl(src)) return null;
      const alt = typeof node.attrs?.alt === "string" ? node.attrs.alt : "";
      const width = typeof node.attrs?.width === "number" ? node.attrs.width : null;
      const height = typeof node.attrs?.height === "number" ? node.attrs.height : null;
      const title = typeof node.attrs?.title === "string" ? node.attrs.title : undefined;
      const sameOrigin = src.startsWith("/");
      return (
        <figure>
          {width && height ? (
            <Image
              src={src}
              alt={alt}
              width={width}
              height={height}
              sizes="(min-width: 1024px) 48rem, 100vw"
              unoptimized={!sameOrigin}
              className="h-auto w-full rounded-xl border border-line"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element -- dimensions unknown for legacy/remote images
            <img src={src} alt={alt} loading="lazy" decoding="async" className="h-auto w-full rounded-xl border border-line" />
          )}
          {title ? <figcaption>{title}</figcaption> : null}
        </figure>
      );
    }
    case "table":
      return (
        <table>
          <tbody>
            <Blocks nodes={node.content} />
          </tbody>
        </table>
      );
    case "tableRow":
      return (
        <tr>
          <Blocks nodes={node.content} />
        </tr>
      );
    case "tableHeader":
      return (
        <th scope="col" colSpan={Number(node.attrs?.colspan ?? 1)} rowSpan={Number(node.attrs?.rowspan ?? 1)}>
          <Blocks nodes={node.content} />
        </th>
      );
    case "tableCell":
      return (
        <td colSpan={Number(node.attrs?.colspan ?? 1)} rowSpan={Number(node.attrs?.rowspan ?? 1)}>
          <Blocks nodes={node.content} />
        </td>
      );
    case "text":
      return applyMarks(node.text ?? "", node.marks, 0);
    default:
      return null;
  }
}
