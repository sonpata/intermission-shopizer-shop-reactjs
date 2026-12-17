import PropTypes from "prop-types";
import React, { Fragment } from "react";
import { Link } from "react-router";
import PageMeta from "../../components/meta/PageMeta";
import Layout from "../../layouts/Layout";
import Breadcrumb from "../../wrappers/breadcrumb/Breadcrumb";
import { multilanguage } from "../../util/multilanguage";
const NotFound = ({ location, strings }) => {
  // const { pathname } = location;

  return (
    <Fragment>
      <PageMeta title={`Importa | ${strings["Page Not Found"]}`} />
      <Layout headerContainerClass="container-fluid"
        headerPaddingClass="header-padding-2"
        headerTop="visible">
        {/* breadcrumb */}
        <Breadcrumb items={[
          { to: "/", label: strings["Home"] },
          { to: "/login", label: strings["Page Not Found"] }
        ]} />
        <div className="error-area pt-40 pb-100">
          <div className="container">
            <div className="row justify-content-center">
              <div className="col-xl-7 col-lg-8 text-center">
                <div className="error">
                  <h1>404</h1>
                  <h2>OPPS! {strings["Page Not Found"]}</h2>
                  <p>
                    {strings["404 Page Note"]}
                  </p>
                  {/* <form className="searchform mb-50"> */}
                  {/* <input
                      type="text"
                      name="search"
                      id="error_search"
                      placeholder="Search..."
                      className="searchform__input"
                    /> */}
                  {/* <button type="submit" className="searchform__submit">
                      <i className="fa fa-search" />
                    </button> */}
                  {/* </form> */}
                  <Link to={"/"} className="error-btn">
                    Back to home page
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    </Fragment>
  );
};

NotFound.propTypes = {
  location: PropTypes.object
};

export default multilanguage(NotFound);
