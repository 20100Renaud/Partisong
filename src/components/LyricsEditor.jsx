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
  Trash2,
} from "lucide-react";

function ToolbarButton({ icon: Icon, onClick, title, danger }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`p-2 rounded hover:bg-zinc-700 transition ${
        danger ? "text-red-500 hover:text-red-400" : "text-white"
      }`}
    >
      <Icon size={16} />
    </button>
  );
}

export default function LyricsEditor({ content = "", onChange, onBlur }) {
  const editor = useEditor(
    {
      extensions: [StarterKit],
      content,
      immediatelyRender: false,

      onUpdate: ({ editor }) => {
        onChange?.(editor.getHTML());
      },

      onBlur: ({ editor }) => {
        onBlur?.(editor.getHTML());
      },

      editorProps: {
        attributes: {
          class: "tiptap outline-none px-2 text-white leading-normal",
        },
      },
    },
    [],
  );

  useEffect(() => {
    if (!editor) return;

    const currentContent = editor.getHTML();

    if (content !== currentContent) {
      editor.commands.setContent(content || "");
    }
  }, [content, editor]);

  if (!editor) return null;




  return (
    <div className="w-full rounded-xl border border-zinc-700 bg-zinc-900 overflow-hidden">
      {/* TOOLBAR */}
      <div className="flex flex-wrap items-center gap-1 p-2 border-b border-zinc-700">
        <ToolbarButton
          icon={Bold}
          title="Gras"
          onClick={() => editor.chain().focus().toggleBold().run()}
        />

        <ToolbarButton
          icon={Italic}
          title="Italique"
          onClick={() => editor.chain().focus().toggleItalic().run()}
        />

        <ToolbarButton
          icon={Strikethrough}
          title="Barré"
          onClick={() => editor.chain().focus().toggleStrike().run()}
        />

        <div className="w-px h-6 bg-zinc-700 mx-1" />

        <ToolbarButton
          icon={Heading1}
          title="Titre 1"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 1 }).run()
          }
        />

        <ToolbarButton
          icon={Heading2}
          title="Titre 2"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
        />

        <div className="w-px h-6 bg-zinc-700 mx-1" />

        <ToolbarButton
          icon={List}
          title="Liste à puces"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        />

        <ToolbarButton
          icon={ListOrdered}
          title="Liste numérotée"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        />

        <ToolbarButton
          icon={Quote}
          title="Citation"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        />

        <ToolbarButton
          icon={Code}
          title="Code"
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        />

        <ToolbarButton
          icon={Minus}
          title="Séparateur"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
        />

        <ToolbarButton
          icon={Trash2}
          title="Vider le contenu"
          danger
          onClick={() => editor.commands.clearContent(true)}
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
