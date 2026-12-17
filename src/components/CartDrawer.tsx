import type { RefObject } from "react";
import { formatPrice } from "../services/products";
import type { CartLine } from "../types";
import { Modal } from "./Modal";
import { QuantityStepper } from "./QuantityStepper";
import styles from "./CartDrawer.module.css";

type CartDrawerProps = {
  lines: CartLine[];
  totalQuantity: number;
  totalPrice: number;
  closeButtonRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onRemove: (line: CartLine) => void;
  onQuantityChange: (productId: number, quantity: number) => void;
  onCheckout: () => void;
};

export function CartDrawer({
  lines,
  totalQuantity,
  totalPrice,
  closeButtonRef,
  onClose,
  onRemove,
  onQuantityChange,
  onCheckout,
}: CartDrawerProps) {
  const empty = lines.length === 0;

  return (
    <Modal
      id="cart-drawer"
      onClose={onClose}
      labelledBy="cart-drawer-title"
      className={styles.drawer}
    >
      <div className={styles.inner}>
        <div className={styles.header}>
          <h2 id="cart-drawer-title" className={styles.title}>
            購物車
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            className={styles.close}
            onClick={onClose}
            aria-label="關閉購物車"
          >
            ✕
          </button>
        </div>

        {empty ? (
          <div className={styles.empty}>
            <span className={styles.emptyGlyph} aria-hidden="true">
              🛒
            </span>
            <p className={styles.emptyText}>購物車是空的</p>
          </div>
        ) : (
          <ul className={styles.lines}>
            {lines.map((line) => (
              <li key={line.product.id} className={styles.line}>
                <span className={styles.tile} aria-hidden="true">
                  {line.product.glyph}
                </span>
                <div className={styles.lineBody}>
                  <div className={styles.lineTop}>
                    <div>
                      <p className={styles.name}>{line.product.name}</p>
                      <p className={styles.unit}>
                        {formatPrice(line.product.price)} / 件
                      </p>
                    </div>
                    <button
                      type="button"
                      className={styles.remove}
                      onClick={() => onRemove(line)}
                      aria-label={`移除「${line.product.name}」`}
                    >
                      移除
                    </button>
                  </div>
                  <div className={styles.lineBottom}>
                    <QuantityStepper
                      productName={line.product.name}
                      quantity={line.quantity}
                      onChange={(quantity) => onQuantityChange(line.product.id, quantity)}
                    />
                    <p className={styles.subtotal}>
                      {formatPrice(line.product.price * line.quantity)}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className={styles.footer}>
          <p className={styles.totalQty}>總計（共 {totalQuantity} 件）</p>
          <p className={styles.totalPrice}>{formatPrice(totalPrice)}</p>
          <button type="button" className={styles.checkout} onClick={onCheckout} disabled={empty}>
            結帳
          </button>
        </div>
      </div>
    </Modal>
  );
}
