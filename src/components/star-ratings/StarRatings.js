import React, { useId, useState } from "react";
import PropTypes from "prop-types";

// Local replacement for react-star-ratings (its published build renders
// pre-React-19 elements and crashes on React 19). Same props and markup for
// the subset the shop uses.
const ICON_PATH = "m25,1 6,17h18l-14,11 5,17-15-10-15,10 5-17-14-11h18z";
const ICON_VIEWBOX = "0 0 51 48";

const StarRatings = ({
  rating = 0,
  numberOfStars = 5,
  changeRating = null,
  starHoverColor = "rgb(230, 67, 47)",
  starRatedColor = "rgb(109, 122, 130)",
  starEmptyColor = "rgb(203, 211, 227)",
  starDimension = "50px",
  starSpacing = "7px",
  name
}) => {
  const [hovered, setHovered] = useState(-Infinity);
  const fillId = "starGrad" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const value = Number(rating) || 0;

  const fraction = Number.isInteger(value) ? "0%" : value.toFixed(2).split(".")[1].slice(0, 2) + "%";
  const current = hovered > 0 ? hovered : value;
  const shown = Number.isInteger(current) ? String(current) : parseFloat(current.toFixed(2)).toString();
  const title = shown + " " + (shown === "1" ? "Star" : "Stars");
  const stopStyle = color => ({ stopColor: color, stopOpacity: "1" });

  return (
    <div className="star-ratings" title={title} style={{ position: "relative", boxSizing: "border-box", display: "inline-block" }}>
      <svg className="star-grad" style={{ position: "absolute", zIndex: "0", width: "0", height: "0", visibility: "hidden" }}>
        <defs>
          <linearGradient id={fillId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" className="stop-color-first" style={stopStyle(starRatedColor)} />
            <stop offset={fraction} className="stop-color-first" style={stopStyle(starRatedColor)} />
            <stop offset={fraction} className="stop-color-final" style={stopStyle(starEmptyColor)} />
            <stop offset="100%" className="stop-color-final" style={stopStyle(starEmptyColor)} />
          </linearGradient>
        </defs>
      </svg>
      {Array.from({ length: numberOfStars }, (_, index) => {
        const star = index + 1;
        const isStarred = star <= value;
        const isPartial = star > value && star - 1 < value;
        const hoverMode = hovered > 0;
        const isHovered = star <= hovered;
        const isCurrentHovered = star === hovered;
        let fill;
        if (hoverMode) fill = isHovered ? starHoverColor : starEmptyColor;
        else if (isPartial) fill = "url('#" + fillId + "')";
        else fill = isStarred ? starRatedColor : starEmptyColor;
        return (
          <div
            key={star}
            className="star-container"
            style={{
              position: "relative",
              display: "inline-block",
              verticalAlign: "middle",
              paddingLeft: star === 1 ? undefined : starSpacing,
              paddingRight: star === numberOfStars ? undefined : starSpacing,
              cursor: changeRating ? "pointer" : undefined
            }}
            onMouseEnter={changeRating ? () => setHovered(star) : undefined}
            onMouseLeave={changeRating ? () => setHovered(-Infinity) : undefined}
            onClick={changeRating ? () => changeRating(star, name) : undefined}
          >
            <svg
              viewBox={ICON_VIEWBOX}
              className={["widget-svg", isPartial && "multi-widget-selected", isHovered && "hovered", isCurrentHovered && "current-hovered"].filter(Boolean).join(" ")}
              style={{
                width: starDimension,
                height: starDimension,
                transition: "transform .2s ease-in-out",
                transform: isCurrentHovered ? "scale(1.1)" : undefined
              }}
            >
              <path className="star" style={{ fill, transition: "fill .2s ease-in-out" }} d={ICON_PATH} />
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
  starHoverColor: PropTypes.string,
  starRatedColor: PropTypes.string,
  starEmptyColor: PropTypes.string,
  starDimension: PropTypes.string,
  starSpacing: PropTypes.string,
  name: PropTypes.string
};

export default StarRatings;
