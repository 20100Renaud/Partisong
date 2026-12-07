import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { styles, ui, themes } from "../styles/styles";
import { ConfirmModal } from "../components/Modal";
import { getSong, DEMO_MODE } from "../api";
import DescriptionPage_Header from "../components/DescriptionPage_Header";
import { DEFAULT_GROOVE } from "../../shared/groove.js";
import { Trash2, ChevronUp, ChevronDown, Eye, EyeOff } from "lucide-react";

export default function DescriptionPage(props) {
  const [animatingId, setAnimatingId] = useState(null);
  const embedded = props.embedded ?? false;
  const [localSong, setLocalSong] = useState(null);
  const setSong = embedded ? props.setSong : setLocalSong;
  const { id } = useParams();
  const toggleFullscreen = props.toggleFullscreen;
  const song = embedded ? props.song : localSong;
  const [openThemeId, setOpenThemeId] = useState(null);
  const [confirmState, setConfirmState] = useState({
    open: false,
    progressionId: null,
  });

  useEffect(() => {
    if (embedded) return;

    getSong(id).then(setLocalSong).catch(console.error);
  }, [id, embedded]);

  // THEMES
  const themeMap = Object.fromEntries(themes.map((t) => [t.name, t]));

  function getTheme(name) {
    return themeMap[name] || themes[0];
  }

  useEffect(() => {
    function handleClick() {
      setOpenThemeId(null);
    }

    window.addEventListener("click", handleClick);

    return () => window.removeEventListener("click", handleClick);
  }, []);

  // TOGGLE HEADER VISIBILITY
  function toggleHeaderVisibility(progression) {
    updateProgression(
      progression.id,
      "show_in_header",
      progression.show_in_header === 0 || progression.show_in_header === false
        ? 1
        : 0,
    );
  }

  // UPDATE PROGRESSION
  function updateProgression(id, field, value) {
    setSong((prev) => {
      const updated = structuredClone(prev);
      const p = updated.progressions.find((x) => x.id === id);
      if (p) p[field] = value;
      return updated;
    });

    if (DEMO_MODE) return;

    fetch(`/api/progressions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: value }),
    });
  }

  // UPDATE CHORD
  function updateChord(progressionId, chordId, value) {
    setSong((prev) => {
      const updated = structuredClone(prev);
      const prog = updated.progressions.find((p) => p.id === progressionId);
      if (!prog) return prev;

      const chord = prog.chords.find((c) => c.id === chordId);
      if (chord) chord.value = value;
      return updated;
    });

    if (DEMO_MODE) return;

    fetch(`/api/chords/${chordId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ value }),
    });
  }

  // UPDATE GROOVE
  async function updateGroove(groove) {
    setSong((prev) => ({
      ...prev,
      groove,
    }));

    if (DEMO_MODE) return;

    try {
      await fetch(`/api/songs/${song.id}/groove`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(groove),
      });
    } catch (error) {
      console.error("Failed to update groove:", error);
    }
  }

  // UPDATE NOTES
  function updateNotes(value) {
    setSong((prev) => ({
      ...prev,
      notes: value,
    }));

    if (DEMO_MODE) return;

    fetch(`/api/songs/${song.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ notes: value }),
    }).catch((error) => {
      console.error("Erreur sauvegarde des notes :", error);
    });
  }

  // UPDATE PATTERN
  function updatePattern(index, value) {
    const pattern = [...song.groove.pattern];
    pattern[index] = value;

    updateGroove({
      ...song.groove,
      pattern,
    });
  }

  // UPDATE STRUMMING
  function updateStrum(index, value) {
    const strumming = [...song.groove.strumming];
    strumming[index] = value;

    updateGroove({
      ...song.groove,
      strumming,
    });
  }

  // ADD PROGRESSION
  async function addProgression() {
    if (DEMO_MODE) return;

    const res = await fetch(`/api/progressions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        song_id: song.id,
        label: "Nom",
        position: song.progressions?.length ?? 0,
        theme: "red",
        chordCount: 4,
      }),
    });

    const newProg = await res.json();

    setSong((prev) => ({
      ...prev,
      progressions: [
        ...(prev.progressions ?? []),
        {
          ...newProg,
          chords: newProg.chords ?? [],
        },
      ],
    }));
  }

  // MOVE PROGRESSION
  async function moveProgression(progressionId, direction) {
    const currentIndex = song.progressions.findIndex(
      (p) => p.id === progressionId,
    );

    if (currentIndex === -1) return;

    const targetIndex = currentIndex + direction;

    if (targetIndex < 0 || targetIndex >= song.progressions.length) {
      return;
    }

    const reordered = [...song.progressions];

    [reordered[currentIndex], reordered[targetIndex]] = [
      reordered[targetIndex],
      reordered[currentIndex],
    ];

    const updates = reordered.map((progression, index) => ({
      id: progression.id,
      position: index,
    }));

    // UPDATE
    setSong((prev) => ({
      ...prev,
      progressions: prev.progressions
        .map((progression) => {
          const update = updates.find((u) => u.id === progression.id);

          return update
            ? { ...progression, position: update.position }
            : progression;
        })
        .sort((a, b) => a.position - b.position),
    }));

    if (DEMO_MODE) return;

    try {
      const responses = await Promise.all(
        updates.map((update) =>
          fetch(`/api/progressions/${update.id}`, {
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

      if (responses.some((response) => !response.ok)) {
        throw new Error("Impossible de sauvegarder le nouvel ordre");
      }
    } catch (error) {
      console.error("Erreur déplacement progression :", error);
    }
  }

  // TOGGLE GROOVE
  function toggleGroove() {
    const newValue = song.hasGroove === false;

    setSong((prev) => ({
      ...prev,
      hasGroove: newValue,
    }));

    if (DEMO_MODE) return;

    fetch(`/api/songs/${song.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        hasGroove: newValue,
      }),
    });
  }

  // SET BEATS
  function setBeats(n) {
    const currentGroove = song.groove;

    const groove = {
      beats: Array.from({ length: n }, (_, i) => (i + 1).toString()),

      pattern: Array.from(
        { length: n },
        (_, i) => currentGroove.pattern?.[i] ?? "",
      ),

      strumming: Array.from(
        { length: n },
        (_, i) =>
          currentGroove.strumming?.[i] ?? DEFAULT_GROOVE.strumming[i] ?? "",
      ),
    };

    updateGroove(groove);
  }

  // UPDATE LYRICS
  function updateLyrics(index, value) {
    const updated = structuredClone(song);

    updated.progressions[index].lyrics = value;

    setSong(updated);
  }

  // DELETE SONG
  async function deleteProgression(id) {
    if (DEMO_MODE) return;

    await fetch(`/api/progressions/${id}`, {
      method: "DELETE",
    });

    setSong((prev) => ({
      ...prev,
      progressions: prev.progressions.filter((p) => p.id !== id),
    }));
  }

  function requestDeleteProgression(progressionId) {
    setConfirmState({
      open: true,
      progressionId,
    });
  }

  async function handleConfirmDelete() {
    await deleteProgression(confirmState.progressionId);

    setConfirmState({
      open: false,
      progressionId: null,
    });
  }

  function handleCancelDelete() {
    setConfirmState({
      open: false,
      progressionId: null,
    });
  }

  if (!song) return <div>Loading...</div>;

  //
  //
  //
  //
  //
  //
  // -------------------- CONTENT----------------------
  //
  //
  //
  //
  //
  //

  return (
    <div className="mx-auto max-w-2xl rounded-xl p-10 max-[650px]:p-4">
      {/* 1. ------------ HEADER + SONG DESCRIPTION ---------------- */}
      <DescriptionPage_Header
        song={song}
        toggleFullscreen={toggleFullscreen}
        setSong={setSong}
        setBeats={setBeats}
        updatePattern={updatePattern}
        updateStrum={updateStrum}
        toggleGroove={toggleGroove}
      />

      {/* 2. ------------PROGRESSIONS ------------*/}
      <section
        className={`${ui.section} w-fit space-y-4 mt-6 mx-auto shadow-xl`}
      >
        {song.progressions.map((progression, progIndex) => {
          const theme = getTheme(progression.theme);
          const isOpen = openThemeId === progression.id;

          return (
            <div
              key={progression.id}
              className={`border rounded-2xl p-2 flex w-fit ${theme.borderColor} ${theme.bgColorDescription}`}
            >
              <div className="flex gap-2">
                {/* COL.1: BADGE + PROGRESSION NAME */}
                <div className="relative flex gap-4 max-[650px]:gap-1">
                  {/* Badge: Open btn */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();

                      const isOpen = openThemeId === progression.id;
                      setOpenThemeId(isOpen ? null : progression.id);

                      if (!isOpen) {
                        setAnimatingId(progression.id);
                        setTimeout(() => {
                          setAnimatingId(null);
                        }, 200);
                      }
                    }}
                    className={`

                        ${theme.badgeColor}
                        min-w-6 max-[650px]:min-w-4 cursor-pointer
                        rounded-l-xl rounded-br-xl
                      `}
                  ></button>

                  {/* Popover */}
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className={`
                              absolute z-50 p-2
                              top-1/2 -translate-y-1/2 -left-2
                              rounded-2xl border border-zinc-700
                              bg-zinc-900 shadow-2xl
                              origin-left
                              will-change-transform
                              transition-all duration-500
                              ease-[cubic-bezier(0.4,1.4,0.64,1)]
                              ${
                                isOpen
                                  ? "opacity-100 scale-x-100 scale-y-100\
                                    translate-x-0 pointer-events-auto"
                                  : "opacity-0 scale-x-0 scale-y-95\
                                    -translate-x-2 pointer-events-none select-none"
                              }
                            `}
                  >
                    {/* Colors */}
                    <div className="flex gap-3">
                      {themes.map((t) => (
                        <button
                          key={t.name}
                          onClick={(e) => {
                            e.stopPropagation();
                            updateProgression(progression.id, "theme", t.name);
                            setOpenThemeId(null);
                          }}
                          className={`
                                    relative cursor-pointer
                                    w-6 h-6 max-[650px]:h-4 max-[650px]:w-4 rounded-l-xl rounded-br-xl
                                    border-2
                                    transition duration-150
                                    hover:scale-110
                                    ${t.borderColor}
                                    ${t.bgColor}

                                  `}
                        >
                          {/* Active indicator */}
                          {progression.theme === t.name && (
                            <div className="absolute inset-0 flex items-center justify-center text-white text-xs">
                              ✓
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* PROGRESSION NAME */}
                  <input
                    value={progression.label}
                    onChange={(e) =>
                      updateProgression(progression.id, "label", e.target.value)
                    }
                    className={`${ui.input} !w-24 max-[650px]:!w-18 `}
                  />

                  {/* HEADER VISIBILITY */}
                  <button
                    type="button"
                    title={
                      progression.show_in_header === 0 ||
                      progression.show_in_header === false
                        ? "Afficher dans le header"
                        : "Masquer dans le header"
                    }
                    onClick={() => toggleHeaderVisibility(progression)}
                    className="text-purple-400 hover:text-purple-200 cursor-pointer"
                  >
                    {progression.show_in_header === 0 ||
                    progression.show_in_header === false ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                {/* CHORDS */}
                <div className={`${ui.input} inline-flex !w-fit !px-0`}>
                  {progression.chords.map((chord) => (
                    <input
                      key={chord.id}
                      value={chord.value}
                      onChange={(e) =>
                        updateChord(progression.id, chord.id, e.target.value)
                      }
                      className={`${ui.item} w-14 max-[650px]:!w-10`}
                    />
                  ))}
                </div>

                {/* COL.2: MOVE + DELETE BUTTON */}
                <div className="flex items-center gap-1 text-purple-500">
                  {/* MOVE UP */}
                  <button
                    title="Monter la progression"
                    onClick={() => moveProgression(progression.id, -1)}
                    disabled={progIndex === 0}
                    className="hover:text-purple-300 disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronUp size={18} />
                  </button>

                  {/* MOVE DOWN */}
                  <button
                    title="Descendre la progression"
                    onClick={() => moveProgression(progression.id, 1)}
                    disabled={progIndex === song.progressions.length - 1}
                    className="hover:text-purple-300 disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronDown size={18} />
                  </button>

                  {/* DELETE */}
                  <button
                    title="Supprimer la progression définitivement"
                    onClick={() => requestDeleteProgression(progression.id)}
                    className="hover:text-red-500 leading-none cursor-pointer"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Add progression */}
      <div className="flex justify-center">
        <button
          onClick={addProgression}
          className={`${ui.button} py-2 px-6 m-8`}
        >
          + Ajouter une progression
        </button>
      </div>

      {/* NOTES */}
      <section className={`${ui.section} mt-6 space-y-3`}>
        <h2 className="text-lg font-semibold text-white text-center">
          Notes de la partition
        </h2>

        <textarea
          value={song.notes ?? ""}
          onChange={(e) => updateNotes(e.target.value)}
          placeholder="Pour des accords atypiques par exemple."
          rows={5}
          className={`
            ${ui.input}
            w-full
            min-h-32
            resize-y
            p-3
            text-sm text-center
          `}
        />
      </section>

      {/* CONFIRMATION MODAL */}
      <ConfirmModal
        open={confirmState.open}
        title="Attention"
        message="Supprimer cette progression définitivement?"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  );
}
