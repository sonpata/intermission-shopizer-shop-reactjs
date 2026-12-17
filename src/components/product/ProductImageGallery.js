import PropTypes from "prop-types";
import React, { Fragment, useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import ProductThumbnailSlider from "./ProductThumbnailSlider";

const ProductImageGallery = ({ product }) => {
  const images = product.images || [];
  const [currentIndex, setCurrentIndex] = useState(0);
  // index of the image shown in the full-screen lightbox, -1 when closed
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  return (
    <Fragment>
      <div className="product-large-image-wrapper">
        {images.length > 0 && (
          <Fragment>
            <div className="react_lightgallery_item">
              <button onClick={() => setLightboxIndex(currentIndex)}>
                <i className="pe-7s-expand1"></i>
              </button>
            </div>
            <div className="single-image">
              <img
                src={images[currentIndex].imageUrl}
                className="img-fluid"
                alt=""
              />
            </div>
          </Fragment>
        )}
        <Lightbox
          open={lightboxIndex >= 0}
          index={lightboxIndex}
          close={() => setLightboxIndex(-1)}
          slides={images.map(single => ({ src: single.imageUrl }))}
        />
      </div>
      <div className="product-small-image-wrapper mt-15">
        <ProductThumbnailSlider images={images} onSelect={setCurrentIndex} />
      </div>
    </Fragment>
  );
};

ProductImageGallery.propTypes = {
  product: PropTypes.object
};

export default ProductImageGallery;
