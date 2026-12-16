import PropTypes from "prop-types";
import React, { useEffect, useRef } from "react";
import Swiper from "swiper";

import SectionTitle from "../../components/section-title/SectionTitle";
import ProductGrid from "./ProductGrid";

const settings = {
  loop: false,
  slidesPerView: 4,
  grabCursor: true,
  breakpoints: {
    1024: {
      slidesPerView: 4
    },
    768: {
      slidesPerView: 3
    },
    640: {
      slidesPerView: 2
    },
    320: {
      slidesPerView: 1
    }
  }
};

const RelatedProductSlider = ({ spaceBottomClass, category }) => {
  const sliderRef = useRef(null);

  // ProductGrid renders the slides itself, so the slider is attached to its markup directly
  useEffect(() => {
    const swiper = new Swiper(sliderRef.current, settings);
    return () => swiper.destroy(true, true);
  }, []);

  return (
    <div
      className={`related-product-area ${
        spaceBottomClass ? spaceBottomClass : ""
      }`}
    >
      <div className="container">
        <SectionTitle
          titleText="Related Products"
          positionClass="text-center"
          spaceClass="mb-50"
        />
        <div className="row">
          <div className="swiper" ref={sliderRef}>
            <div className="swiper-wrapper">
              <ProductGrid
                category={category}
                limit={6}
                sliderClassName="swiper-slide"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

RelatedProductSlider.propTypes = {
  category: PropTypes.string,
  spaceBottomClass: PropTypes.string
};

export default RelatedProductSlider;
