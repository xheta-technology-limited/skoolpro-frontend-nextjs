import { useState, useEffect } from "react";

export default function useIsBelowBreakpoint(breakPoint: number) {
  const [isBelowLg, setIsBelowLg] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia(`(min-width: ${breakPoint}px)`);
    const onChange = () => setIsBelowLg(!mql.matches);
    mql.addEventListener("change", onChange);
    onChange();
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return isBelowLg;
}
