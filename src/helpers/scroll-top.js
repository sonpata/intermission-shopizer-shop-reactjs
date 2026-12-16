import { useEffect } from "react";
import { useLocation } from "react-router";

// Scrolls back to the top of the page on every navigation.
const ScrollToTop = ({ children }) => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return children;
};

export default ScrollToTop;
