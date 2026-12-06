import { useRef, useEffect } from "react";
import { themes, ui } from "../styles/styles";
import { sanitizeLyricsHtml } from "../utils/sanitizeHtml";
import Dropdown_Progression from "./Dropdown_Progression";
import LyricsEditor from "../components/LyricsEditor";
import {
  Music4,
  EyeOff,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Trash2,
  ListChevronsUpDown,
  ListChevronsDownUp,
  X,
  FileText,
  Guitar,
} from "lucide-react";

export default function LyricsBlockEditor({
  block,
  progression,
  song,
  isOpen,
  onToggle,
  onUpdate,
  onContentChange,
  onContentBlur,
  onRequestDelete,
  onMoveUp,
  onMoveDown,
  canMoveUp,
  canMoveDown,
}) {
  const textareaRef = useRef(null);
  const contentType = block.content_type || "text";
  const isTab = contentType === "tab";

  const themeMap = Object.fromEntries(themes.map((t) => [t.name, t]));
  const theme = themeMap[progression?.theme] || themes[0];
  const moveButtonClass = `
    px-1
    rounded
    text-purple-400
    hover:bg-white/10
    hover:text-purple-200
    disabled:opacity-20
    disabled:cursor-not-allowed
    cursor-pointer
  `;

  useEffect(() => {
    if (!isOpen || !isTab) return;

    const textarea = textareaRef.current;

    if (!textarea) return;

    textarea.style.height = "0px";
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, [block.content, isOpen, isTab]);

  // TOOGLE LYRICS/TAB
  function toggleContentType() {
    if (isTab) {
      onUpdate(block.id, {
        content_type: "text",
      });
    } else {
      onUpdate(block.id, {
        content_type: "tab",
        content:
          block.content?.trim() && block.content !== " "
            ? block.content
            : DEFAULT_TAB,
      });
    }
  }

  const DEFAULT_TAB = [
    "e|--------------------------------------------|",
    "B|--------------------------------------------|",
    "G|--------------------------------------------|",
    "D|--------------------------------------------|",
    "A|--------------------------------------------|",
    "E|--------------------------------------------|",
  ].join("\n");

  return (
    <div className={`${ui.innerSection}`}>
      {/* VISIBLE BAR */}
      <div className="flex w-full items-center justify-between">
        {/* BLOCK 1: Expand + Badge + Lebel size */}
        <div className="flex items-center">
          {/* EXPAND BTNS */}
          <div className="flex flex-col">
            <button
              type="button"
              onClick={onMoveUp}
              disabled={!canMoveUp}
              className={moveButtonClass}
              title="Déplacer vers le haut"
            >
              <ChevronUp size={16} />
            </button>

            <button
              type="button"
              onClick={onMoveDown}
              disabled={!canMoveDown}
              className={moveButtonClass}
              title="Déplacer vers le bas"
            >
              <ChevronDown size={16} />
            </button>
          </div>

          {/* PROGRESSION */}
          <div className="w-14 max-[650px]:w-12 flex justify-end mr-2">
            <Dropdown_Progression
              value={block.progression_id}
              options={song.progressions}
              displayLabel={block.display_label}
              theme={theme}
              onChange={(progressionId) =>
                onUpdate(block.id, {
                  progression_id: progressionId,
                })
              }
            />
          </div>

          {/* LABEL SIZE */}
          <div className="flex items-center">
            {(() => {
              const defaultIsFull =
                progression?.label === "Intro" ||
                progression?.label === "Final";

              const isFull =
                block.display_label != null
                  ? block.display_label === "full"
                  : defaultIsFull;

              return (
                <button
                  type="button"
                  title={
                    isFull ? "Afficher le nom court" : "Afficher le nom complet"
                  }
                  onClick={() =>
                    onUpdate(block.id, {
                      display_label: isFull ? "short" : "full",
                    })
                  }
                  className={`
                      flex items-center justify-left
                      w-6 h-7 rounded
                      text-white text-xs
                      cursor-pointer
                      transition-all duration-150
                      hover:text-purple-400
                      hover:font-bold
                    `}
                >
                  {isFull ? "Abc" : "A"}
                </button>
              );
            })()}
          </div>
        </div>

        {/* EXPAND TOGGLE + PREVIEW LYRICS */}
        <button
          type="button"
          onClick={() => onToggle(block.id)}
          className="
            flex flex-1 items-center min-w-0 min-[650px]:ml-4
            text-white/50 text-left
            hover:text-purple-400
            hover:font-bold
            cursor-pointer
          "
        >
          <span className="shrink-0">
            {isOpen ? <ChevronDown /> : <ChevronRight />}
          </span>

          <span
            className={`
              flex-1 min-w-0 truncate
              transition-opacity duration-150
              ${isOpen ? "opacity-0" : "opacity-100"}
            `}
          >
            {isTab ? (
              <span className="font-mono">
                {block.content?.split(/\r?\n/)[0] || ""}
              </span>
            ) : (
              <span
                dangerouslySetInnerHTML={{
                  __html: sanitizeLyricsHtml(block.content),
                }}
              />
            )}
          </span>
        </button>

        {/* BLOCK 2: Param Btns */}
        <div className="flex gap-4">
          {/* CONTENT TYPE */}
          <button
            type="button"
            title={isTab ? "Passer en mode texte" : "Passer en mode tablature"}
            onClick={toggleContentType}
            className={`
              flex items-center justify-center
              w-7 h-7
              cursor-pointer
              transition-colors duration-150
              ${isTab ? "text-green-400" : "text-purple-400 hover:text-purple-300"}
            `}
          >
            {isTab ? <Guitar size={18} /> : <FileText size={18} />}
          </button>

          <div className="flex">
            {/* CHORDS */}
            <div className="pt-1">
              <div
                title={
                  block.show_chords
                    ? "Cacher les accords"
                    : "Montrer les accords"
                }
                onClick={() =>
                  onUpdate(block.id, {
                    show_chords: block.show_chords ? 0 : 1,
                  })
                }
                className={`
                    flex items-center justify-center
                    w-7 h-7
                    cursor-pointer select-none
                    transition-colors duration-150
                    ${
                      block.show_chords
                        ? "text-blue-400 hover:text-blue-300"
                        : "text-purple-400 hover:text-purple-300"
                    }
                  `}
              >
                {block.show_chords ? (
                  <Music4 size={18} />
                ) : (
                  <EyeOff size={18} />
                )}
              </div>
            </div>
            {/* Mb toggle */}
            <div className="pt-1">
              <button
                type="button"
                title={
                  (block.mb ?? 0) === 4
                    ? "Réduire l'espace après ce block"
                    : "Augmenter l'espace après ce block"
                }
                onClick={() =>
                  onUpdate(block.id, {
                    mb: (block.mb ?? 0) === 4 ? 0 : 4,
                  })
                }
                className={`
                  flex items-center justify-center
                  w-7 h-7
                  cursor-pointer
                  transition-colors duration-150
                  ${(block.mb ?? 0) === 4 ? "text-amber-400" : "text-green-400"}
                `}
              >
                {(block.mb ?? 0) === 4 ? (
                  <ListChevronsDownUp size={18} />
                ) : (
                  <ListChevronsUpDown size={18} />
                )}
              </button>
            </div>
          </div>
          {/* BLOCK 3 : DELETE */}
          <button
            title="Supprimer le block définitivement"
            onClick={() => onRequestDelete(block.id)}
            className="group text-red-500 transition-colors duration-150 cursor-pointer"
          >
            <Trash2 size={18} className="group-hover:hidden " />
            <X size={18} className="hidden group-hover:block " />
          </button>
        </div>
      </div>

      {/* HIDDEN PART */}
      <div
        className={`
            grid
            transition-[grid-template-rows]
            duration-200
            ease-out
            ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}
          `}
      >
        <div className="overflow-hidden">
          {/* LYRICS */}
          {isTab ? (
            <textarea
              ref={textareaRef}
              value={block.content || ""}
              onChange={(e) => onContentChange(block.id, e.target.value)}
              onBlur={(e) => onContentBlur(block.id, e.target.value)}
              wrap="off"
              spellCheck={false}
              rows={8}
              className={`
                ${ui.input}
                w-full
                leading-tight
                py-2
                resize-y
                font-mono
                whitespace-pre
                overflow-x-auto
              `}
            />
          ) : (
            <LyricsEditor
              content={block.content || ""}
              onChange={(value) => onContentChange(block.id, value)}
              onBlur={(value) => onContentBlur(block.id, value)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
