"use client";

import { useRef } from "react";

/**
 * Guards async form completion against a modal that was closed (or closed and
 * reopened) while a request was in flight.
 *
 * Call `invalidate()` when the modal closes, `start()` before submitting, and
 * only reset/close in the callback while `isCurrent(token)` is true. Cache
 * invalidation and success toasts should still run for every completed request.
 */
export function useModalSession() {
  const sessionRef = useRef(0);

  return {
    /** Token for the session starting a request. */
    start: () => sessionRef.current,
    /** True while the session that started the request is still the open one. */
    isCurrent: (session: number) => session === sessionRef.current,
    /** Drop in-flight callbacks from the session being closed. */
    invalidate: () => {
      sessionRef.current += 1;
    },
  };
}
