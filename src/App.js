import React, { useEffect } from "react";
import { createBrowserRouter, Outlet, ScrollRestoration } from "react-router";
import { RouterProvider } from "react-router/dom";
import { ToastContainer } from "react-toastify";
import { useDispatch } from "react-redux";
import { loadLanguages } from "./redux/multilanguage";
import Cookies from "universal-cookie";

import { BreadcrumbsProvider } from "./components/breadcrumbs/Breadcrumbs";
import Loader from "./components/loader/loader";
import Cookie from "./components/consent/Cookie";
import { setShopizerCartID } from "./redux/actions/cartActions";
import english from "./translations/english.json";
import french from "./translations/french.json";

// Route modules are code-split: React Router loads them on first navigation.
const page = importer => async () => ({ Component: (await importer()).default });

const Preloader = () => (
  <div className="flone-preloader-wrapper">
    <div className="flone-preloader">
      <span></span>
      <span></span>
    </div>
  </div>
);

// Shared shell for every page: providers that need the router, global widgets, the
// active page (<Outlet />) and scroll handling (top on navigation, restored on back/forward).
const RootLayout = () => (
  <BreadcrumbsProvider>
    <Loader />
    <Cookie />
    <Outlet />
    <ScrollRestoration />
  </BreadcrumbsProvider>
);

const router = createBrowserRouter([
  {
    Component: RootLayout,
    HydrateFallback: Preloader,
    children: [
      { index: true, lazy: page(() => import("./pages/home/Home")) },

      // shop / product pages
      { path: "category/:id", lazy: page(() => import("./pages/category/Category")) },
      { path: "product/:id", lazy: page(() => import("./pages/product-details/ProductDetail")) },
      { path: "content/:id", lazy: page(() => import("./pages/content/Content")) },
      { path: "search/:id", lazy: page(() => import("./pages/search-product/SearchProduct")) },

      // other pages
      { path: "contact", lazy: page(() => import("./pages/other/Contact")) },
      { path: "my-account", lazy: page(() => import("./pages/other/MyAccount")) },
      { path: "register", lazy: page(() => import("./pages/other/LoginRegister")) },
      { path: "login", lazy: page(() => import("./pages/other/LoginRegister")) },
      { path: "forgot-password", lazy: page(() => import("./pages/other/ForgotPassword")) },
      { path: "customer/:code/reset/:id", lazy: page(() => import("./pages/other/ResetPassword")) },
      { path: "cart", lazy: page(() => import("./pages/other/Cart")) },
      { path: "recent-order", lazy: page(() => import("./pages/other/RecentOrder")) },
      { path: "order-details/:id", lazy: page(() => import("./pages/other/OrderDetails")) },
      { path: "checkout", lazy: page(() => import("./pages/other/Checkout")) },
      { path: "order-confirm", lazy: page(() => import("./pages/other/OrderConfirm")) },
      { path: "not-found", lazy: page(() => import("./pages/other/NotFound")) },
      { path: "*", lazy: page(() => import("./pages/other/NotFound")) }
    ]
  }
]);

const App = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const cookies = new Cookies();
    const cartId = cookies.get(window._env_.APP_MERCHANT + "_shopizer_cart");
    if (cartId) {
      dispatch(setShopizerCartID(cartId));
    }
    document.documentElement.style.setProperty("--theme-color", window._env_.APP_THEME_COLOR);
    dispatch(
      loadLanguages({
        languages: { // from merchant supported languages
          en: english,
          fr: french
        }
      })
    );
  }, [dispatch]);

  return (
    <>
      <RouterProvider router={router} />
      <ToastContainer position="bottom-left" />
    </>
  );
};

export default App;
