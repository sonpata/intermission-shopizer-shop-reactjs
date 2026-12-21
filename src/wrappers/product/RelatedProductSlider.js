import PropTypes from "prop-types";
import React from "react";

import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";

import SectionTitle from "../../components/section-title/SectionTitle";
import ProductGrid from "./ProductGrid";

const RelatedProductSlider = ({ spaceBottomClass, category, products = [] }) => {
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
          <Swiper {...settings}>
            {products.map((product) => (
              <SwiperSlide key={product.id}>
                <ProductGrid
                  products={[product]}
                  category={category}
                  limit={6}
                  sliderClassName="related-product-slide"
                />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </div>
  );
};

RelatedProductSlider.propTypes = {
  category: PropTypes.string,
  products: PropTypes.array,
  spaceBottomClass: PropTypes.string
};

export default RelatedProductSlider;
