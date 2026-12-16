import ReactPaginateModule from "react-paginate";

// react-paginate ships a UMD bundle only; depending on the bundler's CommonJS
// interop the component is either the default import or its `default` property
const ReactPaginate = ReactPaginateModule.default ?? ReactPaginateModule;

export default ReactPaginate;
