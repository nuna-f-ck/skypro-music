import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Search from "./Search";

describe("Search", () => {
  it("показывает поле с плейсхолдером «Поиск»", () => {
    render(<Search value="" onChange={jest.fn()} />);
    expect(screen.getByPlaceholderText("Поиск")).toBeInTheDocument();
  });

  it("показывает переданное значение", () => {
    render(<Search value="chase" onChange={jest.fn()} />);
    expect(screen.getByPlaceholderText("Поиск")).toHaveValue("chase");
  });

  it("вызывает onChange с введённым текстом", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(<Search value="" onChange={onChange} />);

    await user.type(screen.getByPlaceholderText("Поиск"), "a");

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("a");
  });
});
