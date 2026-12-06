import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import CenterBlock from "./CenterBlock";
import { makeStore } from "../../store/store";
import { getTracks } from "../../services/tracks";
import { tracks } from "../../test-utils/tracks";

const mockRouter = { replace: jest.fn() };

jest.mock("next/navigation", () => ({
  useRouter: () => mockRouter,
}));

jest.mock("../../services/tracks", () => ({
  getTracks: jest.fn(),
  getSelection: jest.fn(),
  getFavorites: jest.fn(),
  addFavorite: jest.fn(),
  removeFavorite: jest.fn(),
}));

// настоящий TrackList тянет Redux-плеер и лайки, для этих тестов он не нужен
jest.mock("../TrackList/TrackList", () => {
  const { createElement } = jest.requireActual<typeof import("react")>("react");
  return {
    __esModule: true,
    default: ({ tracks: list }: { tracks: { id: number; title: string }[] }) =>
      createElement(
        "ul",
        null,
        list.map((track) =>
          createElement("li", { key: track.id }, track.title),
        ),
      ),
  };
});

const mockedGetTracks = jest.mocked(getTracks);

const renderCenterBlock = async () => {
  render(
    <Provider store={makeStore()}>
      <CenterBlock />
    </Provider>,
  );
  await screen.findByText("Chase");
  return userEvent.setup();
};

const getTitles = (): (string | null)[] =>
  screen.queryAllByRole("listitem").map((item) => item.textContent);

describe("CenterBlock: поиск, фильтры и сортировка", () => {
  beforeEach(() => {
    mockedGetTracks.mockResolvedValue(tracks);
  });

  it("сначала показывает загрузку, потом все треки", async () => {
    render(
      <Provider store={makeStore()}>
        <CenterBlock />
      </Provider>,
    );
    expect(
      screen.getByRole("status", { name: "Загрузка треков" }),
    ).toBeInTheDocument();

    await screen.findByText("Chase");
    expect(getTitles()).toEqual([
      "Chase",
      "Cinematic",
      "Secret Garden",
      "True Summer",
    ]);
  });

  it("поиск показывает треки по первым буквам названия", async () => {
    const user = await renderCenterBlock();
    const input = screen.getByPlaceholderText("Поиск");

    await user.type(input, "c");
    expect(getTitles()).toEqual(["Chase", "Cinematic"]);

    await user.type(input, "h");
    expect(getTitles()).toEqual(["Chase"]);
  });

  it("фильтр по исполнителю оставляет только его треки", async () => {
    const user = await renderCenterBlock();

    await user.click(screen.getByRole("button", { name: "исполнителю" }));
    await user.click(screen.getByRole("option", { name: "Alexander" }));

    expect(getTitles()).toEqual(["Chase", "True Summer"]);
  });

  it("можно выбрать несколько жанров и снять выбор", async () => {
    const user = await renderCenterBlock();

    await user.click(screen.getByRole("button", { name: "жанру" }));
    await user.click(screen.getByRole("option", { name: "Классика" }));
    expect(getTitles()).toEqual(["Chase", "Cinematic"]);

    await user.click(screen.getByRole("option", { name: "Рок" }));
    expect(getTitles()).toHaveLength(4);

    await user.click(screen.getByRole("option", { name: "Классика" }));
    await user.click(screen.getByRole("option", { name: "Рок" }));
    expect(getTitles()).toHaveLength(4);
  });

  it("сортирует сначала новые и сначала старые", async () => {
    const user = await renderCenterBlock();

    await user.click(screen.getByRole("button", { name: "году выпуска" }));
    await user.click(screen.getByRole("option", { name: "Сначала новые" }));
    expect(getTitles()).toEqual([
      "True Summer",
      "Chase",
      "Cinematic",
      "Secret Garden",
    ]);

    await user.click(screen.getByRole("option", { name: "Сначала старые" }));
    expect(getTitles()).toEqual([
      "Secret Garden",
      "Cinematic",
      "Chase",
      "True Summer",
    ]);

    await user.click(screen.getByRole("option", { name: "По умолчанию" }));
    expect(getTitles()).toEqual([
      "Chase",
      "Cinematic",
      "Secret Garden",
      "True Summer",
    ]);
  });

  it("при совместных условиях результат соответствует всем", async () => {
    const user = await renderCenterBlock();

    await user.click(screen.getByRole("button", { name: "исполнителю" }));
    await user.click(screen.getByRole("option", { name: "Alexander" }));
    await user.click(screen.getByRole("button", { name: "жанру" }));
    await user.click(screen.getByRole("option", { name: "Рок" }));

    expect(getTitles()).toEqual(["True Summer"]);

    await user.type(screen.getByPlaceholderText("Поиск"), "ch");
    expect(getTitles()).toEqual([]);
  });

  it("если треков нет, показывает «Нет подходящих треков»", async () => {
    const user = await renderCenterBlock();

    await user.click(screen.getByRole("button", { name: "исполнителю" }));
    await user.click(screen.getByRole("option", { name: "Mixkit" }));
    await user.click(screen.getByRole("button", { name: "жанру" }));
    await user.click(screen.getByRole("option", { name: "Классика" }));

    expect(screen.getByText("Нет подходящих треков")).toBeInTheDocument();
  });

  it("списки фильтров строятся из неотфильтрованных треков", async () => {
    const user = await renderCenterBlock();

    await user.click(screen.getByRole("button", { name: "исполнителю" }));
    await user.click(screen.getByRole("option", { name: "Mixkit" }));
    expect(getTitles()).toEqual(["Secret Garden"]);

    await user.click(screen.getByRole("button", { name: "жанру" }));
    expect(
      screen.getByRole("option", { name: "Классика" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Рок" })).toBeInTheDocument();
  });
});
