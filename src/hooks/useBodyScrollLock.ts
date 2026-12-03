import { useEffect } from "react";

let lockCount = 0;
let savedScrollY = 0;

let prevHtmlStyles: {
  overflow: string;
  overscrollBehavior: string;
} | null = null;

let prevBodyStyles: {
  overflow: string;
  position: string;
  top: string;
  left: string;
  right: string;
  width: string;
  paddingRight: string;
} | null = null;

function acquireBodyLock() {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  if (lockCount === 0) {
    const docEl = document.documentElement;
    const body = document.body;

    savedScrollY =
      window.scrollY ||
      window.pageYOffset ||
      docEl.scrollTop ||
      body.scrollTop ||
      0;

    const scrollbarWidth = Math.max(0, window.innerWidth - docEl.clientWidth);

    prevHtmlStyles = {
      overflow: docEl.style.overflow,
      overscrollBehavior: docEl.style.overscrollBehavior,
    };

    prevBodyStyles = {
      overflow: body.style.overflow,
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      paddingRight: body.style.paddingRight,
    };

    docEl.style.overflow = "hidden";
    docEl.style.overscrollBehavior = "none";

    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${savedScrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }
  }

  lockCount += 1;
}

function releaseBodyLock() {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  lockCount = Math.max(0, lockCount - 1);

  if (lockCount === 0 && prevBodyStyles && prevHtmlStyles) {
    const docEl = document.documentElement;
    const body = document.body;

    docEl.style.overflow = prevHtmlStyles.overflow;
    docEl.style.overscrollBehavior = prevHtmlStyles.overscrollBehavior;

    body.style.overflow = prevBodyStyles.overflow;
    body.style.position = prevBodyStyles.position;
    body.style.top = prevBodyStyles.top;
    body.style.left = prevBodyStyles.left;
    body.style.right = prevBodyStyles.right;
    body.style.width = prevBodyStyles.width;
    body.style.paddingRight = prevBodyStyles.paddingRight;

    prevHtmlStyles = null;
    prevBodyStyles = null;

    window.scrollTo({
      top: savedScrollY,
      behavior: "instant" as ScrollBehavior,
    });
  }
}

export function useBodyScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    acquireBodyLock();
    return () => {
      releaseBodyLock();
    };
  }, [locked]);
}
