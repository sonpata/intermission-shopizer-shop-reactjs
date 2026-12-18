import PropTypes from "prop-types";
import React, { Fragment, useState } from "react";
import { LightgalleryProvider, LightgalleryItem } from "react-lightgallery";

import { Swiper } from "swiper/react";
import { Navigation, FreeMode, Thumbs, EffectFade } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/free-mode";
import "swiper/css/thumbs";
import "swiper/css/effect-fade";


//import { Swiper } from 'swiper/react';
//import 'swiper/swiper.scss';

const ProductImageGallery = ({ product }) => {
  const [thumbsSwiper, setThumbsSwiper] = useState(null);
  const [currentImage, setCurrentImage] = useState(product.images[0].imageUrl)

  // swiper slider settings
  const swiperModules = [Thumbs, EffectFade, FreeMode, Navigation];
  const gallerySwiperParams = {
    modules: swiperModules,
    effect: "fade",
    spaceBetween: 10,
    loop: false,
    thumbs: {
      swiper: product.images.length > 4 && thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null,
    },
  };

  const thumbnailSwiperParams = {
    modules: swiperModules,
    onSwiper: setThumbsSwiper,
    spaceBetween: 10,
    slidesPerView: 4,
    touchRatio: 0.2,
    freeMode: true,
    loop: false,
    slideToClickedSlide: true,
    navigation: product.images.length > 4
      ? { nextEl: ".swiper-button-next", prevEl: ".swiper-button-prev" }
      : false,
  };

  return (
    <Fragment>
      <div className="product-large-image-wrapper">
        {/* {product.discount || product.new ? (
          <div className="product-img-badges">
            {product.discount ? (
              <span className="pink">-{product.discount}%</span>
            ) : (
              ""
            )}
            {product.new ? <span className="purple">New</span> : ""}
          </div>
        ) : (
          ""
        )} */}
        <LightgalleryProvider>
          <Swiper {...gallerySwiperParams}>
            {product.images && product.images.length > 0 &&
              product.images.map((single, key) => {
                return (
                  <div key={key} className="swiper-slide">
                    <LightgalleryItem
                      group="any"
                      src={single.imageUrl}
                    >
                      <button>
                        <i className="pe-7s-expand1"></i>
                      </button>
                    </LightgalleryItem>
                    <div className="single-image">
                      <img
                        src={currentImage}
                        className="img-fluid"
                        alt=""
                      />
                    </div>
                  </div>
                );
              })}
          </Swiper>
        </LightgalleryProvider>
      </div>
      <div className="product-small-image-wrapper mt-15">
        <Swiper {...thumbnailSwiperParams}>
          {product.images && product.images.length > 1 &&
            product.images.map((single, key) => {
              return (
                <div key={key} className="swiper-slide">
                  <div className="single-image">
                    <img
                      onClick={() => setCurrentImage(single.imageUrl)}
                      src={single.imageUrl}
                      className="img-fluid"
                      alt=""
                    />
                  </div>
                </div>
              );
            })}
        </Swiper>
        {product.images.length > 4 && (
          <>
            <button className="swiper-button-prev ht-swiper-button-nav">
              <i className="pe-7s-angle-left" />
            </button>
            <button className="swiper-button-next ht-swiper-button-nav">
              <i className="pe-7s-angle-right" />
            </button>
          </>
        )}
      </div>
    </Fragment>
  );
};

ProductImageGallery.propTypes = {
  product: PropTypes.object
};

export default ProductImageGallery;
