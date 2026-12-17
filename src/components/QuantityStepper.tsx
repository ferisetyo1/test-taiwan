import { useEffect, useState } from "react";
import {
  MAX_QUANTITY,
  clampQuantity,
  isCommittableQuantityDraft,
  parseQuantityInput,
} from "../services/products";
import styles from "./QuantityStepper.module.css";

type QuantityStepperProps = {
  productName: string;
  quantity: number;
  onChange: (quantity: number) => void;
};

export function QuantityStepper({ productName, quantity, onChange }: QuantityStepperProps) {
  const [draft, setDraft] = useState(String(quantity));

  useEffect(() => {
    setDraft(String(quantity));
  }, [quantity]);

  const handleInput = (value: string) => {
    setDraft(value);
    if (isCommittableQuantityDraft(value)) {
      onChange(Number(value));
    }
  };

  const handleBlur = () => {
    const parsed = parseQuantityInput(draft);
    if (parsed === null) {
      setDraft(String(quantity));
      return;
    }
    const next = clampQuantity(parsed);
    onChange(next);
    setDraft(String(next));
  };

  return (
    <div className={styles.stepper}>
      <button
        type="button"
        className={styles.button}
        onClick={() => onChange(Math.max(1, quantity - 1))}
        aria-label={`減少「${productName}」數量`}
      >
        −
      </button>
      <input
        type="text"
        inputMode="numeric"
        className={styles.input}
        value={draft}
        onChange={(event) => handleInput(event.target.value)}
        onBlur={handleBlur}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
        }}
        aria-label={`「${productName}」數量`}
      />
      <button
        type="button"
        className={styles.button}
        onClick={() => onChange(Math.min(MAX_QUANTITY, quantity + 1))}
        aria-label={`增加「${productName}」數量`}
      >
        +
      </button>
    </div>
  );
}
