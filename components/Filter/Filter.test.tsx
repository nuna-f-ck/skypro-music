import { ComponentProps } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Filter from "./Filter";
import { tracks } from "../../test-utils/tracks";

const setup = (props: Partial<ComponentProps<typeof Filter>> = {}) => {
  const handlers = {
    onToggleAuthor: jest.fn(),
    onToggleGenre: jest.fn(),
    onChangeSort: jest.fn(),
  };

  render(
    <Filter
      tracks={tracks}
      selectedAuthors={[]}
      selectedGenres={[]}
      sortOrder="default"
      {...handlers}
      {...props}
    />,
  );

  return { user: userEvent.setup(), ...handlers };
};

describe("Filter", () => {
  it("показывает три кнопки фильтров", () => {
    setup();
    expect(
      screen.getByRole("button", { name: "исполнителю" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "году выпуска" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "жанру" })).toBeInTheDocument();
  });

  it("в начале выпадающих списков нет", () => {
    setup();
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("показывает уникальных исполнителей", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "исполнителю" }));

    const options = screen.getAllByRole("option").map((o) => o.textContent);
    expect(options).toEqual(["Alexander", "Winnie", "Mixkit"]);
  });

  it("показывает уникальные жанры", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "жанру" }));

    const options = screen.getAllByRole("option").map((o) => o.textContent);
    expect(options).toEqual(["Классика", "Рок"]);
  });

  it("показывает варианты сортировки", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "году выпуска" }));

    const options = screen.getAllByRole("option").map((o) => o.textContent);
    expect(options).toEqual([
      "По умолчанию",
      "Сначала новые",
      "Сначала старые",
    ]);
  });

  it("повторный клик по кнопке закрывает список", async () => {
    const { user } = setup();
    const button = screen.getByRole("button", { name: "исполнителю" });

    await user.click(button);
    expect(screen.getByRole("listbox")).toBeInTheDocument();

    await user.click(button);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("клик по другой кнопке закрывает предыдущий список", async () => {
    const { user } = setup();

    await user.click(screen.getByRole("button", { name: "исполнителю" }));
    await user.click(screen.getByRole("button", { name: "жанру" }));

    expect(screen.getAllByRole("listbox")).toHaveLength(1);
    expect(
      screen.getByRole("option", { name: "Классика" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("option", { name: "Mixkit" }),
    ).not.toBeInTheDocument();
  });

  it("вызывает onToggleAuthor при выборе исполнителя", async () => {
    const { user, onToggleAuthor } = setup();
    await user.click(screen.getByRole("button", { name: "исполнителю" }));
    await user.click(screen.getByRole("option", { name: "Winnie" }));

    expect(onToggleAuthor).toHaveBeenCalledWith("Winnie");
  });

  it("вызывает onToggleGenre при выборе жанра", async () => {
    const { user, onToggleGenre } = setup();
    await user.click(screen.getByRole("button", { name: "жанру" }));
    await user.click(screen.getByRole("option", { name: "Рок" }));

    expect(onToggleGenre).toHaveBeenCalledWith("Рок");
  });

  it("выделяет выбранные значения", async () => {
    const { user } = setup({ selectedAuthors: ["Mixkit"] });
    await user.click(screen.getByRole("button", { name: "исполнителю" }));

    expect(screen.getByRole("option", { name: "Mixkit" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("option", { name: "Winnie" })).toHaveAttribute(
      "aria-selected",
      "false",
    );
  });

  it("показывает на бейдже число треков по выбранным значениям", () => {
    // Alexander (2 трека) + Winnie (1 трек) = 3, жанр «Классика» = 2 трека
    setup({
      selectedAuthors: ["Alexander", "Winnie"],
      selectedGenres: ["Классика"],
    });

    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("не показывает бейдж, если ничего не выбрано", () => {
    setup();
    expect(screen.queryByText(/^\d+$/)).not.toBeInTheDocument();
  });

  it("показывает бейдж у «году выпуска», если выбрана сортировка", () => {
    setup({ sortOrder: "new" });
    expect(screen.getByText("4")).toBeInTheDocument();
  });

  it("вызывает onChangeSort при выборе сортировки", async () => {
    const { user, onChangeSort } = setup();
    await user.click(screen.getByRole("button", { name: "году выпуска" }));
    await user.click(screen.getByRole("option", { name: "Сначала новые" }));

    expect(onChangeSort).toHaveBeenCalledWith("new");
  });

  it("повторный клик по активной сортировке возвращает «По умолчанию»", async () => {
    const { user, onChangeSort } = setup({ sortOrder: "old" });
    await user.click(screen.getByRole("button", { name: "году выпуска" }));
    await user.click(screen.getByRole("option", { name: "Сначала старые" }));

    expect(onChangeSort).toHaveBeenCalledWith("default");
  });
});
