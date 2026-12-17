export type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  glyph: string;
};

export type CartLine = {
  product: Product;
  quantity: number;
};

export type ToastTone = "success" | "info" | "error";

export type Toast = {
  id: string;
  message: string;
  tone: ToastTone;
};

export type CheckoutSummary = {
  totalQuantity: number;
  totalPrice: number;
};

export type CheckoutErrorCode = "empty_cart" | "offline" | "unknown";
