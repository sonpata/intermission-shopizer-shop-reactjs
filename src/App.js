import React, { useEffect, Suspense, lazy } from "react";
import ScrollToTop from "./helpers/scroll-top";
import { BrowserRouter, Routes, Route } from "react-router";
import { Toaster } from "react-hot-toast";
import { multilanguage, loadLanguages } from "./helpers/multilanguage";
import { useDispatch } from "react-redux";
import { BreadcrumbsProvider } from "./helpers/breadcrumbs";

import Loader from "./components/loader/loader"
import Cookie from "./components/consent/Cookie"
import Cookies from 'universal-cookie';
import english from "./translations/english.json";
import french from "./translations/french.json";

import {
  setShopizerCartID
} from "./redux/actions/cartActions";

// home pages
const Home = lazy(() => import("./pages/home/Home"));

// shop pages
const Category = lazy(() => import("./pages/category/Category"));

// product pages
const ProductDetail = lazy(() => import("./pages/product-details/ProductDetail"));

// other pages
// const About = lazy(() => import("./pages/other/About"));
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
    const cart_cookie = window._env_.APP_MERCHANT + '_shopizer_cart';
    const cookies = new Cookies();
    const cookie = cookies.get(cart_cookie);
    if (cookie) {
      dispatch(setShopizerCartID(cookie));
    }
    document.documentElement.style.setProperty('--theme-color', window._env_.APP_THEME_COLOR)
    dispatch(
      loadLanguages({
        languages: { //from merchant supported languages
          en: english,
          fr: french
        }
      })
    );
  }, [dispatch]);

  return (
    <BreadcrumbsProvider>
      <BrowserRouter>
        <Toaster position="bottom-left" toastOptions={{ duration: 5000 }} />
        <Loader></Loader>
        <Cookie></Cookie>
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
              <Route index element={<Home />} />

              {/* Shop pages */}
              <Route path="/category/:id" element={<Category />} />

              {/* Shop product pages */}
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/content/:id" element={<Content />} />
              <Route path="/search/:id" element={<SearchProduct />} />

              {/* Other pages */}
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
      </BrowserRouter>
    </BreadcrumbsProvider>
  );
};

export default multilanguage(App);
