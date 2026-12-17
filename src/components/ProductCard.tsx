import { formatPrice } from "../services/products";
import type { Product } from "../types";
import styles from "./ProductCard.module.css";

type ProductCardProps = {
  product: Product;
  onAdd: (product: Product) => void;
};

export function ProductCard({ product, onAdd }: ProductCardProps) {
  return (
    <li className={styles.card}>
      <div className={styles.tile} aria-hidden="true">
        <span className={styles.glyph}>{product.glyph}</span>
      </div>
      <div className={styles.body}>
        <span className={styles.category}>{product.category}</span>
        <h3 className={styles.name}>{product.name}</h3>
        <p className={styles.price}>
          <span className="sr-only">價格 </span>
          {formatPrice(product.price)}
        </p>
        <button
          type="button"
          className={styles.add}
          onClick={() => onAdd(product)}
          aria-label={`將「${product.name}」加入購物車`}
        >
          加入購物車
        </button>
      </div>
    </li>
  );
}
