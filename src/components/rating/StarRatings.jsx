import React, { useState } from "react";

const STAR = "M25 2l6.9 14.6 16.1 2-11.8 11 3 15.9L25 37.7 10.8 45.5l3-15.9L2 18.6l16.1-2z";
const EMPTY = "rgb(203, 211, 227)";

// Replaces `react-star-ratings`, which does not work on React 19. Read-only unless `changeRating` is given.
const StarRatings = ({
  rating = 0,
  numberOfStars = 5,
  starRatedColor = "#ffa900",
  starHoverColor = starRatedColor,
  starDimension = "17px",
  starSpacing = "1px",
  changeRating
}) => {
  const [hovered, setHovered] = useState(0);

  return (
    <div
      role="img"
      aria-label={`Rated ${rating || 0} out of ${numberOfStars}`}
      style={{ display: "inline-block" }}
      onMouseLeave={() => setHovered(0)}
    >
      {Array.from({ length: numberOfStars }, (_, i) => {
        const value = i + 1;
        const fill = Math.max(0, Math.min(1, (hovered || rating || 0) - i));
        const star = (
          <span style={{ position: "relative", display: "inline-block", width: starDimension, height: starDimension }}>
            {[[EMPTY, 1], [hovered ? starHoverColor : starRatedColor, fill]].map(([color, part], layer) => (
              <span key={layer} style={{ position: "absolute", top: 0, left: 0, width: `${part * 100}%`, overflow: "hidden" }}>
                <svg viewBox="0 0 50 50" width={starDimension} height={starDimension} style={{ display: "block" }}>
                  <path d={STAR} fill={color} />
                </svg>
              </span>
            ))}
          </span>
        );
        const style = { display: "inline-block", padding: `0 ${starSpacing}`, verticalAlign: "middle" };

        return changeRating ? (
          <button
            key={value}
            type="button"
            aria-label={`${value} of ${numberOfStars} stars`}
            style={{ ...style, border: 0, background: "none", cursor: "pointer" }}
            onMouseEnter={() => setHovered(value)}
            onClick={() => changeRating(value)}
          >
            {star}
          </button>
        ) : (
          <span key={value} style={style}>{star}</span>
        );
      })}
    </div>
  );
};

export default StarRatings;
