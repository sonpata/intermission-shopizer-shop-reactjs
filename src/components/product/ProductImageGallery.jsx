import PropTypes from "prop-types";
import React, { Fragment, useEffect, useState } from "react";
import { LightgalleryProvider, LightgalleryItem } from "react-lightgallery";
import { Swiper, SwiperSlide } from "swiper/react";
import { Controller, EffectFade, FreeMode, Navigation } from "swiper/modules";

const ProductImageGallery = ({ product }) => {
  const [gallerySwiper, setGallerySwiper] = useState(null);
  const [thumbnailSwiper, setThumbnailSwiper] = useState(null);
  const [currentImage, setCurrentImage] = useState(product.images[0].imageUrl)
  // thumbnail navigation and slider sync only when the thumbnails overflow
  const hasThumbnailNav = product.images.length > 4;

  // effect for swiper slider synchronize
  useEffect(() => {
    if (
      gallerySwiper !== null &&
      gallerySwiper.controller &&
      thumbnailSwiper !== null &&
      thumbnailSwiper.controller
    ) {
      gallerySwiper.controller.control = thumbnailSwiper;
      thumbnailSwiper.controller.control = gallerySwiper;
    }
  }, [gallerySwiper, thumbnailSwiper]);

  // swiper slider settings
  const gallerySwiperParams = {
    modules: [Controller, EffectFade],
    onSwiper: setGallerySwiper,
    spaceBetween: 10,
    loop: false,
    effect: "fade"
  };

  const thumbnailSwiperParams = {
    modules: [Controller, FreeMode, Navigation],
    onSwiper: hasThumbnailNav ? setThumbnailSwiper : undefined,
    spaceBetween: 10,
    slidesPerView: 4,
    touchRatio: 0.2,
    freeMode: true,
    loop: false,
    slideToClickedSlide: true,
    navigation: hasThumbnailNav
      ? { nextEl: ".swiper-button-next", prevEl: ".swiper-button-prev" }
      : false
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
                  <SwiperSlide key={key}>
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
                  </SwiperSlide>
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
                <SwiperSlide key={key}>
                  <div className="single-image">
                    <img
                      onClick={() => setCurrentImage(single.imageUrl)}
                      src={single.imageUrl}
                      className="img-fluid"
                      alt=""
                    />
                  </div>
                </SwiperSlide>
              );
            })}
          {hasThumbnailNav && (
            <button slot="container-end" className="swiper-button-prev ht-swiper-button-nav">
              <i className="pe-7s-angle-left" />
            </button>
          )}
          {hasThumbnailNav && (
            <button slot="container-end" className="swiper-button-next ht-swiper-button-nav">
              <i className="pe-7s-angle-right" />
            </button>
          )}
        </Swiper>
      </div>
    </Fragment>
  );
};

ProductImageGallery.propTypes = {
  product: PropTypes.object
};

export default ProductImageGallery;
