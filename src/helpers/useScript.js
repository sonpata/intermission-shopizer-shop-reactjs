import { useEffect, useRef } from "react";

const scripts = new Map();

// Loads an external script once and calls `onLoad` for every component that asks for it.
export const useScript = (src, onLoad) => {
  const callback = useRef(onLoad);

  useEffect(() => {
    let active = true;
    if (!scripts.has(src)) {
      scripts.set(src, new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = src;
        script.async = true;
        script.onload = resolve;
        script.onerror = () => {
          scripts.delete(src);
          script.remove();
          reject(new Error("Script failed to load"));
        };
        document.body.appendChild(script);
      }));
    }
    scripts.get(src).then(() => active && callback.current(), () => {});
    return () => { active = false; };
  }, [src]);
};
