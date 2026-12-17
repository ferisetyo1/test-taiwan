import { useEffect, useRef, useState } from "react";
import {
  CheckoutError,
  checkoutErrorMessage,
  submitCheckout,
} from "../services/checkout";
import { formatPrice } from "../services/products";
import { ConfirmDialog } from "./ConfirmDialog";

type CheckoutConfirmProps = {
  totalQuantity: number;
  totalPrice: number;
  onCancel: () => void;
  onComplete: (orderId: string) => void;
};

type CheckoutStatus = "confirm" | "pending" | "success" | "error";

export function CheckoutConfirm({
  totalQuantity,
  totalPrice,
  onCancel,
  onComplete,
}: CheckoutConfirmProps) {
  const [status, setStatus] = useState<CheckoutStatus>("confirm");
  const [orderId, setOrderId] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const inFlightRef = useRef(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (status === "pending") headingRef.current?.focus();
    else if (status === "success" || status === "error") confirmRef.current?.focus();
  }, [status]);

  const handleConfirm = async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setStatus("pending");
    setErrorMessage(null);
    try {
      const result = await submitCheckout({ totalQuantity, totalPrice });
      setOrderId(result.orderId);
      setStatus("success");
    } catch (error) {
      const code = error instanceof CheckoutError ? error.code : "unknown";
      setErrorMessage(`結帳失敗：${checkoutErrorMessage(code)}`);
      setStatus("error");
    } finally {
      inFlightRef.current = false;
    }
  };

  if (status === "success") {
    return (
      <ConfirmDialog
        title="結帳成功！"
        description={`感謝您的購買，訂單已成立。訂單編號：${orderId}`}
        confirmLabel="完成"
        onConfirm={() => onComplete(orderId)}
        onCancel={onCancel}
        cancelLabel={null}
        dismissible={false}
        headingRef={headingRef}
        confirmRef={confirmRef}
      />
    );
  }

  const pending = status === "pending";

  return (
    <ConfirmDialog
      title="確認結帳"
      description={
        <>
          <p>
            購物車共 {totalQuantity} 件商品，總計 {formatPrice(totalPrice)}。
          </p>
          <p>送出後將完成模擬訂單，購物車會清空。</p>
        </>
      }
      confirmLabel={pending ? "處理中…" : status === "error" ? "重試" : "確認結帳"}
      onConfirm={handleConfirm}
      onCancel={onCancel}
      dismissible={!pending}
      confirmDisabled={pending}
      cancelDisabled={pending}
      errorMessage={errorMessage}
      headingRef={headingRef}
      confirmRef={confirmRef}
    />
  );
}
