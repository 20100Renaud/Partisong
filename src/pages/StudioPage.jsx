import { lazy, Suspense, useEffect, useState, useMemo, useRef } from "react";

import { useParams, Link } from "react-router-dom";

import { House, MoveHorizontal, Maximize, ExternalLink } from "lucide-react";

import { PAGE_WIDTH, PAGE_HEIGHT } from "../constants/page";
import DemoBadge from "../components/DemoBadge";
import { ui } from "../styles/styles";
import { getSong, DEMO_MODE } from "../api";

const DescriptionPage = lazy(() => import("./DescriptionPage"));
const LyricsPage = lazy(() => import("./LyricsPage"));
const preloadLyricsPage = () => import("./LyricsPage");
const PrintPage = lazy(() => import("./PrintPage"));

export default function StudioPage({ toggleFullscreen }) {
  const { id } = useParams();

  const [loadedId, setLoadedId] = useState(null);
  const [song, setSong] = useState(null);
  const [view, setView] = useState("description");
  const [zoom, setZoom] = useState(1);
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 1480);

  const effectiveView = isDesktop && view === "preview" ? "description" : view;
  const [columnCount, setColumnCount] = useState(2);

  const previewRef = useRef(null);
  const printRef = useRef(null);

  const isDragging = useRef(false);
  const startX = useRef(0);
  const startY = useRef(0);
  const scrollLeft = useRef(0);
  const scrollTop = useRef(0);

  const [bulkLyrics, setBulkLyrics] = useState("");
  const [bulkProgressionId, setBulkProgressionId] = useState("");
  const [bulkSelection, setBulkSelection] = useState({
    start: 0,
    end: 0,
  });

  const FIT_MARGIN = 32;
  const DEMO_SPACE = 40;

  useEffect(() => {
    import("./LyricsPage");
  }, []);
  
  // DATA
  useEffect(() => {
    let cancelled = false;
    const start = performance.now();

    getSong(id)

      .then((data) => {
        console.log(
          "Song data loaded:",
          (performance.now() - start).toFixed(2),
          "ms",
        );
        if (cancelled) return;

        setSong(data);
        setLoadedId(id);
        setColumnCount(data.columnCount ?? 2);
      })
      .catch((error) => {
        if (!cancelled) {
          console.error(error);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  // COL NB
  const handleColumnCountChange = async (count) => {
    setColumnCount(count);

    if (DEMO_MODE) return;

    try {
      const response = await fetch(`/api/songs/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          columnCount: count,
        }),
      });

      if (!response.ok) {
        throw new Error("Erreur sauvegarde columnCount");
      }
    } catch (error) {
      console.error(error);
    }
  };

  // RESPONSIVE
  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 1480);
    };

    handleResize();

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // EXPORT PDF
  const exportPDF = async () => {
    if (!printRef.current) return;

    try {
      const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
        import("html2canvas-pro"),
        import("jspdf"),
      ]);

      const canvas = await html2canvas(printRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
      });

      const imgData = canvas.toDataURL("image/png");

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "px",
        format: [PAGE_WIDTH, PAGE_HEIGHT],
      });

      pdf.addImage(imgData, "PNG", 0, 0, PAGE_WIDTH, PAGE_HEIGHT);

      pdf.save(`${song.artist} - ${song.title}.pdf`);
    } catch (error) {
      console.error("Erreur export PDF :", error);
      alert("Impossible de générer le PDF.");
    }
  };

  // EXPORT WEBP
  const exportWebP = async () => {
    if (!printRef.current) return;

    let url;

    try {
      const { default: html2canvas } = await import("html2canvas-pro");

      const canvas = await html2canvas(printRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
      });

      const blob = await new Promise((resolve) => {
        canvas.toBlob(resolve, "image/webp", 0.9);
      });

      if (!blob) {
        throw new Error("Impossible de générer l'image WebP.");
      }

      url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `${song.artist} - ${song.title}.webp`;

      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Erreur export WebP :", error);
      alert("Impossible de générer l'image WebP.");
    } finally {
      if (url) {
        // Allow the browser time to start the download.
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    }
  };

  // ZOOM
  const fitWidth = () => {
    if (!previewRef.current) return;

    const container = previewRef.current;

    const availableWidth = container.clientWidth - FIT_MARGIN;

    setZoom(availableWidth / PAGE_WIDTH);
  };

  const fitHeight = () => {
    if (!previewRef.current) return;

    const container = previewRef.current;

    const styles = window.getComputedStyle(container);

    const paddingTop = parseFloat(styles.paddingTop) || 0;
    const paddingBottom = parseFloat(styles.paddingBottom) || 0;
    const demoSpace = DEMO_MODE ? DEMO_SPACE : 0;

    const availableHeight =
      container.clientHeight -
      paddingTop -
      paddingBottom -
      demoSpace -
      FIT_MARGIN;

    const newZoom = availableHeight / PAGE_HEIGHT;

    setZoom(newZoom);

    requestAnimationFrame(() => {
      const el = previewRef.current;

      if (!el) return;

      el.scrollTop = 0;
      el.scrollLeft = 0;
    });
  };

  // LOAD ON FITHEIGHT
  useEffect(() => {
    if (!isDesktop && view !== "preview") return;

    let frame1;
    let frame2;

    frame1 = requestAnimationFrame(() => {
      frame2 = requestAnimationFrame(() => {
        fitHeight();
      });
    });

    return () => {
      cancelAnimationFrame(frame1);
      cancelAnimationFrame(frame2);
    };
  }, [isDesktop, view]);

  // DRAG PREVIEW
  const handleMouseDown = (e) => {
    if (!previewRef.current) return;

    isDragging.current = true;

    startX.current = e.pageX;
    startY.current = e.pageY;

    scrollLeft.current = previewRef.current.scrollLeft;
    scrollTop.current = previewRef.current.scrollTop;

    previewRef.current.style.cursor = "grabbing";
  };

  const handleMouseMove = (e) => {
    if (!isDragging.current || !previewRef.current) return;

    e.preventDefault();

    const dx = e.pageX - startX.current;
    const dy = e.pageY - startY.current;

    previewRef.current.scrollLeft = scrollLeft.current - dx;

    previewRef.current.scrollTop = scrollTop.current - dy;
  };

  const handleMouseUp = () => {
    isDragging.current = false;

    if (previewRef.current) {
      previewRef.current.style.cursor = "grab";
    }
  };

  // ORDERED BLOCKS
  const orderedBlocks = useMemo(() => {
    return song?.progressions
      ?.flatMap((p) => p.lyricsBlocks || [])
      .filter((b) => b.progression_id)
      .sort((a, b) => a.position - b.position);
  }, [song]);

  // LOADING
  if (!song || loadedId !== id) {
    return <div>Loading...</div>;
  }

  return (
    <div className="h-screen flex flex-col bg-black overflow-hidden relative max-[650px]:text-xs">
      {/*  HOME: Desktop only */}
      <div className="absolute left-8 top-1 z-60">
        {isDesktop && (
          <Link to="/dashboard" className={`${ui.button} w-12 h-12 hover:w-20`}>
            <House size={18} className="group-hover:hidden" />
            <span className="hidden group-hover:block text-sm font-medium ">
              Accueil
            </span>
          </Link>
        )}
      </div>
      {/* =========== NAVIGATION BAR ================== */}

      <nav className="h-14 border-b border-zinc-800 shrink-0 flex items-center justify-center z-50">
        <div className="flex items-center gap-3">
          {/* HOME: Mobile / Tablet only */}
          {!isDesktop && (
            <Link
              to="/dashboard"
              className={`${ui.button} w-12 h-12 max-[650px]:w-10 max-[650px]:h-10`}
            >
              <House size={18} />
            </Link>
          )}

          {/* DESCRIPSONG */}
          <button
            onClick={() => setView("description")}
            className={`${ui.buttonSm}
              px-4 py-2 rounded-xl cursor-pointer
              ${
                effectiveView === "description"
                  ? ""
                  : "bg-gradient-to-b from-zinc-500 to-zinc-800"
              }
            `}
          >
            Descripsong
          </button>

          {/* CHANSONG */}
          <button
            onMouseEnter={preloadLyricsPage}
            onFocus={preloadLyricsPage}
            onClick={() => setView("lyrics")}
            className={`${ui.buttonSm}
              px-4 py-2 rounded-xl cursor-pointer
              ${
                effectiveView === "lyrics"
                  ? ""
                  : "bg-gradient-to-b from-zinc-500 to-zinc-800"
              }
            `}
          >
            Chansong
          </button>

          {/* PREVIEW: Mobile and Tablet */}
          {!isDesktop && (
            <button
              onClick={() => setView("preview")}
              className={`${ui.buttonSm}
                px-4 py-2 rounded-xl cursor-pointer
                ${
                  effectiveView === "preview"
                    ? ""
                    : "bg-gradient-to-b from-zinc-500 to-zinc-800"
                }
              `}
            >
              Aperçu
            </button>
          )}
        </div>
      </nav>

      {/* DEMO BADGE */}
      {DEMO_MODE && <DemoBadge />}

      <div className="flex-1 min-h-0">
        <Suspense
          fallback={<div className="text-white p-4">Chargement...</div>}
        >
          {/* ===========DESKTOP ================ */}

          {isDesktop ? (
            <div className="h-full flex">
              {/* EDITOR */}
              <div className="w-1/2 border-r border-zinc-800 flex flex-col min-h-0">
                <div className="flex-1 overflow-y-auto no-scrollbar">
                  {effectiveView === "description" && (
                    <DescriptionPage
                      embedded
                      song={song}
                      setSong={setSong}
                      toggleFullscreen={toggleFullscreen}
                    />
                  )}

                  {effectiveView === "lyrics" && (
                    <LyricsPage
                      embedded
                      song={song}
                      setSong={setSong}
                      toggleFullscreen={toggleFullscreen}
                      bulkLyrics={bulkLyrics}
                      setBulkLyrics={setBulkLyrics}
                      bulkProgressionId={bulkProgressionId}
                      setBulkProgressionId={setBulkProgressionId}
                      bulkSelection={bulkSelection}
                      setBulkSelection={setBulkSelection}
                      columnCount={columnCount}
                      setColumnCount={handleColumnCountChange}
                    />
                  )}
                </div>
              </div>

              {/* PREVIEW */}
              <div className="w-1/2 h-full flex flex-col min-h-0">
                {/* PREVIEW CONTROLS */}
                <div className="h-14 shrink-0 flex items-center justify-center relative">
                  <div className="flex items-center gap-3">
                    {/* FIT WIDTH */}
                    <button
                      onClick={fitWidth}
                      className={`${ui.buttonSm} px-4 py-2`}
                    >
                      <MoveHorizontal size={18} />
                    </button>

                    {/* ZOOM */}
                    <div className="flex flex-col items-center text-white">
                      <span className="text-sm w-12">
                        {Math.round(zoom * 100)}%
                      </span>

                      <input
                        type="range"
                        min={0.5}
                        max={2}
                        step={0.05}
                        value={zoom}
                        onChange={(e) => setZoom(Number(e.target.value))}
                        className="w-48 accent-purple-500 cursor-pointer"
                      />
                    </div>

                    {/* FIT HEIGHT */}
                    <button
                      onClick={fitHeight}
                      className={`${ui.buttonSm} px-4 py-2`}
                    >
                      <Maximize size={18} absoluteStrokeWidth />
                    </button>
                  </div>

                  {/* BTNS EXPORT */}
                  <div className="absolute right-2 flex items-center gap-2">
                    {/* WEBP */}
                    <button
                      onClick={exportWebP}
                      className={`${ui.buttonSm} px-2 py-2 gap-1.5 text-sm`}
                    >
                      <ExternalLink size={18} />
                      WebP
                    </button>

                    {/* PDF */}
                    <button
                      onClick={exportPDF}
                      className={`${ui.buttonSm} px-2 py-2 gap-1.5 text-sm`}
                    >
                      <ExternalLink size={18} />
                      PDF
                    </button>
                  </div>
                </div>

                {/* PREVIEW */}
                <div
                  ref={previewRef}
                  className="flex-1 min-h-0 overflow-auto cursor-grab select-none no-scrollbar"
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                >
                  <div className="min-w-max flex justify-center">
                    <PrintPage
                      ref={printRef}
                      embedded
                      song={song}
                      orderedBlocks={orderedBlocks}
                      zoom={zoom}
                      columnCount={columnCount}
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* ===============MOBILE / TABLET================= */

            <div className="h-full">
              {/* DESCRIPTION */}
              {effectiveView === "description" && (
                <div className="h-full flex flex-col">
                  {DEMO_MODE && (
                    <div
                      style={{
                        height: `${DEMO_SPACE / 2}px`,
                        flexShrink: 0,
                      }}
                    />
                  )}

                  <div className="h-full overflow-y-auto no-scrollbar">
                    <DescriptionPage
                      embedded
                      song={song}
                      setSong={setSong}
                      toggleFullscreen={toggleFullscreen}
                    />
                  </div>
                </div>
              )}

              {/* LYRICS */}
              {effectiveView === "lyrics" && (
                <div className="h-full flex flex-col">
                  {DEMO_MODE && (
                    <div
                      style={{
                        height: `${DEMO_SPACE / 2}px`,
                        flexShrink: 0,
                      }}
                    />
                  )}
                  <div className="flex-1 overflow-y-auto no-scrollbar">
                    <LyricsPage
                      embedded
                      song={song}
                      setSong={setSong}
                      toggleFullscreen={toggleFullscreen}
                      bulkLyrics={bulkLyrics}
                      setBulkLyrics={setBulkLyrics}
                      bulkProgressionId={bulkProgressionId}
                      setBulkProgressionId={setBulkProgressionId}
                      bulkSelection={bulkSelection}
                      setBulkSelection={setBulkSelection}
                      columnCount={columnCount}
                      setColumnCount={handleColumnCountChange}
                    />
                  </div>
                </div>
              )}

              {/* PREVIEW */}
              {effectiveView === "preview" && (
                <div className="h-full flex flex-col">
                  {DEMO_MODE && (
                    <div
                      style={{
                        height: `${DEMO_SPACE}px`,
                        flexShrink: 0,
                      }}
                    />
                  )}
                  {/* PREVIEW */}
                  <div
                    ref={previewRef}
                    className="flex-1 overflow-auto cursor-grab select-none no-scrollbar"
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                  >
                    <div className="min-w-max flex justify-center">
                      <PrintPage
                        ref={printRef}
                        embedded
                        song={song}
                        orderedBlocks={orderedBlocks}
                        zoom={zoom}
                        columnCount={columnCount}
                      />
                    </div>
                  </div>

                  {/* PREVIEW CONTROLS */}
                  <div className="h-14 border-b border-zinc-800 shrink-0 flex items-center justify-center">
                    <div className="flex items-center gap-3">
                      {/* FIT WIDTH */}
                      <button
                        onClick={fitWidth}
                        className={`${ui.buttonSm} px-4 py-2`}
                      >
                        <MoveHorizontal size={18} />
                      </button>

                      {/* ZOOM */}
                      <div className="flex flex-col items-center text-white">
                        <span className="text-sm w-12">
                          {Math.round(zoom * 100)}%
                        </span>

                        <input
                          type="range"
                          min={0.5}
                          max={2}
                          step={0.05}
                          value={zoom}
                          onChange={(e) => setZoom(Number(e.target.value))}
                          className="w-48 max-[650px]:w-34 accent-purple-500 cursor-pointer"
                        />
                      </div>

                      {/* FIT HEIGHT */}
                      <button
                        onClick={fitHeight}
                        className={`${ui.buttonSm} px-4 py-2`}
                      >
                        <Maximize size={18} absoluteStrokeWidth />
                      </button>

                      {/* BTNS EXPORT */}
                      <>
                        {/* WEBP */}
                        <button
                          onClick={exportWebP}
                          className={`${ui.buttonSm} px-2 py-2 gap-1.5 text-sm`}
                        >
                          WebP
                        </button>

                        {/* PDF */}
                        <button
                          onClick={exportPDF}
                          className={`${ui.buttonSm} px-2 py-2 gap-1.5 text-sm`}
                        >
                          <ExternalLink size={18} />
                          PDF
                        </button>
                      </>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </Suspense>
      </div>
    </div>
  );
}
