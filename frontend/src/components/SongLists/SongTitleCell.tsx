import { useEffect, useId, useRef, useState } from "react";

type Props = {
  title: string | null;
  author: string | null;
};

type Position = { top: number; left: number };

const POPOVER_WIDTH = 280;
const VIEWPORT_MARGIN = 8;

// Below the md breakpoint the title is truncated to one line and tapping it
// opens a popover with the full title and the artist (whose column is hidden).
// The popover is position: fixed so the table's overflow container cannot clip it.
export function SongTitleCell({ title, author }: Props) {
  const [position, setPosition] = useState<Position | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const popoverId = useId();
  const open = position != null;

  useEffect(() => {
    if (!open) return;
    const close = () => setPosition(null);
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (popoverRef.current?.contains(target) || buttonRef.current?.contains(target)) return;
      close();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  const toggle = () => {
    if (open || !buttonRef.current) {
      setPosition(null);
      return;
    }
    const rect = buttonRef.current.getBoundingClientRect();
    const maxLeft = window.innerWidth - POPOVER_WIDTH - VIEWPORT_MARGIN;
    setPosition({
      top: rect.bottom + 4,
      left: Math.max(VIEWPORT_MARGIN, Math.min(rect.left, maxLeft)),
    });
  };

  const titleText = title ?? <span className="text-body-secondary">未設定</span>;

  return (
    <td className="align-middle song-title-cell">
      <span className="d-none d-md-inline">{titleText}</span>
      <button
        ref={buttonRef}
        type="button"
        className="d-md-none btn btn-link p-0 border-0 text-reset text-decoration-none text-start text-truncate d-block w-100"
        aria-expanded={open}
        aria-controls={open ? popoverId : undefined}
        onClick={toggle}
      >
        {titleText}
      </button>
      {position && (
        <div
          ref={popoverRef}
          id={popoverId}
          role="dialog"
          className="d-md-none card shadow-sm small"
          style={{
            position: "fixed",
            top: position.top,
            left: position.left,
            width: POPOVER_WIDTH,
            maxWidth: `calc(100vw - ${VIEWPORT_MARGIN * 2}px)`,
            zIndex: 1070,
          }}
        >
          <div className="card-body p-2">
            <div className="fw-semibold text-break">{titleText}</div>
            <div className="text-body-secondary mt-1">
              アーティスト: <span className="text-body">{author ?? "—"}</span>
            </div>
          </div>
        </div>
      )}
    </td>
  );
}
