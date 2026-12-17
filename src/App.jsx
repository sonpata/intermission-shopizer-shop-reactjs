import PropTypes from "prop-types";
import React, { useEffect, Suspense, lazy } from "react";
import ScrollToTop from "./helpers/scroll-top";
import { BrowserRouter, Routes, Route, useLocation } from "react-router";
import { Toaster } from "react-hot-toast";
import { multilanguage, loadLanguages } from "./util/multilanguage";
import english from "./translations/english.json";
import french from "./translations/french.json";
import { connect } from "react-redux";

import Loader from "./components/loader/loader"
import Cookie from "./components/consent/Cookie"
import Cookies from 'universal-cookie';


import {
  setShopizerCartID
} from "./redux/actions/cartActions";

// var sha512 = require('js-sha512').sha512;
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


//export default function App = (props) => {
const App = (props) => {


  useEffect(() => {
    var cart_cookie = window._env_.APP_MERCHANT + '_shopizer_cart';
    const cookies = new Cookies();
    let cookie = cookies.get(cart_cookie);
    if (cookie) {
      console.log('cookie !!! ' + cookie);
      props.dispatch(setShopizerCartID(cookie));
    }
    // console.log(window._env_);
    document.documentElement.style.setProperty('--theme-color', window._env_.APP_THEME_COLOR)
    //if(cookies[cart_cookie]) {
    //  console.log('cookie !!! ' + cookies[cart_cookie]);
    //  props.dispatch(setShopizerCartID(cookies[cart_cookie]));
    //}
    props.dispatch(
      loadLanguages({
        languages: { //from merchant supported languages
          en: english,
          fr: french
        }
      })
    );
  }, []);

  return (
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
          <AppRoutes />
        </Suspense>
      </ScrollToTop>
    </BrowserRouter>
  );
};

const AppRoutes = () => {
  const location = useLocation();

  return (
    <Routes>
      <Route path="/" element={<Home location={location} />} />
      <Route path="/category/:id" element={<Category location={location} />} />
      <Route path="/product/:id" element={<ProductDetail location={location} />} />
      <Route path="/content/:id" element={<Content location={location} />} />
      <Route path="/search/:id" element={<SearchProduct location={location} />} />
      <Route path="/contact" element={<Contact location={location} />} />
      <Route path="/my-account" element={<MyAccount location={location} />} />
      <Route path="/register" element={<LoginRegister location={location} />} />
      <Route path="/login" element={<LoginRegister location={location} />} />
      <Route path="/forgot-password" element={<ForgotPassword location={location} />} />
      <Route path="/customer/:code/reset/:id" element={<ResetPassword location={location} />} />
      <Route path="/cart" element={<Cart location={location} />} />
      <Route path="/recent-order" element={<RecentOrder location={location} />} />
      <Route path="/order-details/:id" element={<OrderDetails location={location} />} />
      <Route path="/checkout" element={<Checkout location={location} />} />
      <Route path="/order-confirm" element={<OrderConfirm location={location} />} />
      <Route path="*" element={<NotFound location={location} />} />
    </Routes>
  );
};

App.propTypes = {
  dispatch: PropTypes.func
};

export default connect()(multilanguage(App));
