import { TrackType } from "../data/tracks";

export const makeTrack = (overrides: Partial<TrackType> = {}): TrackType => ({
  id: 1,
  title: "Track",
  author: "Author",
  album: "Album",
  time: "3:00",
  genre: ["Рок"],
  release_date: "2020-01-01",
  track_file: "https://example.com/track.mp3",
  ...overrides,
});

export const tracks: TrackType[] = [
  makeTrack({
    id: 1,
    title: "Chase",
    author: "Alexander",
    genre: ["Классика"],
    release_date: "2005-06-11",
  }),
  makeTrack({
    id: 2,
    title: "Cinematic",
    author: "Winnie",
    genre: ["Классика", "Рок"],
    release_date: "2004-10-01",
  }),
  makeTrack({
    id: 3,
    title: "Secret Garden",
    author: "Mixkit",
    genre: ["Рок"],
    release_date: "1972-06-06",
  }),
  makeTrack({
    id: 4,
    title: "True Summer",
    author: "Alexander",
    genre: ["Рок"],
    release_date: "2012-06-01",
  }),
];
