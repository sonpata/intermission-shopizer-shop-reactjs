import PropTypes from "prop-types";
import React, { Fragment, useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import { Swiper, SwiperSlide } from "swiper/react";
import { Controller, EffectFade, FreeMode, Navigation } from "swiper/modules";

const ProductImageGallery = ({ product }) => {
  const [gallerySwiper, setGallerySwiper] = useState(null);
  const [thumbnailSwiper, setThumbnailSwiper] = useState(null);
  const [currentImage, setCurrentImage] = useState(product.images[0].imageUrl)
  // index of the image shown in the fullscreen lightbox, -1 when closed
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  // with more than 4 images the thumbnails scroll and stay in sync with the gallery
  const hasThumbnailNavigation = product.images.length > 4;
  const controlledBy = (swiper) => ({
    control: hasThumbnailNavigation && swiper && !swiper.destroyed ? swiper : undefined
  });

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
          onSwiper={setGallerySwiper}
          controller={controlledBy(thumbnailSwiper)}
          spaceBetween={10}
          effect="fade"
        >
          {product.images.map((single, key) => {
            return (
              <SwiperSlide key={key}>
                <div className="product-image-zoom">
                  <button type="button" onClick={() => setLightboxIndex(key)}>
                    <i className="pe-7s-expand1"></i>
                  </button>
                </div>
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
        <Lightbox
          open={lightboxIndex >= 0}
          index={Math.max(lightboxIndex, 0)}
          close={() => setLightboxIndex(-1)}
          slides={product.images.map((single) => ({ src: single.imageUrl }))}
        />
      </div>
      <div className="product-small-image-wrapper mt-15">
        {product.images.length > 1 &&
          <Swiper
            modules={[Controller, FreeMode, Navigation]}
            onSwiper={setThumbnailSwiper}
            controller={controlledBy(gallerySwiper)}
            spaceBetween={10}
            slidesPerView={4}
            touchRatio={0.2}
            freeMode
            slideToClickedSlide
            navigation={hasThumbnailNavigation && {
              nextEl: ".swiper-button-next",
              prevEl: ".swiper-button-prev"
            }}
          >
            {product.images.map((single, key) => {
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
            {hasThumbnailNavigation &&
              <button className="swiper-button-prev ht-swiper-button-nav">
                <i className="pe-7s-angle-left" />
              </button>
            }
            {hasThumbnailNavigation &&
              <button className="swiper-button-next ht-swiper-button-nav">
                <i className="pe-7s-angle-right" />
              </button>
            }
          </Swiper>
        }
      </div>
    </Fragment>
  );
};

ProductImageGallery.propTypes = {
  product: PropTypes.object
};

export default ProductImageGallery;
