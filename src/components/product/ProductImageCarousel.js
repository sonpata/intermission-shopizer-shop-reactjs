import PropTypes from "prop-types";
import React, { useEffect } from "react";
import useEmblaCarousel from "embla-carousel-react";

// Large image carousel with a synced thumbnail strip, built on Embla.
// renderSlide(image) returns the markup for one large slide.
const ProductImageCarousel = ({ images = [], renderSlide }) => {
  const [mainRef, mainApi] = useEmblaCarousel({ loop: false });
  const [thumbRef, thumbApi] = useEmblaCarousel({
    containScroll: "trimSnaps",
    dragFree: true,
  });

  // Keep the thumbnail strip scrolled to the image shown in the large carousel.
  useEffect(() => {
    if (!mainApi) return undefined;
    const syncThumbs = () => {
      if (thumbApi) thumbApi.scrollTo(mainApi.selectedScrollSnap());
    };
    mainApi.on("select", syncThumbs);
    return () => {
      mainApi.off("select", syncThumbs);
    };
  }, [mainApi, thumbApi]);

  const showImage = (index) => {
    if (mainApi) mainApi.scrollTo(index);
  };

  return (
    <>
      <div className="product-large-image-wrapper">
        <div className="embla" ref={mainRef}>
          <div className="embla__container">
            {images.map((image, key) => (
              <div key={key} className="embla__slide">
                {renderSlide(image)}
              </div>
            ))}
          </div>
        </div>
      </div>
      {images.length > 1 && (
        <div className="product-small-image-wrapper mt-15">
          <div className="embla" ref={thumbRef}>
            <div className="embla__container embla__container--thumbs">
              {images.map((image, key) => (
                <div key={key} className="embla__slide embla__slide--thumb">
                  <div className="single-image">
                    <img
                      onClick={() => showImage(key)}
                      src={image.imageUrl}
                      className="img-fluid"
                      alt=""
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          {images.length > 4 && (
            <>
              <button
                type="button"
                className="ht-swiper-button-nav ht-carousel-prev"
                onClick={() => thumbApi && thumbApi.scrollPrev()}
              >
                <i className="pe-7s-angle-left" />
              </button>
              <button
                type="button"
                className="ht-swiper-button-nav ht-carousel-next"
                onClick={() => thumbApi && thumbApi.scrollNext()}
              >
                <i className="pe-7s-angle-right" />
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
};

ProductImageCarousel.propTypes = {
  images: PropTypes.array,
  renderSlide: PropTypes.func.isRequired,
};

export default ProductImageCarousel;
