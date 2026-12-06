import { useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Italic,
  Strikethrough,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  Quote,
  Undo2,
  Redo2,
  Code,
  Minus,
} from "lucide-react";

export default function LyricsEditor({ content = "", onChange, onBlur }) {
  const editor = useEditor({
    extensions: [StarterKit],
    content,
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML());
    },
    onBlur: ({ editor }) => {
      onBlur?.(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          "tiptap min-h-[150px] outline-none px-4 py-4 text-white leading-relaxed",
      },
    },
  });

  // Synchroniser les changements venant du parent
  useEffect(() => {
    if (!editor) return;

    const currentContent = editor.getHTML();

    if (content !== currentContent) {
      editor.commands.setContent(content || "");
    }
  }, [content, editor]);

  if (!editor) return null;

  const buttonClass = (active = false) =>
    `p-2 rounded-lg transition-colors ${
      active
        ? "bg-purple-600 text-white"
        : "text-zinc-300 hover:bg-zinc-700 hover:text-white"
    }`;

  const ToolbarButton = ({ icon: Icon, active, onClick, title }) => (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={buttonClass(active)}
    >
      <Icon size={18} />
    </button>
  );

  return (
    <div className="w-full rounded-xl border border-zinc-700 bg-zinc-900 overflow-hidden">
      {/* TOOLBAR */}
      <div className="flex flex-wrap items-center gap-1 p-2 border-b border-zinc-700">
        <ToolbarButton
          icon={Bold}
          title="Gras"
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        />

        <ToolbarButton
          icon={Italic}
          title="Italique"
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        />

        <ToolbarButton
          icon={Strikethrough}
          title="Barré"
          active={editor.isActive("strike")}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        />

        <div className="w-px h-6 bg-zinc-700 mx-1" />

        <ToolbarButton
          icon={Heading1}
          title="Titre 1"
          active={editor.isActive("heading", { level: 1 })}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 1 }).run()
          }
        />

        <ToolbarButton
          icon={Heading2}
          title="Titre 2"
          active={editor.isActive("heading", { level: 2 })}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
        />

        <div className="w-px h-6 bg-zinc-700 mx-1" />

        <ToolbarButton
          icon={List}
          title="Liste à puces"
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        />

        <ToolbarButton
          icon={ListOrdered}
          title="Liste numérotée"
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        />

        <ToolbarButton
          icon={Quote}
          title="Citation"
          active={editor.isActive("blockquote")}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        />

        <ToolbarButton
          icon={Code}
          title="Code"
          active={editor.isActive("codeBlock")}
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        />

        <ToolbarButton
          icon={Minus}
          title="Séparateur"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
        />

        <div className="flex-1" />

        <ToolbarButton
          icon={Undo2}
          title="Annuler"
          onClick={() => editor.chain().focus().undo().run()}
        />

        <ToolbarButton
          icon={Redo2}
          title="Rétablir"
          onClick={() => editor.chain().focus().redo().run()}
        />
      </div>

      {/* EDITOR */}
      <EditorContent editor={editor} />

      {/* FOOTER */}
      <div className="flex justify-between px-4 py-2 border-t border-zinc-700 text-xs text-zinc-500">
        <span>Éditeur Tiptap</span>
        <span>{editor.getText().length} caractères</span>
      </div>
    </div>
  );
}
