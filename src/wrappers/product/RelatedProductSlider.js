import PropTypes from "prop-types";
import React from "react";
import useEmblaCarousel from "embla-carousel-react";

import SectionTitle from "../../components/section-title/SectionTitle";
import ProductGrid from "./ProductGrid";

const RelatedProductSlider = ({ spaceBottomClass, category }) => {
  const [emblaRef] = useEmblaCarousel({ loop: false, align: "start" });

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
          <div className="embla related-product-embla" ref={emblaRef}>
            <div className="embla__container">
              <ProductGrid
                category={category}
                limit={6}
                sliderClassName="embla__slide related-product-slide"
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
