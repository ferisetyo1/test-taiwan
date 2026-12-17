import type { RefObject } from "react";
import styles from "./SearchBar.module.css";

type SearchBarProps = {
  query: string;
  resultCount: number | null;
  inputRef: RefObject<HTMLInputElement | null>;
  onQueryChange: (value: string) => void;
  onClear: () => void;
};

export function SearchBar({
  query,
  resultCount,
  inputRef,
  onQueryChange,
  onClear,
}: SearchBarProps) {
  return (
    <section className={styles.toolbar}>
      <div className={styles.field}>
        <label htmlFor="product-search" className="sr-only">
          搜尋商品
        </label>
        <span className={styles.icon} aria-hidden="true">
          🔍
        </span>
        <input
          ref={inputRef}
          id="product-search"
          type="search"
          className={styles.input}
          placeholder="搜尋商品名稱或分類…"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
        />
        {query !== "" && (
          <button type="button" className={styles.clear} onClick={onClear} aria-label="清除搜尋">
            ✕
          </button>
        )}
      </div>
      {resultCount !== null && (
        <p className={styles.count} role="status" aria-live="polite">
          顯示 {resultCount} 件商品
        </p>
      )}
    </section>
  );
}
