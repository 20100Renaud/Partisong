import { DEFAULT_GROOVE } from "../../shared/groove.js";

export const demoSongs = [
  {
    id: 1,
    title: "Partons vite",
    artist: "Kaolin",
    capo: 3,

    groove: structuredClone(DEFAULT_GROOVE),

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
        lyricsBlocks: [
          {
            id: "1-0",
            progression_id: 1,
            content: "",
            position: 0,
            show_chords: 1,
            mb: 4,
            display_label: "full",
          },
        ],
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
        lyricsBlocks: [
          {
            id: "2-1",
            progression_id: 2,
            content:
              "Allez <b>dan</b>se, danse, vient dans mes bras,\nAllez <b>tour</b>ne, tourne, reste avec moi,\nAllez <b>par</b>tons vite si tu veux bien, dès <b>le</b> jour,",
            position: 1,
            show_chords: 0,
            mb: 0,
            display_label: "short",
          },
          {
            id: "2-3",
            progression_id: 2,
            content:
              "<b>Rit</b> plus fort et parle-moi\nde <b>nos</b> projets, nos rêves tout ça\nDonne-<b>moi</b> la main, embrasse-moi, mon <b>a</b>mour",
            position: 3,
            show_chords: 0,
            mb: 0,
            display_label: "short",
          },
          {
            id: "2-7",
            progression_id: 2,
            content: "Lalala",
            position: 7,
            show_chords: 0,
            mb: 0,
            display_label: "short",
          },
          {
            id: "2-9",
            progression_id: 2,
            content:
              "Je <b>veux</b> entendre, ton cœur qui bat,/ntu <b>sais</b>, je crois qu'il chante pour moi/nMais <b>en</b> douceur comme ça tout bas, comme <b>un</b> sourd",
            position: 9,
            show_chords: 0,
            mb: 0,
            display_label: "short",
          },
          {
            id: "2-11",
            progression_id: 2,
            content:
              "Allez <b>dan</b>se, danse, regarde-moi\nAllez <b>tour</b>ne, tourne, ne t'arrête pas\nAllez <b>par</b>tons vite, si tu veux bien, dès <b>le</b> jour",
            position: 11,
            show_chords: 0,
            mb: 0,
            display_label: "short",
          },
          {
            id: "2-15",
            progression_id: 2,
            content: "Lalala",
            position: 15,
            show_chords: 0,
            mb: 0,
            display_label: "short",
          },
          {
            id: "2-17",
            progression_id: 2,
            content:
              "Allez danse mon amour! Allez danse!\nFaisons de nos enfants des droits!",
            position: 17,
            show_chords: 0,
            mb: 0,
            display_label: "short",
          },
          {
            id: "2-19",
            progression_id: 2,
            content:
              "Allez <b>dan</b>se, danse, retourne-toi\nAllez <b>tour</b>ne, tourne, ne t'arrête pas\nAllez <b>par</b>tons vite, si tu veux bien, dès <b>le</b> jour",
            position: 19,
            show_chords: 0,
            mb: 0,
            display_label: "short",
          },
          {
            id: "2-21",
            progression_id: 2,
            content:
              "Evidem<b>ment</b>, tu l'aimes en<b>core</b>,\nÇa <b>crè</b>ve les yeux mon dieu,\nÇa <b>crè</b>ve les yeux mon dieu, mon <b>dieu</b>...",
            position: 21,
            show_chords: 0,
            mb: 4,
            display_label: "short",
          },
        ],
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
        lyricsBlocks: [
          {
            id: "3-2",
            progression_id: 3,
            content:
              "Le <b>so</b>leil brille très haut tu sais,\nMais <b>j'ai</b>me ça, je t'attendais\nAlors <b>par</b>tons vite si tu veux bien, Sans <b>re</b>tour...",
            position: 2,
            show_chords: 0,
            mb: 0,
            display_label: "short",
          },
          {
            id: "3-4",
            progression_id: 3,
            content:
              "Le <b>temps</b> comme ami, moi je veux bien\nMais <b>les</b> amis ça va, ça vient,\nAlors <b>par</b>tons vite brûler le jour et <b>la</b> nuit",
            position: 4,
            show_chords: 0,
            mb: 0,
            display_label: "short",
          },
          {
            id: "3-8",
            progression_id: 3,
            content: "Lalala",
            position: 8,
            show_chords: 0,
            mb: 4,
            display_label: "short",
          },
          {
            id: "3-10",
            progression_id: 3,
            content:
              "Mon <b>cœur</b> lui s'emballe, il vole haut,/npeut <b>être</b> un peut trop haut pour moi/nMais <b>je</b> m'en fous, je suis vivant pour <b>de</b> bon",
            position: 10,
            show_chords: 0,
            mb: 4,
            display_label: "short",
          },
          {
            id: "3-12",
            progression_id: 3,
            content:
              "Le <b>soleil</b> brille, profitons-en\nJe <b>t'at</b>tendrai, je t'aime tant\nAlors <b>vas</b>-t'en vite si tu veux bien, sans <b>re</b>tour",
            position: 12,
            show_chords: 0,
            mb: 4,
            display_label: "short",
          },
          {
            id: "3-16",
            progression_id: 3,
            content: "Siffle",
            position: 16,
            show_chords: 0,
            mb: 4,
            display_label: "short",
          },
          {
            id: "3-18",
            progression_id: 3,
            content: "Fais tourner le monde mon amour,\nfait tourner le monde!",
            position: 18,
            show_chords: 0,
            mb: 4,
            display_label: "short",
          },
          {
            id: "3-20",
            progression_id: 3,
            content:
              "J'ai <b>man</b>qué d'air je m'en souviens,\nToutes <b>ses</b> années sans toi sans rien\nMême <b>mes</b> chansons se baladaient le <b>cœur</b> lourd",
            position: 20,
            show_chords: 0,
            mb: 4,
            display_label: "short",
          },
        ],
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
        lyricsBlocks: [
          {
            id: "4-5",
            progression_id: 4,
            content:
              "Evidem<b>ment</b>, tu l'aimes en<b>core</b>,\nJe le <b>vois</b> bien tu sais,\net puis al<b>ors</b>?",
            position: 5,
            show_chords: 0,
            mb: 0,
            display_label: "short",
          },
          {
            id: "4-13",
            progression_id: 4,
            content:
              "Evidem<b>ment</b>, tu l'aimes en<b>core</b>,\nÇa <b>crè</b>ve les yeux mon dieu,\nTu l'aimes en<b>core</b>",
            position: 13,
            show_chords: 0,
            mb: 0,
            display_label: "short",
          },
        ],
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
        lyricsBlocks: [
          {
            id: "5-6",
            progression_id: 5,
            content:
              "Mais <b>pour</b> l'instant ferme tes yeux,\npas<b>se</b> ta main dans tes che<b>veux</b>...",
            position: 6,
            show_chords: 0,
            mb: 4,
            display_label: "short",
          },
          {
            id: "5-14",
            progression_id: 5,
            content:
              "Mais <b>pour</b> l'instant ferme tes yeux,\npas<b>se</b> ta main dans mes cheveux",
            position: 14,
            show_chords: 0,
            mb: 4,
            display_label: "short",
          },
        ],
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
        lyricsBlocks: [
          {
            id: "6-22",
            progression_id: 6,
            content: "Lalala ⟶ C",
            position: 22,
            show_chords: 1,
            mb: 0,
            display_label: "full",
          },
        ],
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
        lyricsBlocks: [],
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
        lyricsBlocks: [],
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
        lyricsBlocks: [],
      },
    ],
  },
];
