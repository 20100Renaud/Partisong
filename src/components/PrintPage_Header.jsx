import { themes } from "../styles/styles";

// THEMES
const themeMap = Object.fromEntries(themes.map((t) => [t.name, t]));

function getTheme(name) {
  return themeMap[name] || themes[0];
}

const safeParse = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  try {
    return JSON.parse(value);
  } catch {
    return [];
  }
};

export default function Header({ song }) {
  const beats = safeParse(song.groove?.beats);
  const pattern = safeParse(song.groove?.pattern);
  const strumming = safeParse(song.groove?.strumming);
  const getGridCols = (length) =>
    ({
      3: "grid-cols-3",
      4: "grid-cols-4",
      6: "grid-cols-6",
      8: "grid-cols-8",
    })[length] ?? "grid-cols-4";

  const grooveLength = beats.length;
  const grooveGridCols = getGridCols(grooveLength);

  const patternValues = Array.from(
    { length: grooveLength },
    (_, i) => pattern[i] ?? "",
  );

  const strummingValues = Array.from(
    { length: grooveLength },
    (_, i) => strumming[i] ?? "",
  );

  const capoLineWidth =
    {
      3: "w-2",
      4: "w-4",
      6: "w-10",
      8: "w-14",
    }[beats.length] ?? "w-4";

  return (
    <section className="flex gap-6 items-stretch">
      {/* LEFT : Names + Notes */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Title */}
        <div className="text-shadow-lg">
          <h1 className="text-4xl font-bold">{song.title}</h1>
          <p className="text-zinc-700 text-right mr-4">{song.artist}</p>
        </div>

        {/* Notes */}
        {song.notes?.trim() && (
          <div className="relative mt-2 flex-1 border border-zinc-300 rounded-lg p-3 shadow-sm flex items-center justify-center">
            <h2 className="absolute left-2 -top-2 border rounded-full bg-white text-xs font-bold text-zinc-500 px-2">
              NOTES
            </h2>

            <p className="text-sm text-zinc-700 whitespace-pre-wrap text-center">
              {song.notes}
            </p>
          </div>
        )}
      </div>

      {/* RIGHT : Helper */}
      <div className="flex-none">
        <div className="flex border gap-4 justify-around rounded-lg shadow-lg shadow-zinc-500 w-fit p-3">
          <div className="flex flex-col items-center">
            {/* Capo */}
            {Number(song.capo) > 0 ? (
              <div className="font-bold flex items-center justify-center">
                <span className={`border-t-2 border-black ${capoLineWidth}`} />

                <span className="border rounded-xl px-1 whitespace-nowrap">
                  Capo {song.capo}
                </span>

                <span className={`border-t-2 border-black ${capoLineWidth}`} />
              </div>
            ) : (
              <p className="italic text-gray-300 text-sm">Pas de capo</p>
            )}

            {/* Groove schema */}
            {song.hasGroove !== false && (
              <div className="flex-1 flex items-center">
                <div className="font-bold w-fit">
                  {/* BEATS */}
                  <div className="px-3">
                    <div className={`grid ${grooveGridCols} gap-2 text-center`}>
                      {beats.map((n, i) => (
                        <div key={i}>{n}</div>
                      ))}
                    </div>
                  </div>

                  {/* PATTERN */}
                  <div className="bg-black text-white rounded-lg px-3 w-full">
                    <div
                      className={`grid ${grooveGridCols} gap-2 -mb-1 text-center`}
                    >
                      {patternValues.map((v, i) => (
                        <div key={i}>{v}</div>
                      ))}
                    </div>
                  </div>

                  {/* STRUMMING */}
                  <div className="px-3">
                    <div
                      className={`grid ${grooveGridCols} gap-2 text-xl text-center`}
                    >
                      {strummingValues.map((v, i) => (
                        <div key={i}>{v}</div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Progression */}
          <div className="text-left justify-items-start">
            <section>
              {song.progressions
                .filter(
                  (row) => !["Intro", "Tablature", "Final"].includes(row.label),
                )
                .map((row) => {
                  const theme = getTheme(row.theme);
                  return (
                    <div
                      key={row.id}
                      className="grid grid-cols-[100px_1fr] items-center"
                    >
                      <div
                        className={`font-bold text-right mr-2 ${theme.textColor}`}
                      >
                        {row.label}
                      </div>

                      <div className="grid grid-cols-4 text-center gap-3 border-b border-gray-300">
                        {row.chords.map((chord) => (
                          <div key={chord.id}>{chord.value}</div>
                        ))}
                      </div>
                    </div>
                  );
                })}
            </section>
          </div>
        </div>
      </div>
    </section>
  );
}
