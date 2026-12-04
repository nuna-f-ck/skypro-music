import { makeTrack, tracks } from "../test-utils/tracks";
import {
  SORT_OPTIONS,
  applyFilters,
  filterByAuthors,
  filterByGenres,
  filterBySearch,
  getUniqueValues,
  sortByDate,
  toggleValue,
} from "./filterTracks";

const titles = (list: { title: string }[]): string[] =>
  list.map((track) => track.title);

describe("SORT_OPTIONS", () => {
  it("содержит три варианта сортировки", () => {
    expect(SORT_OPTIONS.map((option) => option.value)).toEqual([
      "default",
      "new",
      "old",
    ]);
  });
});

describe("getUniqueValues", () => {
  it("убирает дубли и сохраняет порядок", () => {
    expect(getUniqueValues(["a", "b", "a", "c", "b"])).toEqual(["a", "b", "c"]);
  });

  it("возвращает пустой массив для пустого списка", () => {
    expect(getUniqueValues([])).toEqual([]);
  });
});

describe("toggleValue", () => {
  it("добавляет значение, которого нет в списке", () => {
    expect(toggleValue(["a"], "b")).toEqual(["a", "b"]);
  });

  it("убирает значение, которое уже есть в списке", () => {
    expect(toggleValue(["a", "b"], "a")).toEqual(["b"]);
  });

  it("не меняет исходный массив", () => {
    const source = ["a"];
    toggleValue(source, "b");
    expect(source).toEqual(["a"]);
  });
});

describe("filterBySearch", () => {
  it("возвращает все треки для пустого запроса", () => {
    expect(filterBySearch(tracks, "")).toBe(tracks);
  });

  it("игнорирует пробелы вокруг запроса", () => {
    expect(filterBySearch(tracks, "   ")).toBe(tracks);
    expect(titles(filterBySearch(tracks, "  ch  "))).toEqual(["Chase"]);
  });

  it("ищет по первым буквам названия без учёта регистра", () => {
    expect(titles(filterBySearch(tracks, "C"))).toEqual(["Chase", "Cinematic"]);
    expect(titles(filterBySearch(tracks, "cINE"))).toEqual(["Cinematic"]);
  });

  it("не находит совпадения в середине названия", () => {
    expect(filterBySearch(tracks, "garden")).toEqual([]);
  });

  it("возвращает пустой массив, если ничего не найдено", () => {
    expect(filterBySearch(tracks, "zzz")).toEqual([]);
  });
});

describe("filterByAuthors", () => {
  it("возвращает все треки, если исполнители не выбраны", () => {
    expect(filterByAuthors(tracks, [])).toBe(tracks);
  });

  it("оставляет треки выбранного исполнителя", () => {
    expect(titles(filterByAuthors(tracks, ["Alexander"]))).toEqual([
      "Chase",
      "True Summer",
    ]);
  });

  it("поддерживает несколько исполнителей сразу", () => {
    expect(titles(filterByAuthors(tracks, ["Mixkit", "Winnie"]))).toEqual([
      "Cinematic",
      "Secret Garden",
    ]);
  });
});

describe("filterByGenres", () => {
  it("возвращает все треки, если жанры не выбраны", () => {
    expect(filterByGenres(tracks, [])).toBe(tracks);
  });

  it("оставляет треки, у которых есть выбранный жанр", () => {
    expect(titles(filterByGenres(tracks, ["Рок"]))).toEqual([
      "Cinematic",
      "Secret Garden",
      "True Summer",
    ]);
  });

  it("поддерживает несколько жанров сразу", () => {
    expect(filterByGenres(tracks, ["Рок", "Классика"])).toHaveLength(4);
  });

  it("возвращает пустой массив, если жанр не найден", () => {
    expect(filterByGenres(tracks, ["Джаз"])).toEqual([]);
  });
});

describe("sortByDate", () => {
  it("при сортировке по умолчанию возвращает тот же массив", () => {
    expect(sortByDate(tracks, "default")).toBe(tracks);
  });

  it("сортирует сначала новые", () => {
    expect(titles(sortByDate(tracks, "new"))).toEqual([
      "True Summer",
      "Chase",
      "Cinematic",
      "Secret Garden",
    ]);
  });

  it("сортирует сначала старые", () => {
    expect(titles(sortByDate(tracks, "old"))).toEqual([
      "Secret Garden",
      "Cinematic",
      "Chase",
      "True Summer",
    ]);
  });

  it("не меняет исходный массив", () => {
    const before = titles(tracks);
    sortByDate(tracks, "new");
    expect(titles(tracks)).toEqual(before);
  });

  it("считает некорректную дату самой старой", () => {
    const list = [
      makeTrack({ id: 1, title: "Broken", release_date: "not a date" }),
      makeTrack({ id: 2, title: "Valid", release_date: "2000-01-01" }),
    ];
    expect(titles(sortByDate(list, "new"))).toEqual(["Valid", "Broken"]);
    expect(titles(sortByDate(list, "old"))).toEqual(["Broken", "Valid"]);
  });

  it("не падает на пустом списке", () => {
    expect(sortByDate([], "new")).toEqual([]);
  });
});

describe("applyFilters", () => {
  const empty = {
    searchQuery: "",
    authors: [],
    genres: [],
    sortOrder: "default" as const,
  };

  it("без условий возвращает все треки", () => {
    expect(applyFilters(tracks, empty)).toEqual(tracks);
  });

  it("применяет все условия одновременно", () => {
    const result = applyFilters(tracks, {
      searchQuery: "c",
      authors: ["Alexander", "Winnie"],
      genres: ["Рок"],
      sortOrder: "old",
    });
    expect(titles(result)).toEqual(["Cinematic"]);
  });

  it("сортирует результат фильтрации", () => {
    const result = applyFilters(tracks, {
      ...empty,
      authors: ["Alexander"],
      sortOrder: "new",
    });
    expect(titles(result)).toEqual(["True Summer", "Chase"]);
  });

  it("возвращает пустой массив, если условия не совпали", () => {
    const result = applyFilters(tracks, {
      ...empty,
      authors: ["Mixkit"],
      genres: ["Классика"],
    });
    expect(result).toEqual([]);
  });
});
