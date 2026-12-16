import PropTypes from "prop-types";
import React, { useId, useState } from "react";

const STAR_PATH = "m25,1 6,17h18l-14,11 5,17-15-10-15,10 5-17-14-11h18z";

/**
 * Row of stars showing `rating` (fractions are drawn as partially filled
 * stars). Pass `changeRating` to make the stars selectable.
 */
const StarRatings = ({
  rating = 0,
  numberOfStars = 5,
  starRatedColor = "rgb(109, 122, 130)",
  starEmptyColor = "rgb(203, 211, 227)",
  starHoverColor = "rgb(230, 67, 47)",
  starDimension = "50px",
  starSpacing = "7px",
  changeRating,
  name
}) => {
  const [hoveredStar, setHoveredStar] = useState(0);
  const gradientId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const isSelectable = typeof changeRating === "function";

  return (
    <div
      className="star-ratings"
      title={`${rating} Stars`}
      style={{ position: "relative", boxSizing: "border-box", display: "inline-block" }}
    >
      {Array.from({ length: numberOfStars }, (_, index) => {
        const value = index + 1;
        const isHovered = hoveredStar >= value;
        // share of this star that is filled, between 0 and 1
        const filled = hoveredStar
          ? Number(isHovered)
          : Math.min(Math.max(rating - index, 0), 1);
        const color = isHovered ? starHoverColor : starRatedColor;
        const id = `${gradientId}-${index}`;

        return (
          <div
            key={value}
            className="star-container"
            style={{
              position: "relative",
              display: "inline-block",
              verticalAlign: "middle",
              paddingLeft: index === 0 ? undefined : starSpacing,
              paddingRight: value === numberOfStars ? undefined : starSpacing,
              cursor: isSelectable ? "pointer" : undefined
            }}
            onMouseEnter={isSelectable ? () => setHoveredStar(value) : undefined}
            onMouseLeave={isSelectable ? () => setHoveredStar(0) : undefined}
            onClick={isSelectable ? () => changeRating(value, name) : undefined}
          >
            <svg
              viewBox="0 0 51 48"
              className="widget-svg"
              style={{ width: starDimension, height: starDimension }}
            >
              <defs>
                <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset={`${filled * 100}%`} stopColor={color} />
                  <stop offset={`${filled * 100}%`} stopColor={starEmptyColor} />
                </linearGradient>
              </defs>
              <path className="star" fill={`url(#${id})`} d={STAR_PATH} />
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
  starRatedColor: PropTypes.string,
  starEmptyColor: PropTypes.string,
  starHoverColor: PropTypes.string,
  starDimension: PropTypes.string,
  starSpacing: PropTypes.string,
  changeRating: PropTypes.func,
  name: PropTypes.string
};

export default StarRatings;
