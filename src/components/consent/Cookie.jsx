// import PropTypes from "prop-types";
import React, { useState } from "react";
import Cookies from "universal-cookie";
import { connect } from "react-redux";
// import { multilanguage, loadLanguages } from "redux-multilanguage";
import { multilanguage } from "redux-multilanguage";

// Same cookie name/value react-cookie-consent used, so earlier consents persist.
const CONSENT_COOKIE = "CookieConsent";
const CONSENT_MAX_AGE = 365 * 24 * 60 * 60;

const barStyle = {
    alignItems: "baseline",
    background: "#2B373B",
    color: "white",
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "space-between",
    left: "0",
    position: "fixed",
    width: "100%",
    zIndex: "999",
    bottom: "0"
};
const contentStyle = { flex: "1 0 300px", margin: "15px" };
const buttonStyle = {
    background: "#4e503b",
    border: "0",
    borderRadius: "0px",
    boxShadow: "none",
    color: "#fff",
    cursor: "pointer",
    flex: "0 0 auto",
    fontSize: "14px",
    margin: "15px",
    padding: "10px 30px"
};

const Cookie = ({ strings }) => {
    const [visible, setVisible] = useState(
        () => new Cookies().get(CONSENT_COOKIE) === undefined
    );

    const accept = () => {
        new Cookies().set(CONSENT_COOKIE, "true", { path: "/", maxAge: CONSENT_MAX_AGE, sameSite: "lax" });
        setVisible(false);
    };

    if (!visible) {
        return null;
    }
    return (
        <div className="CookieConsent" style={barStyle}>
            <div style={contentStyle}>{strings["Cookie Consent"]}</div>
            <button type="button" style={buttonStyle} onClick={accept}>
                {strings["Accept"]}
            </button>
        </div>
    );
};

const mapStateToProps = state => {
    return {
        currentLanguageCode: state.multilanguage.currentLanguageCode,
    };
};

const mapDispatchToProps = dispatch => {
    return {

    };
};

export default connect(mapStateToProps, mapDispatchToProps)(multilanguage(Cookie));
