import { useEffect, useMemo, useRef, useState } from "react";
import { CartDrawer } from "./components/CartDrawer";
import { CheckoutConfirm } from "./components/CheckoutConfirm";
import { ConfirmDialog } from "./components/ConfirmDialog";
import { Header } from "./components/Header";
import { ProductGrid } from "./components/ProductGrid";
import { SearchBar } from "./components/SearchBar";
import { ToastRegion } from "./components/ToastRegion";
import { useDebouncedValue } from "./hooks/useDebouncedValue";
import { useProducts } from "./hooks/useProducts";
import { filterProducts, SEARCH_DEBOUNCE_MS } from "./services/products";
import { selectTotalPrice, selectTotalQuantity, useCartStore } from "./store/cartStore";
import { useNotificationStore } from "./store/notificationStore";
import type { CartLine, Product } from "./types";
import styles from "./App.module.css";

type ConfirmState =
  | { kind: "remove"; productId: number }
  | { kind: "checkout" }
  | null;

export default function App() {
  const { products, status, reload } = useProducts();
  const lines = useCartStore((state) => state.lines);
  const totalQuantity = useCartStore(selectTotalQuantity);
  const totalPrice = useCartStore(selectTotalPrice);
  const addItem = useCartStore((state) => state.addItem);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const resetCart = useCartStore((state) => state.reset);
  const notify = useNotificationStore((state) => state.notify);

  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query, SEARCH_DEBOUNCE_MS);
  const [cartOpen, setCartOpen] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmState>(null);
  const [focusCartAfterClose, setFocusCartAfterClose] = useState(false);
  const [focusDrawerAfterRemove, setFocusDrawerAfterRemove] = useState(false);
  const cartButtonRef = useRef<HTMLButtonElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Clearing the search applies immediately; only typing waits for the debounce.
  const appliedQuery = query === "" ? "" : debouncedQuery;

  const visibleProducts = useMemo(
    () => filterProducts(products, appliedQuery),
    [products, appliedQuery],
  );

  useEffect(() => {
    if (focusCartAfterClose && !confirm && !cartOpen) {
      cartButtonRef.current?.focus();
      setFocusCartAfterClose(false);
    }
  }, [focusCartAfterClose, confirm, cartOpen]);

  useEffect(() => {
    if (focusDrawerAfterRemove && cartOpen && !confirm) {
      drawerCloseRef.current?.focus();
      setFocusDrawerAfterRemove(false);
    }
  }, [focusDrawerAfterRemove, cartOpen, confirm]);

  const handleClearSearch = () => {
    setQuery("");
    searchInputRef.current?.focus();
  };

  const handleAdd = (product: Product) => {
    addItem(product);
    notify({ message: `已加入購物車：「${product.name}」`, tone: "success" });
  };

  const handleRemoveRequest = (line: CartLine) => {
    setConfirm({ kind: "remove", productId: line.product.id });
  };

  const handleRemoveConfirm = (line: CartLine) => {
    removeItem(line.product.id);
    notify({ message: `已從購物車移除：「${line.product.name}」`, tone: "info" });
    setFocusDrawerAfterRemove(true);
    setConfirm(null);
  };

  const handleCheckoutComplete = () => {
    resetCart();
    setConfirm(null);
    setCartOpen(false);
    setFocusCartAfterClose(true);
    notify({ message: "結帳成功！感謝您的購買", tone: "success" });
  };

  const removeLine =
    confirm?.kind === "remove"
      ? lines.find((line) => line.product.id === confirm.productId)
      : undefined;

  return (
    <div className={styles.app}>
      <Header
        totalQuantity={totalQuantity}
        cartOpen={cartOpen}
        onOpenCart={() => setCartOpen(true)}
        cartButtonRef={cartButtonRef}
      />

      <main className={styles.main}>
        <SearchBar
          query={query}
          resultCount={status === "success" ? visibleProducts.length : null}
          inputRef={searchInputRef}
          onQueryChange={setQuery}
          onClear={handleClearSearch}
        />
        <ProductGrid
          status={status}
          products={visibleProducts}
          hasActiveQuery={appliedQuery.trim() !== ""}
          onRetry={reload}
          onAdd={handleAdd}
          onClearSearch={handleClearSearch}
        />
      </main>

      {cartOpen && (
        <CartDrawer
          lines={lines}
          totalQuantity={totalQuantity}
          totalPrice={totalPrice}
          closeButtonRef={drawerCloseRef}
          onClose={() => setCartOpen(false)}
          onRemove={handleRemoveRequest}
          onQuantityChange={setQuantity}
          onCheckout={() => setConfirm({ kind: "checkout" })}
        />
      )}

      {removeLine && (
        <ConfirmDialog
          title="移除商品"
          description={`確定要從購物車移除「${removeLine.product.name}」嗎？`}
          confirmLabel="確認移除"
          onConfirm={() => handleRemoveConfirm(removeLine)}
          onCancel={() => setConfirm(null)}
          tone="danger"
        />
      )}

      {confirm?.kind === "checkout" && (
        <CheckoutConfirm
          totalQuantity={totalQuantity}
          totalPrice={totalPrice}
          onCancel={() => setConfirm(null)}
          onComplete={handleCheckoutComplete}
        />
      )}

      <ToastRegion />
    </div>
  );
}
