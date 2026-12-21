import PropTypes from "prop-types";
import React, { Fragment, useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";

import { Swiper, SwiperSlide } from "swiper/react";
import { EffectFade, FreeMode, Navigation, Thumbs } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/free-mode";
import "swiper/css/thumbs";

const ProductImageGallery = ({ product }) => {
  const [thumbnailSwiper, setThumbnailSwiper] = useState(null);
  const [lightboxIndex, setLightboxIndex] = useState(-1)

  const images = product.images || [];
  // thumbnail navigation buttons are only needed when the strip overflows
  const hasThumbNav = images.length > 4;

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
            modules={[EffectFade, Thumbs]}
            spaceBetween={10}
            effect="fade"
            fadeEffect={{ crossFade: true }}
            loop={false}
            thumbs={{ swiper: thumbnailSwiper && !thumbnailSwiper.destroyed ? thumbnailSwiper : null }}
          >
            {images.map((single, key) => (
              <SwiperSlide key={key}>
                <div className="react_lightgallery_item">
                  <button onClick={() => setLightboxIndex(key)}>
                    <i className="pe-7s-expand1"></i>
                  </button>
                </div>
                <div className="single-image">
                  <img
                    src={single.imageUrl}
                    className="img-fluid"
                    alt=""
                  />
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
      </div>
      <Lightbox
        open={lightboxIndex >= 0}
        index={lightboxIndex}
        close={() => setLightboxIndex(-1)}
        slides={images.map(single => ({ src: single.imageUrl }))}
      />
      <div className="product-small-image-wrapper mt-15">
        <Swiper
          modules={[FreeMode, Navigation, Thumbs]}
          onSwiper={setThumbnailSwiper}
          spaceBetween={10}
          slidesPerView={4}
          touchRatio={0.2}
          freeMode={true}
          loop={false}
          watchSlidesProgress={true}
          slideToClickedSlide={true}
          navigation={hasThumbNav ? { prevEl: ".swiper-button-prev", nextEl: ".swiper-button-next" } : false}
        >
          {images.length > 1 &&
            images.map((single, key) => (
              <SwiperSlide key={key}>
                <div className="single-image">
                  <img
                    src={single.imageUrl}
                    className="img-fluid"
                    alt=""
                  />
                </div>
              </SwiperSlide>
            ))}
          {hasThumbNav && (
            <button className="swiper-button-prev ht-swiper-button-nav">
              <i className="pe-7s-angle-left" />
            </button>
          )}
          {hasThumbNav && (
            <button className="swiper-button-next ht-swiper-button-nav">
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
