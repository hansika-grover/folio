"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Highlight from "@tiptap/extension-highlight";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import Typography from "@tiptap/extension-typography";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import { common, createLowlight } from "lowlight";
import { cn } from "@/lib/utils";
import {
  Bold, Italic, Underline as UnderlineIcon, Strikethrough,
  Heading2, Heading3, List, ListOrdered, Quote,
  Code, Code2, Link as LinkIcon, Image as ImageIcon,
  AlignLeft, AlignCenter, AlignRight, Highlighter,
  Minus, Table as TableIcon, Undo, Redo,
} from "lucide-react";

const lowlight = createLowlight(common);

interface RichEditorProps {
  content: string;
  onChange: (html: string) => void;
}

type ToolbarItem =
  | { type: "button"; label: string; icon: React.ComponentType<any>; action: (editor: any) => void; active?: (editor: any) => boolean; disabled?: (editor: any) => boolean }
  | { type: "divider" };

export function RichEditor({ content, onChange }: RichEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        heading: { levels: [1, 2, 3] },
      }),
      CodeBlockLowlight.configure({ lowlight }),
      Highlight.configure({ multicolor: false }),
      Image.configure({ inline: false, allowBase64: true }),
      Link.configure({ openOnClick: false, HTMLAttributes: { rel: "noopener noreferrer" } }),
      Placeholder.configure({ placeholder: "Start writing…" }),
      Typography,
      Underline,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Table.configure({ resizable: true }),
      TableRow,
      TableCell,
      TableHeader,
    ],
    content,
    editorProps: {
      attributes: { class: "tiptap focus:outline-none" },
    },
    onUpdate({ editor }) {
      onChange(editor.getHTML());
    },
    immediatelyRender: false,
  });

  if (!editor) return null;

  const addLink = () => {
    const url = window.prompt("URL:");
    if (url) {
      editor.chain().focus().setLink({ href: url }).run();
    } else {
      editor.chain().focus().unsetLink().run();
    }
  };

  const addImage = () => {
    const url = window.prompt("Image URL:");
    if (url) editor.chain().focus().setImage({ src: url }).run();
  };

  const addTable = () => {
    editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
  };

  const toolbarGroups: ToolbarItem[][] = [
    [
      { type: "button", label: "Undo", icon: Undo, action: (e) => e.chain().focus().undo().run(), disabled: (e) => !e.can().undo() },
      { type: "button", label: "Redo", icon: Redo, action: (e) => e.chain().focus().redo().run(), disabled: (e) => !e.can().redo() },
    ],
    [
      { type: "button", label: "Bold", icon: Bold, action: (e) => e.chain().focus().toggleBold().run(), active: (e) => e.isActive("bold") },
      { type: "button", label: "Italic", icon: Italic, action: (e) => e.chain().focus().toggleItalic().run(), active: (e) => e.isActive("italic") },
      { type: "button", label: "Underline", icon: UnderlineIcon, action: (e) => e.chain().focus().toggleUnderline().run(), active: (e) => e.isActive("underline") },
      { type: "button", label: "Strikethrough", icon: Strikethrough, action: (e) => e.chain().focus().toggleStrike().run(), active: (e) => e.isActive("strike") },
      { type: "button", label: "Highlight", icon: Highlighter, action: (e) => e.chain().focus().toggleHighlight().run(), active: (e) => e.isActive("highlight") },
    ],
    [
      { type: "button", label: "H2", icon: Heading2, action: (e) => e.chain().focus().toggleHeading({ level: 2 }).run(), active: (e) => e.isActive("heading", { level: 2 }) },
      { type: "button", label: "H3", icon: Heading3, action: (e) => e.chain().focus().toggleHeading({ level: 3 }).run(), active: (e) => e.isActive("heading", { level: 3 }) },
    ],
    [
      { type: "button", label: "Bullet list", icon: List, action: (e) => e.chain().focus().toggleBulletList().run(), active: (e) => e.isActive("bulletList") },
      { type: "button", label: "Ordered list", icon: ListOrdered, action: (e) => e.chain().focus().toggleOrderedList().run(), active: (e) => e.isActive("orderedList") },
      { type: "button", label: "Blockquote", icon: Quote, action: (e) => e.chain().focus().toggleBlockquote().run(), active: (e) => e.isActive("blockquote") },
      { type: "button", label: "Divider", icon: Minus, action: (e) => e.chain().focus().setHorizontalRule().run() },
    ],
    [
      { type: "button", label: "Inline code", icon: Code, action: (e) => e.chain().focus().toggleCode().run(), active: (e) => e.isActive("code") },
      { type: "button", label: "Code block", icon: Code2, action: (e) => e.chain().focus().toggleCodeBlock().run(), active: (e) => e.isActive("codeBlock") },
    ],
    [
      { type: "button", label: "Align left", icon: AlignLeft, action: (e) => e.chain().focus().setTextAlign("left").run(), active: (e) => e.isActive({ textAlign: "left" }) },
      { type: "button", label: "Align center", icon: AlignCenter, action: (e) => e.chain().focus().setTextAlign("center").run(), active: (e) => e.isActive({ textAlign: "center" }) },
      { type: "button", label: "Align right", icon: AlignRight, action: (e) => e.chain().focus().setTextAlign("right").run(), active: (e) => e.isActive({ textAlign: "right" }) },
    ],
    [
      { type: "button", label: "Link", icon: LinkIcon, action: addLink, active: (e) => e.isActive("link") },
      { type: "button", label: "Image", icon: ImageIcon, action: addImage },
      { type: "button", label: "Table", icon: TableIcon, action: addTable },
    ],
  ];

  return (
    <div className="border border-[var(--border)] rounded-xl overflow-hidden bg-[var(--surface)]">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-0.5 p-2 border-b border-[var(--border)] bg-[var(--surface-raised)]">
        {toolbarGroups.map((group, gi) => (
          <div key={gi} className="flex items-center gap-0.5">
            {gi > 0 && <div className="w-px h-5 bg-[var(--border)] mx-1" />}
            {group.map((item) => {
              if (item.type === "divider") return <div key="d" className="w-px h-5 bg-[var(--border)] mx-1" />;
              const Icon = item.icon;
              const isActive = item.active?.(editor) ?? false;
              const isDisabled = item.disabled?.(editor) ?? false;
              return (
                <button
                  key={item.label}
                  type="button"
                  title={item.label}
                  disabled={isDisabled}
                  onClick={() => item.action(editor)}
                  className={cn(
                    "flex items-center justify-center w-7 h-7 rounded text-sm",
                    "transition-colors duration-100",
                    isActive
                      ? "bg-[var(--accent)] text-white"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-overlay)]",
                    isDisabled && "opacity-30 cursor-not-allowed"
                  )}
                >
                  <Icon size={14} />
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Editor content */}
      <EditorContent editor={editor} className="min-h-[450px] max-h-[700px] overflow-y-auto" />
    </div>
  );
}
