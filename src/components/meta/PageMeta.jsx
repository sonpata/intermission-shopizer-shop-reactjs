import React from "react";

// React 19 hoists <title> and <meta> into <head> natively.
const PageMeta = ({ title, description }) => (
  <>
    <title>{title || ""}</title>
    {description !== undefined && <meta name="description" content={description || ""} />}
  </>
);

export default PageMeta;
