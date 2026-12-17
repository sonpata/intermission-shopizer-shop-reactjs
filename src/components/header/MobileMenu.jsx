import React, { useEffect } from "react";
// import MobileMenuSearch from "./sub-components/MobileSearch";
import MobileNavMenu from "./sub-components/MobileNavMenu";
import MobileLangCurChange from "./sub-components/MobileLangCurrChange";
import MobileWidgets from "./sub-components/MobileWidgets";

const MobileMenu = ({ categories, contents }) => {
  useEffect(() => {
    const offCanvasNav = document.querySelector("#offcanvas-navigation");

    offCanvasNav.querySelectorAll(".sub-menu").forEach(subMenu => {
      if (!subMenu.previousElementSibling?.classList.contains("menu-expand")) {
        subMenu.insertAdjacentHTML("beforebegin", "<span class='menu-expand'><i></i></span>");
      }
    });

    // assigning onclick (not addEventListener) cannot stack duplicate handlers
    offCanvasNav.querySelectorAll(".menu-expand").forEach(expand => {
      expand.onclick = sideMenuExpand;
    });
    offCanvasNav.querySelectorAll("a").forEach(link => {
      link.onclick = closeMobileMenu;
    });
  });

  const sideMenuExpand = e => {
    e.currentTarget.parentElement.classList.toggle("active");
  };

  const closeMobileMenu = () => {
    const offcanvasMobileMenu = document.querySelector(
      "#offcanvas-mobile-menu"
    );
    offcanvasMobileMenu.classList.remove("active");
  };

  return (
    <div className="offcanvas-mobile-menu" id="offcanvas-mobile-menu">
      <button
        className="offcanvas-menu-close"
        id="mobile-menu-close-trigger"
        onClick={() => closeMobileMenu()}
      >
        <i className="pe-7s-close"></i>
      </button>
      <div className="offcanvas-wrapper">
        <div className="offcanvas-inner-content">
          {/* mobile search */}
          {/* <MobileMenuSearch /> */}

          {/* mobile nav menu */}
          <MobileNavMenu categories={categories} contents={contents} />

          {/* mobile language and currency */}
          <MobileLangCurChange />

          {/* mobile widgets */}
          <MobileWidgets />
        </div>
      </div>
    </div>
  );
};

export default MobileMenu;
