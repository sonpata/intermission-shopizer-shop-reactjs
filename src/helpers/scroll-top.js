import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Scrolls to the top on every route change.
const ScrollToTop = ({ children }) => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return <>{children}</>;
};

export default ScrollToTop;
