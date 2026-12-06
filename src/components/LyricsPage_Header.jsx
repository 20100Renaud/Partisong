import { styles, ui } from "../styles/styles";

export default function LyricsPage_Header({
  toggleFullscreen,
}) {
  return (
    <>
      {/* PAGE TITLE */}
      <div className="flex flex-col items-center justify-between mb-4">
        <div
          onClick={toggleFullscreen}
          className="flex flex-row justify-center mx-auto cursor-pointer hover:opacity-80 transition"
        >
          <h2 className={styles.h2}>Chan</h2>
          <h2 className={`${styles.h2} !font-thin`}>Song</h2>
        </div>

        <div>
          <h3 className={`${styles.h3} !font-thin`}>Couplets et paroles</h3>
        </div>
      </div>

    </>
  );
}
