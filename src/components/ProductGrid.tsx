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
      <div role="status" aria-live="polite">
        <span className="sr-only">載入商品中…</span>
        <ul className={styles.grid} aria-hidden="true">
          {Array.from({ length: 8 }, (_, index) => (
            <li key={index} className={styles.skeleton}>
              <div className={styles.skeletonTile} />
              <div className={styles.skeletonLine} />
              <div className={styles.skeletonLineShort} />
            </li>
          ))}
        </ul>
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
    <>
      <h2 id="product-list-title" className="sr-only">
        商品列表
      </h2>
      <ul className={styles.grid} aria-labelledby="product-list-title">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} onAdd={onAdd} />
        ))}
      </ul>
    </>
  );
}
