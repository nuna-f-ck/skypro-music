import { TrackType } from "../data/tracks";

export type SortOrder = "default" | "new" | "old";

export type FilterState = {
  searchQuery: string;
  authors: string[];
  genres: string[];
  sortOrder: SortOrder;
};

export const SORT_OPTIONS: { value: SortOrder; label: string }[] = [
  { value: "default", label: "По умолчанию" },
  { value: "new", label: "Сначала новые" },
  { value: "old", label: "Сначала старые" },
];

// оставляет только уникальные значения
export const getUniqueValues = (values: string[]): string[] =>
  Array.from(new Set(values));

// добавляет значение в список, а если оно уже есть — убирает
export const toggleValue = (values: string[], value: string): string[] =>
  values.includes(value)
    ? values.filter((item) => item !== value)
    : [...values, value];

// поиск по первым буквам названия трека
export const filterBySearch = (
  tracks: TrackType[],
  query: string,
): TrackType[] => {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return tracks;
  return tracks.filter((track) =>
    track.title.toLowerCase().startsWith(normalized),
  );
};

export const filterByAuthors = (
  tracks: TrackType[],
  authors: string[],
): TrackType[] => {
  if (authors.length === 0) return tracks;
  return tracks.filter((track) => authors.includes(track.author));
};

export const filterByGenres = (
  tracks: TrackType[],
  genres: string[],
): TrackType[] => {
  if (genres.length === 0) return tracks;
  return tracks.filter((track) =>
    track.genre.some((genre) => genres.includes(genre)),
  );
};

// некорректная дата считается самой старой
const getTimestamp = (date: string): number => {
  const timestamp = Date.parse(date);
  return Number.isNaN(timestamp) ? 0 : timestamp;
};

// сортировка по дате релиза, исходный массив не меняется
export const sortByDate = (
  tracks: TrackType[],
  order: SortOrder,
): TrackType[] => {
  if (order === "default") return tracks;
  const direction = order === "new" ? -1 : 1;
  return [...tracks].sort(
    (a, b) =>
      direction * (getTimestamp(a.release_date) - getTimestamp(b.release_date)),
  );
};

// все условия применяются одновременно
export const applyFilters = (
  tracks: TrackType[],
  { searchQuery, authors, genres, sortOrder }: FilterState,
): TrackType[] =>
  sortByDate(
    filterByGenres(
      filterByAuthors(filterBySearch(tracks, searchQuery), authors),
      genres,
    ),
    sortOrder,
  );
