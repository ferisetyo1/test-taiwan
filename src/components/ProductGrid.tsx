import type { Product } from "../types";
import type { ProductsStatus } from "../hooks/useProducts";
import { ProductCard } from "./ProductCard";
import styles from "./ProductGrid.module.css";

type ProductGridProps = {
  status: ProductsStatus;
  products: Product[];
  hasActiveQuery: boolean;
  onRetry: () => void;
  onAdd: (product: Product) => void;
  onClearSearch: () => void;
};

export function ProductGrid({
  status,
  products,
  hasActiveQuery,
  onRetry,
  onAdd,
  onClearSearch,
}: ProductGridProps) {
  if (status === "loading") {
    return (
      <div className={styles.state} role="status" aria-live="polite">
        <p>載入商品中…</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className={styles.state} role="alert">
        <p>載入商品失敗，請稍後再試。</p>
        <button type="button" className={styles.retry} onClick={onRetry}>
          重試
        </button>
      </div>
    );
  }

  if (products.length === 0) {
    if (hasActiveQuery) {
      return (
        <div className={styles.state}>
          <h2 className={styles.emptyTitle}>找不到符合的商品</h2>
          <p>請嘗試其他關鍵字，或清除搜尋條件。</p>
          <button type="button" className={styles.retry} onClick={onClearSearch}>
            清除搜尋
          </button>
        </div>
      );
    }
    return (
      <div className={styles.state}>
        <p>目前沒有商品</p>
      </div>
    );
  }

  return (
    <ul className={styles.grid}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} onAdd={onAdd} />
      ))}
    </ul>
  );
}
