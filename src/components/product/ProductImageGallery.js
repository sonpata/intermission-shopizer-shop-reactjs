import PropTypes from "prop-types";
import React, { Fragment, useState } from "react";
import { LightgalleryProvider, LightgalleryItem } from "react-lightgallery";

import { Swiper, SwiperSlide } from "swiper/react";
import { EffectFade } from "swiper/modules";
import ThumbnailSlider from "./ThumbnailSlider";

const ProductImageGallery = ({ product }) => {
  const [currentImage, setCurrentImage] = useState(product.images[0].imageUrl)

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
          <Swiper
            modules={[EffectFade]}
            spaceBetween={10}
            effect="fade"
          >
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
        <ThumbnailSlider
          images={product.images || []}
          onSelect={setCurrentImage}
        />
      </div>
    </Fragment>
  );
};

ProductImageGallery.propTypes = {
  product: PropTypes.object
};

export default ProductImageGallery;
