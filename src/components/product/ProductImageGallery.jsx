import PropTypes from "prop-types";
import React, { Fragment, useState } from "react";

import { Swiper, SwiperSlide } from "swiper/react";
import { Controller, EffectFade, FreeMode, Navigation } from "swiper/modules";
import Lightbox from "yet-another-react-lightbox";

//import { Swiper } from 'swiper/react';
//import 'swiper/swiper.scss';

const ProductImageGallery = ({ product }) => {
  const [thumbnailSwiper, setThumbnailSwiper] = useState(null);
  const [lightboxIndex, setLightboxIndex] = useState(-1);
  const [currentImage, setCurrentImage] = useState(product.images[0].imageUrl)

  // effect for swiper slider synchronize
  // link the two sliders once both exist (only when the thumbnails can scroll)
  const linked = thumbnailSwiper && !thumbnailSwiper.destroyed ? thumbnailSwiper : undefined;
  const hasThumbNav = product.images.length > 4;
  const [prevEl, setPrevEl] = useState(null);
  const [nextEl, setNextEl] = useState(null);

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
        <Swiper
          modules={[Controller, EffectFade]}
          controller={{ control: linked }}
          spaceBetween={10}
          effect="fade"
        >
          {product.images &&
            product.images.map((single, key) => (
              <SwiperSlide key={key}>
                <button onClick={() => setLightboxIndex(key)} aria-label="Enlarge image">
                  <i className="pe-7s-expand1"></i>
                </button>
                <div className="single-image">
                  <img src={currentImage} className="img-fluid" alt="" />
                </div>
              </SwiperSlide>
            ))}
        </Swiper>
        <Lightbox
          open={lightboxIndex >= 0}
          index={lightboxIndex}
          close={() => setLightboxIndex(-1)}
          slides={product.images.map(image => ({ src: image.imageUrl }))}
        />
      </div>
      <div className="product-small-image-wrapper mt-15">
        <Swiper
          modules={[Controller, FreeMode, Navigation]}
          onSwiper={hasThumbNav ? setThumbnailSwiper : undefined}
          spaceBetween={10}
          slidesPerView={4}
          touchRatio={0.2}
          freeMode
          slideToClickedSlide
          navigation={hasThumbNav && { prevEl, nextEl }}
        >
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
          {hasThumbNav && (
            <>
              <button type="button" ref={setPrevEl} className="swiper-button-prev ht-swiper-button-nav" aria-label="Previous">
                <i className="pe-7s-angle-left" />
              </button>
              <button type="button" ref={setNextEl} className="swiper-button-next ht-swiper-button-nav" aria-label="Next">
                <i className="pe-7s-angle-right" />
              </button>
            </>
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
