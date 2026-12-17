import PropTypes from "prop-types";
import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { FreeMode, Navigation } from "swiper/modules";

// Thumbnail strip below the main product image; clicking a thumbnail selects it.
const ProductThumbnailSlider = ({ images, onSelect }) => {
  if (!images || images.length <= 1) {
    return null;
  }
  const withNavigation = images.length > 4;

  return (
    <Swiper
      modules={[FreeMode, Navigation]}
      spaceBetween={10}
      slidesPerView={4}
      touchRatio={0.2}
      freeMode
      slideToClickedSlide
      navigation={
        withNavigation && {
          addIcons: false, // the theme styles its own arrow buttons
          prevEl: ".swiper-button-prev",
          nextEl: ".swiper-button-next"
        }
      }
    >
      {images.map((single, key) => (
        <SwiperSlide key={key}>
          <div className="single-image">
            <img
              onClick={() => onSelect(key)}
              src={single.imageUrl}
              className="img-fluid"
              alt=""
            />
          </div>
        </SwiperSlide>
      ))}
      {withNavigation && (
        <button slot="container-end" className="swiper-button-prev ht-swiper-button-nav">
          <i className="pe-7s-angle-left" />
        </button>
      )}
      {withNavigation && (
        <button slot="container-end" className="swiper-button-next ht-swiper-button-nav">
          <i className="pe-7s-angle-right" />
        </button>
      )}
    </Swiper>
  );
};

ProductThumbnailSlider.propTypes = {
  images: PropTypes.array,
  onSelect: PropTypes.func
};

export default ProductThumbnailSlider;
