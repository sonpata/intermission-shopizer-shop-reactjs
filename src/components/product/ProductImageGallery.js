import PropTypes from "prop-types";
import React from "react";
import { LightgalleryProvider, LightgalleryItem } from "react-lightgallery";

import ProductImageCarousel from "./ProductImageCarousel";

const ProductImageGallery = ({ product }) => {
  return (
    <LightgalleryProvider>
      <ProductImageCarousel
        images={product.images}
        renderSlide={(image) => (
          <>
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
            <LightgalleryItem group="any" src={image.imageUrl}>
              <button>
                <i className="pe-7s-expand1"></i>
              </button>
            </LightgalleryItem>
            <div className="single-image">
              <img src={image.imageUrl} className="img-fluid" alt="" />
            </div>
          </>
        )}
      />
    </LightgalleryProvider>
  );
};

ProductImageGallery.propTypes = {
  product: PropTypes.object
};

export default ProductImageGallery;
