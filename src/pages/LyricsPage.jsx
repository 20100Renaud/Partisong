import { useEffect, useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { getSong, DEMO_MODE } from "../api";
import LyricsBlockEditor from "../components/LyricsBlockEditor";
import LyricsPage_Header from "../components/LyricsPage_Header";
import { ui } from "../styles/styles";
import { formatOptions } from "../constants/page";
import { ConfirmModal } from "../components/Modal";
import { motion } from "framer-motion";
import Dropdown from "../components/Dropdown";
import { ChevronUp, ChevronDown } from "lucide-react";

export default function LyricsPage(props) {
  const [localSong, setLocalSong] = useState(null);
  const embedded = props.embedded ?? false;
  const setSong = embedded ? props.setSong : setLocalSong;
  const song = embedded ? props.song : localSong;
  const { id } = useParams();
  const toggleFullscreen = props.toggleFullscreen;
  const [loading, setLoading] = useState(false);
  const [replaceConfirmOpen, setReplaceConfirmOpen] = useState(false);
  const [openBlockId, setOpenBlockId] = useState(null);
  const [confirmState, setConfirmState] = useState({
    open: false,
    blockId: null,
  });
  const [deleteConfirm, setDeleteConfirm] = useState({
    open: false,
    blockId: null,
  });
  const [replaceFormat, setReplaceFormat] = useState({
    from: "b",
    to: "u",
  });
  const [bulkLoading, setBulkLoading] = useState(false);
  const bulkLyrics = props.bulkLyrics ?? "";
  const setBulkLyrics = props.setBulkLyrics;
  const [bulkCollapsed, setBulkCollapsed] = useState(true);
  const bulkProgressionId = props.bulkProgressionId ?? "";
  const setBulkProgressionId = props.setBulkProgressionId;

  const bulkSelection = props.bulkSelection ?? {
    start: 0,
    end: 0,
  };
  const setBulkSelection = props.setBulkSelection;

  const [selectedFormat, setSelectedFormat] = useState("b");

  const columnCount = props.columnCount ?? 2;
  const setColumnCount = props.setColumnCount;

  // Toggle
  useEffect(() => {
    if (embedded) return;

    getSong(id).then(setLocalSong).catch(console.error);
  }, [id, embedded]);

  const toggleBlock = (blockId) => {
    setOpenBlockId((prev) => (prev === blockId ? null : blockId));
  };


  // Initialize the bulk (closed)
  useEffect(() => {
    setBulkCollapsed(!bulkLyrics);
  }, []);

  // Initialize the first progession
  useEffect(() => {
    if (song?.progressions?.length && !bulkProgressionId) {
      setBulkProgressionId(String(song.progressions[0].id));
    }
  }, [song, bulkProgressionId]);

  // ADD BLOCK
  const allBlocks =
    song?.progressions?.flatMap((p) => p.lyricsBlocks || []) || [];

  const nextPosition =
    allBlocks.length > 0
      ? Math.max(...allBlocks.map((b) => b.position ?? 0)) + 1
      : 0;

  async function addBlock() {
    if (DEMO_MODE) return;

    const response = await fetch(`/api/lyrics-blocks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        song_id: song?.id,
        progression_id: song?.progressions?.[0]?.id || null,
        content: "",
        show_chords: 0,
        position: nextPosition,
        mb: 4,
      }),
    });

    const newBlock = await response.json();

    setSong((prev) => ({
      ...prev,
      progressions: prev.progressions.map((p) => {
        if (p.id === newBlock.progression_id) {
          return {
            ...p,
            lyricsBlocks: [...(p.lyricsBlocks || []), newBlock],
          };
        }

        return p;
      }),
    }));
    setOpenBlockId(newBlock.id);
  }

  // CREATE BLOCK FROM BULK LYRICS
  async function createBlockFromSelection() {
    if (bulkLoading) return;

    const { start, end } = bulkSelection;

    if (start === end) return;

    const selectedText = bulkLyrics.slice(start, end).trim();

    if (!selectedText) return;

    if (DEMO_MODE) return;

    setBulkLoading(true);

    try {
      const response = await fetch("/api/lyrics-blocks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          song_id: song.id,
          progression_id: bulkProgressionId
            ? Number(bulkProgressionId)
            : song.progressions?.[0]?.id || null,
          content: selectedText,
          show_chords: 0,
          position: nextPosition,
          mb: 4,
        }),
      });

      const responseText = await response.text();

      if (!response.ok) {
        console.error("Erreur API :", response.status, responseText);
        throw new Error(responseText || "Erreur API");
      }

      const newBlock = JSON.parse(responseText);

      // ADD BLOCK TO SONG
      setSong((prev) => ({
        ...prev,
        progressions: prev.progressions.map((p) => {
          if (p.id === newBlock.progression_id) {
            return {
              ...p,
              lyricsBlocks: [...(p.lyricsBlocks || []), newBlock],
            };
          }

          return p;
        }),
      }));

      // REMOVE SELECTED TEXT
      const newLyrics = bulkLyrics.slice(0, start) + bulkLyrics.slice(end);

      setBulkLyrics(newLyrics);

      // RESET SELECTION
      setBulkSelection({
        start: 0,
        end: 0,
      });

      // OPEN NEW BLOCK
      setOpenBlockId(newBlock.id);
    } catch (error) {
      console.error("Erreur création block :", error);
      alert("Impossible de créer le block. Les paroles ont été conservées.");
    } finally {
      setBulkLoading(false);
    }
  }

  // UPDATE HELPER
  function updateBlockInSong(song, blockId, patch) {
    return {
      ...song,
      progressions: song.progressions.map((p) => ({
        ...p,
        lyricsBlocks: (p.lyricsBlocks || []).map((b) =>
          b.id === blockId ? { ...b, ...patch } : b,
        ),
      })),
    };
  }

  function handleContentChange(blockId, value) {
    setSong((prev) =>
      updateBlockInSong(prev, blockId, {
        content: value,
      }),
    );
  }

  async function handleContentBlur(blockId, value) {
    if (DEMO_MODE) return;

    await fetch(`/api/lyrics-blocks/${blockId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        content: value,
      }),
    });
  }

  // UPDATE LYRICS BLOCK
  async function updateBlock(id, patch) {
    setSong((prev) => updateBlockInSong(prev, id, patch));

    if (DEMO_MODE) return;

    await fetch(`/api/lyrics-blocks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
  }

  // DELETE BLOCK
  async function deleteBlock(id) {
    if (DEMO_MODE) return;

    await fetch(`/api/lyrics-blocks/${id}`, {
      method: "DELETE",
    });

    if (DEMO_MODE) return;

    setSong((prev) => ({
      ...prev,
      progressions: prev.progressions.map((p) => ({
        ...p,
        lyricsBlocks: (p.lyricsBlocks || []).filter((b) => b.id !== id),
      })),
    }));
  }

  // CLEAR TEXT FORMATTING
  function requestStrip(blockId = null) {
    setConfirmState({
      open: true,
      blockId,
    });
  }

  // OK btn logic
  async function handleConfirm() {
    setLoading(true);
    await stripHtml(confirmState.blockId);
    setConfirmState({ open: false, blockId: null });
    setLoading(false);
  }

  // CANCEL btn logic
  function handleCancel() {
    setConfirmState({ open: false, blockId: null });
  }

  // TRANSFORM TEXT into html
  async function stripHtml(blockId = null) {
    const isAll = !blockId;

    const strip = (html = "") => {
      const div = document.createElement("div");
      div.innerHTML = html;
      return div.textContent || "";
    };

    let updates = [];

    setSong((prev) => {
      const updated = structuredClone(prev);

      updated.progressions.forEach((p) => {
        p.lyricsBlocks?.forEach((b) => {
          if (isAll || b.id === blockId) {
            const clean = strip(b.content);
            b.content = clean;

            updates.push({
              id: b.id,
              content: clean,
            });
          }
        });
      });

      return updated;
    });

    if (DEMO_MODE) return;

    await Promise.all(
      updates.map((u) =>
        fetch(`/api/lyrics-blocks/${u.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            content: u.content,
          }),
        }),
      ),
    );
  }

  // SWITCH TEXT FORMATTING
  function getFormatLabel(value) {
    return formatOptions.find((f) => f.value === value)?.label || value;
  }

  async function replaceFormattingTags(fromTag, toTag) {
    const openRegex = new RegExp(`<${fromTag}>`, "g");
    const closeRegex = new RegExp(`</${fromTag}>`, "g");

    let updates = [];

    setSong((prev) => {
      const updated = structuredClone(prev);

      updated.progressions.forEach((p) => {
        p.lyricsBlocks?.forEach((b) => {
          const newContent = b.content
            .replace(openRegex, `<${toTag}>`)
            .replace(closeRegex, `</${toTag}>`);

          if (newContent !== b.content) {
            b.content = newContent;

            updates.push({
              id: b.id,
              content: newContent,
            });
          }
        });
      });

      return updated;
    });

    if (DEMO_MODE) return;

    await Promise.all(
      updates.map((u) =>
        fetch(`/api/lyrics-blocks/${u.id}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            content: u.content,
          }),
        }),
      ),
    );
  }

  if (!song) return <div>Loading...</div>;

  // STORE POSITIONS
  const blocks = useMemo(() => {
    return [...song.progressions.flatMap((p) => p.lyricsBlocks || [])].sort(
      (a, b) => (a.position ?? 0) - (b.position ?? 0),
    );
  }, [song?.progressions]);

  // SWITCH BLOCK
  async function moveBlock(blockId, direction) {
    const currentIndex = blocks.findIndex((block) => block.id === blockId);

    if (currentIndex === -1) return;

    const targetIndex = currentIndex + direction;

    if (targetIndex < 0 || targetIndex >= blocks.length) {
      return;
    }

    const reordered = [...blocks];

    [reordered[currentIndex], reordered[targetIndex]] = [
      reordered[targetIndex],
      reordered[currentIndex],
    ];

    const updates = reordered.map((block, index) => ({
      id: block.id,
      position: index,
    }));

    const positionMap = new Map(
      updates.map((update) => [update.id, update.position]),
    );

    // UI update
    setSong((prev) => ({
      ...prev,
      progressions: prev.progressions.map((p) => ({
        ...p,
        lyricsBlocks: (p.lyricsBlocks || []).map((block) => {
          const position = positionMap.get(block.id);

          return position !== undefined ? { ...block, position } : block;
        }),
      })),
    }));

    if (DEMO_MODE) return;

    try {
      await Promise.all(
        updates.map((update) =>
          fetch(`/api/lyrics-blocks/${update.id}`, {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              position: update.position,
            }),
          }),
        ),
      );
    } catch (error) {
      console.error("Failed to reorder blocks:", error);
    }
  }

  //
  //
  //
  //
  //
  //
  // ----------------------CONTENT---------------------------------------------
  //
  //
  //
  //
  //
  //
  //

  return (
    <div className="mx-auto max-w-4xl rounded-xl p-10 max-[650px]:p-4">
      {/* 1. ----------------------HEADER------------------------ */}
      {/* PAGE TITLE */}
      <LyricsPage_Header
        toggleFullscreen={toggleFullscreen}
        replaceFormat={replaceFormat}
        setReplaceFormat={setReplaceFormat}
        onOpenReplaceConfirm={() => setReplaceConfirmOpen(true)}
        onClearFormatting={() => requestStrip(null)}
      />

      {/* BULK LYRICS */}
      <div className={`${ui.section} !py-2  mb-6`}>
        {/* HEADER */}
        <button
          type="button"
          onClick={() => setBulkCollapsed((prev) => !prev)}
          className="flex items-center justify-between w-full text-white mb- cursor-pointer"
        >
          <h3 className="font-semibold">Découpage rapide des paroles</h3>

          {bulkCollapsed ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
        </button>

        {/* CONTENT */}
        {!bulkCollapsed && (
          <>
            <textarea
              rows={4}
              value={bulkLyrics}
              onChange={(e) => setBulkLyrics(e.target.value)}
              onSelect={(e) => {
                setBulkSelection({
                  start: e.target.selectionStart,
                  end: e.target.selectionEnd,
                });
              }}
              placeholder="Colle toutes les paroles de ta chanson ici..."
              className={`${ui.input} mt-4 bulk-textarea w-full overflow-y-auto resize-y leading-relaxed`}
            />

            <div className="flex items-center justify-between gap-3 mt-3">
              {/* COUNTER */}
              <span className="text-xs text-white/50">
                {bulkSelection.end > bulkSelection.start
                  ? `${bulkSelection.end - bulkSelection.start} caractères sélectionnés`
                  : `${bulkLyrics.length} caractères`}
              </span>

              {/* DESTINATION + CREATE */}
              <div className="flex items-center gap-2">
                <Dropdown
                  value={bulkProgressionId}
                  options={song.progressions}
                  onChange={setBulkProgressionId}
                  getOptionValue={(progression) => String(progression.id)}
                  className="w-36"
                  triggerClassName={`${ui.input} cursor-pointer text-left`}
                  renderTrigger={({ selected, open }) => (
                    <div className="flex items-center justify-between gap-2">
                      <span>{selected?.label || "Destination"}</span>
                      <span>
                        {open ? (
                          <ChevronDown size={20} />
                        ) : (
                          <ChevronUp size={20} />
                        )}
                      </span>
                    </div>
                  )}
                  renderOption={({ option, selected }) => (
                    <div className={selected ? "text-purple-300" : ""}>
                      {option.label}
                    </div>
                  )}
                />

                <button
                  type="button"
                  onClick={createBlockFromSelection}
                  disabled={
                    bulkLoading ||
                    bulkSelection.start === bulkSelection.end ||
                    !bulkLyrics
                      .slice(bulkSelection.start, bulkSelection.end)
                      .trim()
                  }
                  className={`${ui.button} px-10 py-2 whitespace-nowrap disabled:opacity-30 disabled:cursor-not-allowed`}
                >
                  {bulkLoading ? "Création..." : "+ Créer un block"}
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* COLUMN COUNT */}
      <div className={`${ui.section} mb-6`}>
        <div className="flex items-center justify-between gap-4">
          <span className="text-white font-semibold">Nombre de colonnes</span>

          <div className="flex items-center gap-2">
            {[1, 2, 3].map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => setColumnCount?.(count)}
                className={`${ui.buttonSm} px-4 py-2 ${
                  columnCount === count
                    ? ""
                    : "bg-gradient-to-b from-zinc-500 to-zinc-800"
                }`}
              >
                {count}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. ----------BLOCK LIST-------------- */}
      <div className={`${ui.section}`}>
        {blocks.map((block, index) => {
          const progression = song.progressions.find(
            (p) => p.id === block.progression_id,
          );

          if (!progression) return null;

          return (
            <motion.div
              key={block.id}
              layout="position"
              transition={{
                layout: {
                  duration: 0.2,
                  ease: "easeInOut",
                },
              }}
              className="relative"
              style={{
                marginBottom: `${(block.mb ?? 0) * 4}px`,
              }}
            >
              <LyricsBlockEditor
                block={block}
                progression={progression}
                song={song}
                isOpen={openBlockId === block.id}
                selectedFormat={selectedFormat}
                onFormatChange={setSelectedFormat}
                onToggle={toggleBlock}
                onUpdate={updateBlock}
                onContentChange={handleContentChange}
                onContentBlur={handleContentBlur}
                onRequestStrip={requestStrip}
                onRequestDelete={(blockId) =>
                  setDeleteConfirm({
                    open: true,
                    blockId,
                  })
                }
                onMoveUp={() => moveBlock(block.id, -1)}
                onMoveDown={() => moveBlock(block.id, 1)}
                canMoveUp={index > 0}
                canMoveDown={index < blocks.length - 1}
              />
            </motion.div>
          );
        })}
      </div>

      {/* ADD BLOCK */}
      <div className="flex justify-center">
        <button onClick={addBlock} className={`${ui.button} py-2 px-6 m-8`}>
          + Ajouter un block
        </button>
      </div>

      {/* CONFIRMATION MODALS */}
      <ConfirmModal
        open={confirmState.open}
        title="Attention"
        message={
          confirmState.blockId
            ? "Supprimer la mise en forme de ce block ?"
            : "Supprimer la mise en forme de tous les blocks ?"
        }
        onConfirm={handleConfirm}
        onCancel={handleCancel}
        loading={loading}
      />

      <ConfirmModal
        open={replaceConfirmOpen}
        title="Attention"
        message={`
          Remplace tous les ${getFormatLabel(replaceFormat.from)}
          par ${getFormatLabel(replaceFormat.to)}
          dans tous les blocks?
          `}
        onCancel={() => setReplaceConfirmOpen(false)}
        onConfirm={async () => {
          await replaceFormattingTags(replaceFormat.from, replaceFormat.to);

          setReplaceConfirmOpen(false);
        }}
      />

      <ConfirmModal
        open={deleteConfirm.open}
        title="Attention"
        message="Supprimer ce block définitivement ?"
        onCancel={() =>
          setDeleteConfirm({
            open: false,
            blockId: null,
          })
        }
        onConfirm={async () => {
          await deleteBlock(deleteConfirm.blockId);

          setDeleteConfirm({
            open: false,
            blockId: null,
          });
        }}
      />
    </div>
  );
}
