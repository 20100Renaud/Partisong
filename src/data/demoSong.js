import lyricsSeed from "../../data/lyricsSeed.json";

function getLyricsBlock(position, progressionId) {
  const block = lyricsSeed.find((block) => block.position === position);

  if (!block) {
    return null;
  }

  return {
    id: `${progressionId}-${position}`,
    progression_id: progressionId,
    content: block.content,
    position: block.position,
    show_chords: block.show_chords,
    mb: block.mb,
    display_label: block.display_label,
  };
}

export const demoSongs = [
  {
    id: 1,
    title: "Partons vite",
    artist: "Kaolin",
    capo: 3,

    groove: {
      beats: ["1", "2", "3", "4", "5", "6", "7", "8"],
      pattern: ["B", "", "x", "", "", "x", "x", "x"],
      strumming: ["↓", "↑", "↓", "↑", "↓", "↑", "↓", "↑"],
    },

    progressions: [
      {
        id: 1,
        label: "Intro",
        position: 0,
        theme: "yellow",
        chords: [
          { id: 1, value: "C", position: 0 },
          { id: 2, value: "Em", position: 1 },
          { id: 3, value: "Am", position: 2 },
          { id: 4, value: "Gx2", position: 3 },
        ],
        lyricsBlocks: [getLyricsBlock(0, 1)].filter(Boolean),
      },

      {
        id: 2,
        label: "Verse 1",
        position: 1,
        theme: "red",
        chords: [
          { id: 5, value: "C", position: 0 },
          { id: 6, value: "Em", position: 1 },
          { id: 7, value: "Am", position: 2 },
          { id: 8, value: "G", position: 3 },
        ],
        lyricsBlocks: [getLyricsBlock(1, 2)].filter(Boolean),
      },

      {
        id: 3,
        label: "Verse 2",
        position: 2,
        theme: "red",
        chords: [
          { id: 9, value: "Dm", position: 0 },
          { id: 10, value: "G", position: 1 },
          { id: 11, value: "Am", position: 2 },
          { id: 12, value: "G", position: 3 },
        ],
        lyricsBlocks: [getLyricsBlock(2, 3)].filter(Boolean),
      },

      {
        id: 4,
        label: "Verse 1",
        position: 3,
        theme: "red",
        chords: [
          { id: 13, value: "Am", position: 0 },
          { id: 14, value: "Em", position: 1 },
          { id: 15, value: "Am", position: 2 },
          { id: 16, value: "Em", position: 3 },
        ],
        lyricsBlocks: [getLyricsBlock(3, 4)].filter(Boolean),
      },

      {
        id: 5,
        label: "Verse 2",
        position: 4,
        theme: "red",
        chords: [
          { id: 17, value: "Dm", position: 0 },
          { id: 18, value: "G", position: 1 },
          { id: 19, value: "G", position: 2 },
          { id: 20, value: "GG", position: 3 },
        ],
        lyricsBlocks: [getLyricsBlock(4, 5)].filter(Boolean),
      },

      {
        id: 6,
        label: "Bridge 1",
        position: 5,
        theme: "blue",
        chords: [
          { id: 21, value: "Dm", position: 0 },
          { id: 22, value: "G", position: 1 },
          { id: 23, value: "G", position: 2 },
          { id: 24, value: "GG", position: 3 },
        ],
        lyricsBlocks: [getLyricsBlock(5, 6)].filter(Boolean),
      },

      {
        id: 7,
        label: "Bridge 2",
        position: 6,
        theme: "purple",
        chords: [
          { id: 25, value: "Dm", position: 0 },
          { id: 26, value: "G", position: 1 },
          { id: 27, value: "G", position: 2 },
          { id: 28, value: "GG", position: 3 },
        ],
        lyricsBlocks: [getLyricsBlock(6, 7)].filter(Boolean),
      },

      {
        id: 8,
        label: "Verse 1",
        position: 7,
        theme: "red",
        chords: [
          { id: 29, value: "Dm", position: 0 },
          { id: 30, value: "G", position: 1 },
          { id: 31, value: "G", position: 2 },
          { id: 32, value: "GG", position: 3 },
        ],
        lyricsBlocks: [getLyricsBlock(7, 8)].filter(Boolean),
      },

      {
        id: 9,
        label: "Verse 2",
        position: 8,
        theme: "red",
        chords: [
          { id: 33, value: "Dm", position: 0 },
          { id: 34, value: "G", position: 1 },
          { id: 35, value: "G", position: 2 },
          { id: 36, value: "GG", position: 3 },
        ],
        lyricsBlocks: [getLyricsBlock(8, 9)].filter(Boolean),
      },
    ],
  },
];
