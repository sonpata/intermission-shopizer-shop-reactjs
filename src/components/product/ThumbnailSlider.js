import PropTypes from "prop-types";
import React, { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { FreeMode, Navigation } from "swiper/modules";

const ThumbnailSlider = ({ images, onSelect }) => {
  const [prevEl, setPrevEl] = useState(null);
  const [nextEl, setNextEl] = useState(null);
  // arrows are only needed if the thumbnails don't all fit
  const scrollable = images.length > 4;

  return (
    <Swiper
      modules={[FreeMode, Navigation]}
      spaceBetween={10}
      slidesPerView={4}
      touchRatio={0.2}
      freeMode
      slideToClickedSlide
      navigation={scrollable ? { prevEl, nextEl, addIcons: false } : false}
    >
      {images.length > 1 &&
        images.map((single, key) => (
          <SwiperSlide key={key}>
            <div className="single-image">
              <img
                onClick={() => onSelect(single.imageUrl)}
                src={single.imageUrl}
                className="img-fluid"
                alt=""
              />
            </div>
          </SwiperSlide>
        ))}
      {scrollable && (
        <button ref={setPrevEl} slot="container-end" className="swiper-button-prev ht-swiper-button-nav">
          <i className="pe-7s-angle-left" />
        </button>
      )}
      {scrollable && (
        <button ref={setNextEl} slot="container-end" className="swiper-button-next ht-swiper-button-nav">
          <i className="pe-7s-angle-right" />
        </button>
      )}
    </Swiper>
  );
};

ThumbnailSlider.propTypes = {
  images: PropTypes.array.isRequired,
  onSelect: PropTypes.func.isRequired
};

export default ThumbnailSlider;
