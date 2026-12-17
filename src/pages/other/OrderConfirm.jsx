import PropTypes from "prop-types";
import React, { Fragment } from "react";
import { Link } from "react-router";
import PageMeta from "../../components/meta/PageMeta";
import Layout from "../../layouts/Layout";
import Breadcrumb from "../../wrappers/breadcrumb/Breadcrumb";
import { connect } from "react-redux";
import { multilanguage } from "../../util/multilanguage";
import { getLocalData } from "../../util/helper";
const OrderConfirm = ({ location, orderID, strings, merchant }) => {
  const { pathname } = location;

  return (
    <Fragment>
      <PageMeta title={`${merchant.name || ""} | ${strings["Order Confirm"]}`} />
      <Layout headerContainerClass="container-fluid"
        headerPaddingClass="header-padding-2"
        headerTop="visible">
        {/* breadcrumb */}
        <Breadcrumb items={[
          { to: "/", label: strings["Home"] },
          { to: pathname, label: strings["Order Confirm"] }
        ]} />
        <div className="error-area pt-40 pb-100">
          <div className="container">
            <div className="row justify-content-center">
              <div className="col-xl-7 col-lg-8 text-center">
                <div className="error">
                  <h3>{strings["Order Completed"]}</h3>
                  <h2>{strings["Thank you for ordering from importa"]}</h2>
                  <p>
                    {strings["Your order id is"]} <b>{orderID}</b> <br />{strings["An email with you order details has been sent to"]} {getLocalData('order-email')}
                  </p>
                  <p>
                    {strings["Feedback"]}
                  </p>
                  <Link to={"/"} className="error-btn">
                    {strings["Shop Now"]}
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

OrderConfirm.propTypes = {
  location: PropTypes.object
};

const mapStateToProps = state => {
  return {
    orderID: state.cartData.orderID,
    merchant: state.merchantData.merchant
  };
};
export default connect(mapStateToProps, null)(multilanguage(OrderConfirm));
// export default OrderConfirm;
