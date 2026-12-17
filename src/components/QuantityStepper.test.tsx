import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { clampQuantity } from "../services/products";
import { QuantityStepper } from "./QuantityStepper";

function Harness({
  initial,
  onChange,
}: {
  initial: number;
  onChange: (quantity: number) => void;
}) {
  const [quantity, setQuantity] = useState(initial);
  return (
    <QuantityStepper
      productName="無線滑鼠"
      quantity={quantity}
      onChange={(value) => {
        onChange(value);
        setQuantity(clampQuantity(value));
      }}
    />
  );
}

describe("<QuantityStepper /> keystroke behaviour", () => {
  it("keeps the raw draft while the store clamps mid-typing (00 -> 1, 05 -> 5)", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const view = render(<Harness initial={5} onChange={onChange} />);
    let input = screen.getByRole("textbox", { name: "「無線滑鼠」數量" });

    await user.clear(input);
    await user.type(input, "00");
    expect(input).toHaveValue("00");
    expect(onChange).toHaveBeenLastCalledWith(0);

    await user.tab();
    expect(onChange).toHaveBeenLastCalledWith(1);
    expect(input).toHaveValue("1");

    view.unmount();
    onChange.mockClear();
    render(<Harness initial={5} onChange={onChange} />);
    input = screen.getByRole("textbox", { name: "「無線滑鼠」數量" });

    await user.clear(input);
    await user.type(input, "05");
    expect(input).toHaveValue("05");
    expect(onChange).toHaveBeenLastCalledWith(5);

    await user.tab();
    expect(input).toHaveValue("5");
  }, 15000);

  it("keeps 100 as a draft until blur, then clamps to 99; backspace edits the draft", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness initial={5} onChange={onChange} />);
    const input = screen.getByRole("textbox", { name: "「無線滑鼠」數量" });

    await user.clear(input);
    await user.type(input, "100");
    expect(input).toHaveValue("100");
    expect(onChange).toHaveBeenLastCalledWith(100);

    await user.keyboard("{Backspace}");
    expect(input).toHaveValue("10");
    expect(onChange).toHaveBeenLastCalledWith(10);

    await user.type(input, "0");
    expect(input).toHaveValue("100");
    fireEvent.blur(input);
    expect(input).toHaveValue("99");
    expect(onChange).toHaveBeenLastCalledWith(99);
  }, 15000);

  it("uses stepper clicks and keeps focus on the clicked button", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness initial={1} onChange={onChange} />);
    const plus = screen.getByRole("button", { name: "增加「無線滑鼠」數量" });
    const minus = screen.getByRole("button", { name: "減少「無線滑鼠」數量" });

    await user.click(plus);
    expect(onChange).toHaveBeenLastCalledWith(2);
    expect(plus).toHaveFocus();
    expect(screen.getByRole("textbox", { name: "「無線滑鼠」數量" })).toHaveValue("2");

    await user.click(minus);
    expect(onChange).toHaveBeenLastCalledWith(1);
    expect(minus).toHaveFocus();
  }, 15000);

  it("caps + at 99", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness initial={99} onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: "增加「無線滑鼠」數量" }));
    expect(onChange).toHaveBeenLastCalledWith(99);
  }, 15000);
});
