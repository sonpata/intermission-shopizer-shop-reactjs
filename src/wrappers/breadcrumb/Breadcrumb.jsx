import React, { Fragment } from "react";
import { NavLink } from "react-router";

/** items: [{ to, label, onClick }], shown shortest path first; the last one is not a link. */
const Breadcrumb = ({ items }) => {
  const sorted = [...new Map(items.map(item => [item.to, item])).values()].sort(
    (a, b) => a.to.length - b.to.length
  );

  return (
    <div className="breadcrumb-area pt-35 pb-35 bg-gray-3">
      <div className="container">
        <div className="breadcrumb-content text-center">
          <span>
            {sorted.map(({ to, label, onClick }, i) => (
              <Fragment key={to}>
                {i < sorted.length - 1 ? (
                  <span>
                    <NavLink to={to} onClick={onClick}>{label}</NavLink>
                    <span>/</span>
                  </span>
                ) : (
                  <span>{label}</span>
                )}
              </Fragment>
            ))}
          </span>
        </div>
      </div>
    </div>
  );
};

export default Breadcrumb;
