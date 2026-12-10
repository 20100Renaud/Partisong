import { themes } from "../styles/styles";

const themeMap = Object.fromEntries(themes.map((t) => [t.name, t]));

function getTheme(name) {
  return themeMap[name] || themes[0];
}

export default function LyricsBlock({ progression, block }) {
  const theme = getTheme(progression.theme);

  const defaultIsFull =
    progression.label === "Intro" || progression.label === "Final";

  const isFull =
    block.display_label != null
      ? block.display_label === "full"
      : defaultIsFull;

  const [firstWord, ...rest] = (progression.label || "").split(" ");

  const first = firstWord?.charAt(0).toUpperCase() ?? "";
  const suffix = rest.join(" ");

  const badgeLabel = isFull
    ? progression.label
    : suffix
      ? `${first}${suffix}`
      : `\u00A0${first}\u00A0`;

  const isTab = block.content_type === "tab";

  return (
    <div className="relative">
      {/* Badge */}
      {progression.label !== "Tablature" && (
        <div
          className={`
          absolute
          px-1
          rounded-br-lg
          rounded-tl-lg
          ${theme.badgeColor}
          text-white
          text-xs font-bold
          flex items-center justify-center
          z-10
        `}
        >
          {badgeLabel}
        </div>
      )}

      {/* Container */}
      <div
        className={`
          border-l-6
          ${theme.borderColor}
          ${theme.bgColor}
          rounded-2xl
          pl-5
        `}
      >
        {/* Chords */}
        {Number(block.show_chords) === 1 && (
          <div className="flex gap-2 flex-wrap ml-8">
            {(progression.chords || []).map((chord, i) => (
              <span key={chord.id ?? i} className="px-2 rounded bg-white/40">
                {typeof chord === "object" ? chord.value : chord}
              </span>
            ))}
          </div>
        )}

        {/* CONTENT */}
        {isTab ? (
          <pre
            className="
              text-xs
              font-mono
              leading-tight
              whitespace-pre
              overflow-x-auto
              m-0
              py-1
            "
          >
            {block.content}
          </pre>
        ) : (
          <div
            className="lyrics-preview text-sm whitespace-pre-wrap leading-5"
            dangerouslySetInnerHTML={{ __html: block.content }}
          />
        )}
      </div>
    </div>
  );
}
