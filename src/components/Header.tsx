import type { RefObject } from "react";
import styles from "./Header.module.css";

type HeaderProps = {
  totalQuantity: number;
  cartOpen: boolean;
  onOpenCart: () => void;
  cartButtonRef: RefObject<HTMLButtonElement | null>;
};

export function Header({ totalQuantity, cartOpen, onOpenCart, cartButtonRef }: HeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <h1 className={styles.brand}>精品商店</h1>
        <button
          ref={cartButtonRef}
          type="button"
          className={styles.cartButton}
          onClick={onOpenCart}
          aria-label={`購物車，共 ${totalQuantity} 件商品`}
          aria-haspopup="dialog"
          aria-expanded={cartOpen}
          aria-controls="cart-drawer"
        >
          <span aria-hidden="true">🛒</span>
          <span>購物車</span>
          <span className={styles.badge} aria-hidden="true">
            {totalQuantity}
          </span>
        </button>
      </div>
    </header>
  );
}
