import React, { useEffect, Suspense, lazy } from "react";
import { useDispatch } from "react-redux";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ToastProvider } from "react-toast-notifications";
import { loadLanguages } from "redux-multilanguage";
import { BreadcrumbsProvider } from "react-breadcrumbs-dynamic";
import Cookies from "universal-cookie";

import ScrollToTop from "./helpers/scroll-top";
import Loader from "./components/loader/loader";
import Cookie from "./components/consent/Cookie";
import { setShopizerCartID } from "./redux/actions/cartActions";
import english from "./translations/english.json";
import french from "./translations/french.json";

// pages are code-split
const Home = lazy(() => import("./pages/home/Home"));
const Category = lazy(() => import("./pages/category/Category"));
const ProductDetail = lazy(() => import("./pages/product-details/ProductDetail"));
const Contact = lazy(() => import("./pages/other/Contact"));
const MyAccount = lazy(() => import("./pages/other/MyAccount"));
const LoginRegister = lazy(() => import("./pages/other/LoginRegister"));
const ForgotPassword = lazy(() => import("./pages/other/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/other/ResetPassword"));
const Cart = lazy(() => import("./pages/other/Cart"));
const RecentOrder = lazy(() => import("./pages/other/RecentOrder"));
const OrderDetails = lazy(() => import("./pages/other/OrderDetails"));
const Checkout = lazy(() => import("./pages/other/Checkout"));
const NotFound = lazy(() => import("./pages/other/NotFound"));
const OrderConfirm = lazy(() => import("./pages/other/OrderConfirm"));
const Content = lazy(() => import("./pages/content/Content"));
const SearchProduct = lazy(() => import("./pages/search-product/SearchProduct"));

const App = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const cartCookieName = window._env_.APP_MERCHANT + "_shopizer_cart";
    const cartCookie = new Cookies().get(cartCookieName);
    if (cartCookie) {
      dispatch(setShopizerCartID(cartCookie));
    }
    document.documentElement.style.setProperty("--theme-color", window._env_.APP_THEME_COLOR);
    dispatch(
      loadLanguages({
        languages: {
          en: english,
          fr: french,
        },
      })
    );
  }, [dispatch]);

  return (
    <ToastProvider placement="bottom-left">
      <BreadcrumbsProvider>
        <Router>
          <Loader />
          <Cookie />
          <ScrollToTop>
            <Suspense
              fallback={
                <div className="flone-preloader-wrapper">
                  <div className="flone-preloader">
                    <span></span>
                    <span></span>
                  </div>
                </div>
              }
            >
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/category/:id" element={<Category />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="/content/:id" element={<Content />} />
                <Route path="/search/:id" element={<SearchProduct />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/my-account" element={<MyAccount />} />
                <Route path="/register" element={<LoginRegister />} />
                <Route path="/login" element={<LoginRegister />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/customer/:code/reset/:id" element={<ResetPassword />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/recent-order" element={<RecentOrder />} />
                <Route path="/order-details/:id" element={<OrderDetails />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/order-confirm" element={<OrderConfirm />} />
                <Route path="/not-found" element={<NotFound />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </ScrollToTop>
        </Router>
      </BreadcrumbsProvider>
    </ToastProvider>
  );
};

export default App;
