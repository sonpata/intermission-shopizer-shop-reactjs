import PropTypes from "prop-types";
import React, { useId, useState } from "react";

/*
 * Drop-in replacement for the unmaintained `react-star-ratings` package (same props as used
 * in this app). That package depends on its own copy of React 16, whose elements React 19
 * refuses to render.
 */
const STAR_PATH = "m25,1 6,17h18l-14,11 5,17-15-10-15,10 5-17-14-11h18z";

const StarRatings = ({
  rating = 0,
  numberOfStars = 5,
  changeRating,
  starRatedColor = "rgb(109, 122, 130)",
  starEmptyColor = "rgb(203, 211, 227)",
  starHoverColor = "rgb(230, 67, 47)",
  starDimension = "50px",
  starSpacing = "7px",
  name
}) => {
  const id = useId();
  const [hovered, setHovered] = useState(0);
  const value = Number(rating) || 0;

  return (
    <div
      className="star-ratings"
      title={`${value} Stars`}
      style={{ position: "relative", boxSizing: "border-box", display: "inline-block" }}
      onMouseLeave={changeRating ? () => setHovered(0) : undefined}
    >
      {Array.from({ length: numberOfStars }, (_, i) => {
        const star = i + 1;
        // share of this star that is filled: 0..1 (partial for fractional ratings)
        const fraction = Math.min(Math.max(value - i, 0), 1);
        const fill = hovered
          ? star <= hovered ? starHoverColor : starEmptyColor
          : fraction === 1 ? starRatedColor
          : fraction === 0 ? starEmptyColor
          : `url(#${CSS.escape(id + star)})`;
        return (
          <div
            key={star}
            className="star-container"
            style={{
              position: "relative",
              display: "inline-block",
              verticalAlign: "middle",
              paddingLeft: i === 0 ? undefined : starSpacing,
              paddingRight: star === numberOfStars ? undefined : starSpacing,
              cursor: changeRating ? "pointer" : undefined
            }}
            onMouseEnter={changeRating ? () => setHovered(star) : undefined}
            onClick={changeRating ? () => changeRating(star, name) : undefined}
          >
            <svg
              viewBox="0 0 51 48"
              className="widget-svg"
              style={{
                width: starDimension,
                height: starDimension,
                transition: "transform .2s ease-in-out",
                transform: hovered === star ? "scale(1.1)" : undefined
              }}
            >
              {fraction > 0 && fraction < 1 && (
                <defs>
                  <linearGradient id={id + star} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset={`${fraction * 100}%`} style={{ stopColor: starRatedColor }} />
                    <stop offset={`${fraction * 100}%`} style={{ stopColor: starEmptyColor }} />
                  </linearGradient>
                </defs>
              )}
              <path className="star" d={STAR_PATH} style={{ fill, transition: "fill .2s ease-in-out" }} />
            </svg>
          </div>
        );
      })}
    </div>
  );
};

StarRatings.propTypes = {
  rating: PropTypes.number,
  numberOfStars: PropTypes.number,
  changeRating: PropTypes.func,
  starRatedColor: PropTypes.string,
  starEmptyColor: PropTypes.string,
  starHoverColor: PropTypes.string,
  starDimension: PropTypes.string,
  starSpacing: PropTypes.string,
  name: PropTypes.string
};

export default StarRatings;
