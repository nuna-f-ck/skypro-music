"use client";

import { useState } from "react";
import cn from "classnames";
import styles from "./Filter.module.css";
import { TrackType } from "../../data/tracks";
import {
  SORT_OPTIONS,
  SortOrder,
  filterByAuthors,
  filterByGenres,
  getUniqueValues,
} from "../../utils/filterTracks";

type FilterName = "author" | "year" | "genre";

type FilterConfig = {
  nameFilter: FilterName;
  label: string;
};

type FilterOption = {
  label: string;
  isSelected: boolean;
  onSelect: () => void;
};

type FilterProps = {
  // неотфильтрованные треки — из них строятся списки значений и счётчики
  tracks: TrackType[];
  selectedAuthors: string[];
  selectedGenres: string[];
  sortOrder: SortOrder;
  onToggleAuthor: (author: string) => void;
  onToggleGenre: (genre: string) => void;
  onChangeSort: (order: SortOrder) => void;
};

const FILTERS: FilterConfig[] = [
  { nameFilter: "author", label: "исполнителю" },
  { nameFilter: "year", label: "году выпуска" },
  { nameFilter: "genre", label: "жанру" },
];

export default function Filter({
  tracks,
  selectedAuthors,
  selectedGenres,
  sortOrder,
  onToggleAuthor,
  onToggleGenre,
  onChangeSort,
}: FilterProps) {
  const [activeFilter, setActiveFilter] = useState<FilterName | null>(null);

  const optionsByFilter: Record<FilterName, FilterOption[]> = {
    author: getUniqueValues(tracks.map((track) => track.author)).map(
      (author) => ({
        label: author,
        isSelected: selectedAuthors.includes(author),
        onSelect: () => onToggleAuthor(author),
      }),
    ),
    genre: getUniqueValues(tracks.flatMap((track) => track.genre)).map(
      (genre) => ({
        label: genre,
        isSelected: selectedGenres.includes(genre),
        onSelect: () => onToggleGenre(genre),
      }),
    ),
    // повторный клик по активной сортировке возвращает «По умолчанию»
    year: SORT_OPTIONS.map(({ value, label }) => ({
      label,
      isSelected: sortOrder === value,
      onSelect: () => onChangeSort(sortOrder === value ? "default" : value),
    })),
  };

  // число на бейдже кнопки — сколько треков подходит под выбранные значения
  const badgeCounts: Record<FilterName, number> = {
    author:
      selectedAuthors.length > 0
        ? filterByAuthors(tracks, selectedAuthors).length
        : 0,
    genre:
      selectedGenres.length > 0
        ? filterByGenres(tracks, selectedGenres).length
        : 0,
    year: sortOrder === "default" ? 0 : tracks.length,
  };

  const handleFilterClick = (nameFilter: FilterName): void => {
    // повторный клик по активной кнопке закрывает окно,
    // клик по другой — закрывает предыдущее и открывает новое
    setActiveFilter((prev) => (prev === nameFilter ? null : nameFilter));
  };

  return (
    <div className={styles["centerblock__filter"]}>
      <div className={styles["filter__title"]}>Искать по:</div>
      {FILTERS.map(({ nameFilter, label }) => (
        <div key={nameFilter} className={styles["filter__item"]}>
          <button
            type="button"
            aria-expanded={activeFilter === nameFilter}
            className={cn(styles["filter__button"], styles["btnText"], {
              [styles["active"]]: activeFilter === nameFilter,
            })}
            onClick={() => handleFilterClick(nameFilter)}
          >
            {label}
          </button>
          {badgeCounts[nameFilter] > 0 && (
            <span className={styles["filter__badge"]}>
              {badgeCounts[nameFilter]}
            </span>
          )}
          {activeFilter === nameFilter && (
            <div className={styles["filter__dropdown"]}>
              <ul
                className={styles["filter__list"]}
                role="listbox"
                aria-multiselectable={nameFilter !== "year"}
              >
                {optionsByFilter[nameFilter].map((option) => (
                  <li
                    key={option.label}
                    role="option"
                    aria-selected={option.isSelected}
                    className={cn(styles["filter__option"], {
                      [styles["filter__option_active"]]: option.isSelected,
                    })}
                    onClick={option.onSelect}
                  >
                    {option.label}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
