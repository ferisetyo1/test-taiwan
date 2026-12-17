import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { CHECKOUT_DELAY_MS } from "./services/checkout";
import * as productsModule from "./services/products";
import { PRODUCTS_DELAY_MS, SEARCH_DEBOUNCE_MS } from "./services/products";
import { useNotificationStore } from "./store/notificationStore";
import { pressEscape } from "./test/escape";

const click = (element: HTMLElement) => {
  element.focus();
  fireEvent.click(element);
};

async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

async function renderLoadedApp() {
  render(<App />);
  expect(screen.getByText("載入商品中…")).toBeInTheDocument();
  expect(screen.queryByText(/顯示 \d+ 件商品/)).not.toBeInTheDocument();
  await advance(PRODUCTS_DELAY_MS);
  expect(
    screen.getByRole("heading", { level: 3, name: "無線藍牙耳機" }),
  ).toBeInTheDocument();
}

const cartTrigger = () =>
  screen.getByRole("button", { name: /^購物車，共 \d+ 件商品$/ });

function addProduct(name: string, times = 1) {
  for (let i = 0; i < times; i++) {
    const card = screen.getByRole("heading", { level: 3, name }).closest("li")!;
    click(within(card).getByRole("button", { name: /加入購物車/ }));
  }
}

describe("<App />", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it("loads the catalog and shows total-quantity badge, drawer lines and totals", async () => {
    await renderLoadedApp();
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(8);
    expect(cartTrigger()).toHaveAccessibleName("購物車，共 0 件商品");

    addProduct("無線藍牙耳機", 2);
    addProduct("智慧手錶", 3);
    expect(cartTrigger()).toHaveAccessibleName("購物車，共 5 件商品");
    expect(screen.getAllByText("已加入購物車：「無線藍牙耳機」")).toHaveLength(2);
    expect(screen.getAllByText("已加入購物車：「智慧手錶」")).toHaveLength(3);

    click(cartTrigger());
    const drawer = screen.getByRole("dialog", { name: "購物車" });
    expect(within(drawer).getByText("NT$ 2,999 / 件")).toBeInTheDocument();
    expect(within(drawer).getByText("NT$ 5,998")).toBeInTheDocument();
    expect(within(drawer).getByText("NT$ 8,999 / 件")).toBeInTheDocument();
    expect(within(drawer).getByText("NT$ 26,997")).toBeInTheDocument();
    expect(within(drawer).getByText("總計（共 5 件）")).toBeInTheDocument();
    expect(within(drawer).getByText("NT$ 32,995")).toBeInTheDocument();

    click(within(drawer).getByRole("button", { name: "關閉購物車" }));
    expect(screen.queryByRole("dialog", { name: "購物車" })).not.toBeInTheDocument();
    expect(cartTrigger()).toHaveFocus();
  });

  it("closes the cart drawer via Escape and backdrop", async () => {
    await renderLoadedApp();
    click(cartTrigger());
    let drawer = screen.getByRole("dialog", { name: "購物車" });
    pressEscape(drawer);
    expect(screen.queryByRole("dialog", { name: "購物車" })).not.toBeInTheDocument();

    click(cartTrigger());
    drawer = screen.getByRole("dialog", { name: "購物車" });
    fireEvent.click(drawer);
    expect(screen.queryByRole("dialog", { name: "購物車" })).not.toBeInTheDocument();
  });

  it("shows the empty cart state with a disabled checkout button", async () => {
    await renderLoadedApp();
    click(cartTrigger());
    const drawer = screen.getByRole("dialog", { name: "購物車" });
    expect(within(drawer).getByText("購物車是空的")).toBeInTheDocument();
    expect(within(drawer).getByRole("button", { name: "結帳" })).toBeDisabled();
  });

  it("edits quantity by multiples with stepper and validated numeric input", async () => {
    await renderLoadedApp();
    addProduct("無線滑鼠");
    click(cartTrigger());
    const drawer = screen.getByRole("dialog", { name: "購物車" });
    const input = within(drawer).getByRole("textbox", { name: "「無線滑鼠」數量" });
    const line = within(drawer).getByText("無線滑鼠").closest("li")!;

    fireEvent.click(within(drawer).getByRole("button", { name: "減少「無線滑鼠」數量" }));
    expect(input).toHaveValue("1");
    expect(cartTrigger()).toHaveAccessibleName("購物車，共 1 件商品");

    for (let i = 0; i < 3; i++) {
      fireEvent.click(within(drawer).getByRole("button", { name: "增加「無線滑鼠」數量" }));
    }
    expect(input).toHaveValue("4");
    expect(within(line).getByText("NT$ 3,596")).toBeInTheDocument();
    expect(cartTrigger()).toHaveAccessibleName("購物車，共 4 件商品");

    fireEvent.change(input, { target: { value: "12" } });
    expect(input).toHaveValue("12");
    expect(within(line).getByText("NT$ 10,788")).toBeInTheDocument();
    expect(cartTrigger()).toHaveAccessibleName("購物車，共 12 件商品");

    fireEvent.change(input, { target: { value: "abc" } });
    fireEvent.blur(input);
    expect(input).toHaveValue("12");

    fireEvent.change(input, { target: { value: "0" } });
    fireEvent.blur(input);
    expect(input).toHaveValue("1");

    fireEvent.change(input, { target: { value: "-3" } });
    fireEvent.blur(input);
    expect(input).toHaveValue("1");

    fireEvent.change(input, { target: { value: "100" } });
    fireEvent.blur(input);
    expect(input).toHaveValue("99");

    fireEvent.change(input, { target: { value: "2.5" } });
    fireEvent.blur(input);
    expect(input).toHaveValue("2");
    expect(within(line).getByText("NT$ 1,798")).toBeInTheDocument();
    expect(cartTrigger()).toHaveAccessibleName("購物車，共 2 件商品");

    fireEvent.change(input, { target: { value: "" } });
    fireEvent.blur(input);
    expect(input).toHaveValue("2");
  });

  it("removes a cart line behind a confirm dialog with cancel and focus restore", async () => {
    await renderLoadedApp();
    addProduct("無線滑鼠");
    click(cartTrigger());
    const drawer = screen.getByRole("dialog", { name: "購物車" });

    click(within(drawer).getByRole("button", { name: "移除「無線滑鼠」" }));
    let confirm = screen.getByRole("dialog", { name: "移除商品" });
    expect(confirm).toHaveAccessibleDescription("確定要從購物車移除「無線滑鼠」嗎？");
    expect(within(drawer).getByText("無線滑鼠")).toBeInTheDocument();

    click(within(confirm).getByRole("button", { name: "取消" }));
    expect(screen.queryByRole("dialog", { name: "移除商品" })).not.toBeInTheDocument();
    expect(within(drawer).getByText("無線滑鼠")).toBeInTheDocument();
    expect(within(drawer).getByRole("button", { name: "移除「無線滑鼠」" })).toHaveFocus();

    click(within(drawer).getByRole("button", { name: "移除「無線滑鼠」" }));
    confirm = screen.getByRole("dialog", { name: "移除商品" });
    pressEscape(confirm);
    expect(screen.queryByRole("dialog", { name: "移除商品" })).not.toBeInTheDocument();
    expect(within(drawer).getByText("無線滑鼠")).toBeInTheDocument();

    click(within(drawer).getByRole("button", { name: "移除「無線滑鼠」" }));
    confirm = screen.getByRole("dialog", { name: "移除商品" });
    click(within(confirm).getByRole("button", { name: "確認移除" }));
    expect(screen.queryByRole("dialog", { name: "移除商品" })).not.toBeInTheDocument();
    const drawerAfter = screen.getByRole("dialog", { name: "購物車" });
    expect(within(drawerAfter).getByText("購物車是空的")).toBeInTheDocument();
    expect(within(drawerAfter).getByRole("button", { name: "結帳" })).toBeDisabled();
    expect(within(drawerAfter).getByRole("button", { name: "關閉購物車" })).toHaveFocus();
    expect(cartTrigger()).toHaveAccessibleName("購物車，共 0 件商品");
    expect(screen.getByText("已從購物車移除：「無線滑鼠」")).toBeInTheDocument();
  });

  it("filters products with a 250 ms debounce, result count, empty state and clear", async () => {
    await renderLoadedApp();
    expect(screen.getByText("顯示 8 件商品")).toBeInTheDocument();

    const search = screen.getByLabelText("搜尋商品");
    fireEvent.change(search, { target: { value: "usb" } });
    await advance(SEARCH_DEBOUNCE_MS - 1);
    expect(screen.getByText("顯示 8 件商品")).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(8);

    await advance(1);
    expect(screen.getByText("顯示 1 件商品")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "USB隨身碟" })).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "清除搜尋" }));
    expect(search).toHaveFocus();
    // Clearing applies immediately; no debounce wait for the grid or count.
    expect(screen.getByText("顯示 8 件商品")).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(8);
    await advance(SEARCH_DEBOUNCE_MS);
    expect(screen.getByText("顯示 8 件商品")).toBeInTheDocument();

    fireEvent.change(search, { target: { value: "周邊" } });
    await advance(SEARCH_DEBOUNCE_MS);
    expect(screen.getByText("顯示 3 件商品")).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "無線滑鼠",
      "機械鍵盤",
      "網路攝影機",
    ]);

    fireEvent.change(search, { target: { value: "zzz" } });
    await advance(SEARCH_DEBOUNCE_MS);
    expect(screen.getByText("顯示 0 件商品")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "找不到符合的商品" })).toBeInTheDocument();
    expect(screen.getByText("請嘗試其他關鍵字，或清除搜尋條件。")).toBeInTheDocument();

    const clearButtons = screen.getAllByRole("button", { name: "清除搜尋" });
    fireEvent.click(clearButtons[clearButtons.length - 1]);
    expect(search).toHaveFocus();
    // Empty state disappears immediately on clear.
    expect(screen.queryByRole("heading", { level: 2, name: "找不到符合的商品" })).not.toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(8);
    expect(screen.getByText("顯示 8 件商品")).toBeInTheDocument();
    expect(search).toHaveValue("");
    await advance(SEARCH_DEBOUNCE_MS);
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(8);
  });

  it("shows add-to-cart notifications politely without stealing focus, and auto-dismisses them", async () => {
    await renderLoadedApp();
    const card = screen.getByRole("heading", { level: 3, name: "無線藍牙耳機" }).closest("li")!;
    const addButton = within(card).getByRole("button", { name: /加入購物車/ });
    expect(addButton).toHaveAccessibleName("將「無線藍牙耳機」加入購物車");
    click(addButton);
    click(addButton);

    const region = screen.getByRole("status", { name: "通知" });
    expect(region).toHaveAttribute("aria-live", "polite");
    expect(region).toHaveAttribute("aria-atomic", "false");
    expect(screen.getAllByText("已加入購物車：「無線藍牙耳機」")).toHaveLength(2);
    expect(addButton).toHaveFocus();

    const closeButtons = screen.getAllByRole("button", { name: /^關閉通知：/ });
    fireEvent.click(closeButtons[0]);
    expect(screen.getAllByRole("button", { name: /^關閉通知：/ })).toHaveLength(1);

    await advance(3000);
    expect(screen.queryByText("已加入購物車：「無線藍牙耳機」")).not.toBeInTheDocument();
    expect(useNotificationStore.getState().toasts).toHaveLength(0);
  });

  it("confirms checkout, locks pending state, shows success with order id, then clears on 完成", async () => {
    await renderLoadedApp();
    addProduct("無線藍牙耳機", 2);
    click(cartTrigger());
    let drawer = screen.getByRole("dialog", { name: "購物車" });

    click(within(drawer).getByRole("button", { name: "結帳" }));
    let confirm = screen.getByRole("dialog", { name: "確認結帳" });
    expect(within(confirm).getByText("購物車共 2 件商品，總計 NT$ 5,998。")).toBeInTheDocument();

    click(within(confirm).getByRole("button", { name: "取消" }));
    expect(screen.queryByRole("dialog", { name: "確認結帳" })).not.toBeInTheDocument();
    drawer = screen.getByRole("dialog", { name: "購物車" });
    expect(cartTrigger()).toHaveAccessibleName("購物車，共 2 件商品");

    click(within(drawer).getByRole("button", { name: "結帳" }));
    confirm = screen.getByRole("dialog", { name: "確認結帳" });
    const confirmButton = within(confirm).getByRole("button", { name: "確認結帳" });
    fireEvent.click(confirmButton);
    fireEvent.click(confirmButton);

    expect(within(confirm).getByRole("button", { name: "處理中…" })).toBeDisabled();
    expect(within(confirm).getByRole("button", { name: "取消" })).toBeDisabled();
    expect(within(confirm).getByRole("heading", { name: "確認結帳" })).toHaveFocus();
    pressEscape(confirm);
    fireEvent.click(confirm);
    expect(screen.getByRole("dialog", { name: "確認結帳" })).toBeInTheDocument();

    await advance(CHECKOUT_DELAY_MS);
    expect(screen.getByRole("dialog", { name: "結帳成功！" })).toBeInTheDocument();
    expect(screen.getByText(/感謝您的購買，訂單已成立。訂單編號：ORD-[0-9A-Z]+/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "完成" })).toHaveFocus();
    expect(cartTrigger()).toHaveAccessibleName("購物車，共 2 件商品");

    click(screen.getByRole("button", { name: "完成" }));
    expect(screen.queryByRole("dialog", { name: "結帳成功！" })).not.toBeInTheDocument();
    expect(screen.queryByRole("dialog", { name: "購物車" })).not.toBeInTheDocument();
    expect(cartTrigger()).toHaveAccessibleName("購物車，共 0 件商品");
    expect(screen.getByText("結帳成功！感謝您的購買")).toBeInTheDocument();
    expect(cartTrigger()).toHaveFocus();
  });

  it("shows an offline checkout error in the dialog, retries when back online, and keeps the cart on cancel", async () => {
    await renderLoadedApp();
    addProduct("無線滑鼠");
    click(cartTrigger());
    const drawer = screen.getByRole("dialog", { name: "購物車" });
    const onlineSpy = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);

    click(within(drawer).getByRole("button", { name: "結帳" }));
    let confirm = screen.getByRole("dialog", { name: "確認結帳" });
    fireEvent.click(within(confirm).getByRole("button", { name: "確認結帳" }));
    await act(async () => {});
    expect(within(confirm).getByText("結帳失敗：目前無法連線，請檢查網路後重試")).toBeInTheDocument();

    click(within(confirm).getByRole("button", { name: "取消" }));
    expect(screen.queryByRole("dialog", { name: "確認結帳" })).not.toBeInTheDocument();
    expect(cartTrigger()).toHaveAccessibleName("購物車，共 1 件商品");

    click(within(drawer).getByRole("button", { name: "結帳" }));
    confirm = screen.getByRole("dialog", { name: "確認結帳" });
    fireEvent.click(within(confirm).getByRole("button", { name: "確認結帳" }));
    await act(async () => {});
    expect(within(confirm).getByText("結帳失敗：目前無法連線，請檢查網路後重試")).toBeInTheDocument();

    onlineSpy.mockReturnValue(true);
    fireEvent.click(within(confirm).getByRole("button", { name: "重試" }));
    expect(within(confirm).getByRole("button", { name: "處理中…" })).toBeDisabled();
    await advance(CHECKOUT_DELAY_MS);
    expect(screen.getByRole("dialog", { name: "結帳成功！" })).toBeInTheDocument();
  });

  it("shows a catalog error and retries successfully", async () => {
    const originalFetch = productsModule.fetchProducts;
    vi.spyOn(productsModule, "fetchProducts")
      .mockRejectedValueOnce(new Error("boom"))
      .mockImplementation((signal?: AbortSignal) => originalFetch(signal));

    render(<App />);
    await act(async () => {});
    expect(screen.getByText("載入商品失敗，請稍後再試。")).toBeInTheDocument();
    expect(screen.queryByText(/顯示 \d+ 件商品/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "重試" }));
    expect(screen.getByText("載入商品中…")).toBeInTheDocument();
    expect(screen.queryByText(/顯示 \d+ 件商品/)).not.toBeInTheDocument();
    await advance(PRODUCTS_DELAY_MS);
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(8);
  });
});
