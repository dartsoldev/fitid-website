"use client";

import { useState } from "react";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import {
  Bold,
  Code,
  Heading2,
  Heading3,
  Heading4,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
  Quote,
  Redo2,
  SquareCode,
  Strikethrough,
  Table as TableIcon,
  Underline,
  Undo2,
  Unlink,
} from "lucide-react";
import type { RichDoc } from "@/lib/content/schema";
import type { MediaView } from "@/lib/admin/services/media";
import { cn } from "@/lib/utils";
import { MediaPicker } from "./MediaPicker";

/** Image node with intrinsic dimensions so the public renderer can avoid layout shift. */
const SizedImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: { default: null },
      height: { default: null },
    };
  },
});

interface RichTextEditorProps {
  initial: RichDoc;
  onChange: (doc: RichDoc) => void;
  disabled?: boolean;
}

export function RichTextEditor({ initial, onChange, disabled = false }: RichTextEditorProps) {
  const [pickerOpen, setPickerOpen] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    editable: !disabled,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https", HTMLAttributes: { rel: "noopener noreferrer" } },
        codeBlock: { HTMLAttributes: { spellcheck: "false" } },
      }),
      SizedImage.configure({ inline: false, allowBase64: false }),
      TableKit.configure({ table: { resizable: false, HTMLAttributes: { class: "editor-table" } } }),
    ],
    content: initial,
    editorProps: {
      attributes: {
        class: "prose min-h-[420px] max-w-none px-4 py-3 focus:outline-none",
        "aria-label": "Article content",
      },
    },
    onUpdate: ({ editor: e }) => onChange(e.getJSON() as RichDoc),
  });

  if (!editor) {
    return <div className="min-h-[480px] rounded-xl border border-line bg-surface" aria-busy="true" />;
  }

  return (
    <div className="rounded-xl border border-line bg-white">
      <Toolbar editor={editor} onImage={() => setPickerOpen(true)} disabled={disabled} />
      <EditorContent editor={editor} />
      <MediaPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(media: MediaView) => {
          editor
            .chain()
            .focus()
            .setImage({ src: media.url, alt: media.alt, title: media.title, width: media.width, height: media.height } as never)
            .run();
          setPickerOpen(false);
        }}
      />
    </div>
  );
}

function Toolbar({ editor, onImage, disabled }: { editor: Editor; onImage: () => void; disabled: boolean }) {
  function setLink() {
    const previous = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Link URL (https://… or /path)", previous ?? "https://");
    if (url === null) return;
    const trimmed = url.trim();
    if (!trimmed) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    if (!/^(https?:\/\/|mailto:|\/)/i.test(trimmed)) {
      window.alert("Links must start with https://, http://, mailto: or /");
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: trimmed }).run();
  }

  const btn = (label: string, icon: React.ReactNode, onClick: () => void, active = false, isDisabled = false) => (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled || isDisabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-md text-ink/80 hover:bg-surface hover:text-ink disabled:opacity-40",
        active && "bg-primary-50 text-primary-500",
      )}
    >
      {icon}
    </button>
  );
  const sep = <span aria-hidden="true" className="mx-1 h-6 w-px bg-line" />;
  const i = "size-4";

  return (
    <div role="toolbar" aria-label="Formatting" className="sticky top-16 z-10 flex flex-wrap items-center gap-0.5 border-b border-line bg-white/95 px-2 py-1.5 backdrop-blur">
      {btn("Paragraph", <Pilcrow className={i} />, () => editor.chain().focus().setParagraph().run(), editor.isActive("paragraph"))}
      {btn("Heading 2", <Heading2 className={i} />, () => editor.chain().focus().toggleHeading({ level: 2 }).run(), editor.isActive("heading", { level: 2 }))}
      {btn("Heading 3", <Heading3 className={i} />, () => editor.chain().focus().toggleHeading({ level: 3 }).run(), editor.isActive("heading", { level: 3 }))}
      {btn("Heading 4", <Heading4 className={i} />, () => editor.chain().focus().toggleHeading({ level: 4 }).run(), editor.isActive("heading", { level: 4 }))}
      {sep}
      {btn("Bold", <Bold className={i} />, () => editor.chain().focus().toggleBold().run(), editor.isActive("bold"))}
      {btn("Italic", <Italic className={i} />, () => editor.chain().focus().toggleItalic().run(), editor.isActive("italic"))}
      {btn("Underline", <Underline className={i} />, () => editor.chain().focus().toggleUnderline().run(), editor.isActive("underline"))}
      {btn("Strikethrough", <Strikethrough className={i} />, () => editor.chain().focus().toggleStrike().run(), editor.isActive("strike"))}
      {btn("Inline code", <Code className={i} />, () => editor.chain().focus().toggleCode().run(), editor.isActive("code"))}
      {sep}
      {btn("Link", <Link2 className={i} />, setLink, editor.isActive("link"))}
      {btn("Remove link", <Unlink className={i} />, () => editor.chain().focus().unsetLink().run(), false, !editor.isActive("link"))}
      {sep}
      {btn("Bullet list", <List className={i} />, () => editor.chain().focus().toggleBulletList().run(), editor.isActive("bulletList"))}
      {btn("Numbered list", <ListOrdered className={i} />, () => editor.chain().focus().toggleOrderedList().run(), editor.isActive("orderedList"))}
      {btn("Quote", <Quote className={i} />, () => editor.chain().focus().toggleBlockquote().run(), editor.isActive("blockquote"))}
      {btn("Code block", <SquareCode className={i} />, () => editor.chain().focus().toggleCodeBlock().run(), editor.isActive("codeBlock"))}
      {btn("Divider", <Minus className={i} />, () => editor.chain().focus().setHorizontalRule().run())}
      {sep}
      {btn("Insert image", <ImageIcon className={i} />, onImage)}
      {btn("Insert table", <TableIcon className={i} />, () => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run())}
      {editor.isActive("table") ? (
        <>
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => editor.chain().focus().addRowAfter().run()} className="rounded-md px-2 py-1 text-xs text-ink/80 hover:bg-surface">
            + Row
          </button>
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => editor.chain().focus().addColumnAfter().run()} className="rounded-md px-2 py-1 text-xs text-ink/80 hover:bg-surface">
            + Col
          </button>
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => editor.chain().focus().deleteRow().run()} className="rounded-md px-2 py-1 text-xs text-ink/80 hover:bg-surface">
            − Row
          </button>
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => editor.chain().focus().deleteColumn().run()} className="rounded-md px-2 py-1 text-xs text-ink/80 hover:bg-surface">
            − Col
          </button>
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => editor.chain().focus().deleteTable().run()} className="rounded-md px-2 py-1 text-xs text-error hover:bg-red-50">
            Delete table
          </button>
        </>
      ) : null}
      <span className="ml-auto flex">
        {btn("Undo", <Undo2 className={i} />, () => editor.chain().focus().undo().run(), false, !editor.can().undo())}
        {btn("Redo", <Redo2 className={i} />, () => editor.chain().focus().redo().run(), false, !editor.can().redo())}
      </span>
    </div>
  );
}
