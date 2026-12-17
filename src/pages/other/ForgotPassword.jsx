import PropTypes from "prop-types";
import React, { Fragment } from "react";
import PageMeta from "../../components/meta/PageMeta";
import { Link } from "react-router";
import Tab from "react-bootstrap/Tab";
import Nav from "react-bootstrap/Nav";
import Layout from "../../layouts/Layout";
import Breadcrumb from "../../wrappers/breadcrumb/Breadcrumb";
import { useForm } from "react-hook-form";
import { addToast } from "../../util/toast";
import WebService from '../../util/webService';
import constant from '../../util/constant';
import { setLoader } from "../../redux/actions/loaderActions";
import { connect } from "react-redux";
import { multilanguage } from "../../util/multilanguage";
const forgotForm = {
    username: {
        name: "username",
        validate: {
            required: {
                value: true,
                message: "Email is required"
            },
            pattern: {
                value: /^([\w.%+-]+)@([\w-]+\.)+([\w]{2,})$/i,
                message: 'Please entered the valid email id'
            }
        }
    },
};

const ForgotPassword = ({ merchant, strings, props, location, setLoader, defaultStore }) => {
    // const { pathname } = location;
    // const navigate = useNavigate();
    const { register, handleSubmit, formState: { errors }, reset } = useForm({
        mode: "onChange",
        defaultValues: { username: "" },
        criteriaMode: "all"
    });
    const onSubmit = async (data) => {
        setLoader(true)
        try {
            let action = constant.ACTION.CUSTOMER + constant.ACTION.PASSWORD + constant.ACTION.RESET + constant.ACTION.REQUEST;
            let param = { "username": data.username }
            await WebService.post(action, param);
            // if (response) {
            reset()
            addToast("A Reset password link has been sent to the email address please check email.", { appearance: "success", autoDismiss: true });
            // }
            setLoader(false)
        } catch (error) {
            addToast("Customer is not found", { appearance: "error", autoDismiss: true });
            setLoader(false)
        }
    }
    return (
        <Fragment>
            <PageMeta title={`${merchant.name || ""} | ${strings["Forgot Password"]}`} />
            <Layout headerContainerClass="container-fluid"
                headerPaddingClass="header-padding-2"
                headerTop="visible">
                {/* breadcrumb */}
                <Breadcrumb items={[
                  { to: "/", label: strings["Home"] },
                  { to: "/login", label: strings["Forgot Password"] }
                ]} />
                <div className="login-register-area pt-100 pb-100">
                    <div className="container">
                        <div className="row">
                            <div className="col-lg-7 col-md-12 ms-auto me-auto">
                                <div className="login-register-wrapper">
                                    <Tab.Container defaultActiveKey={'forgot-password'}>
                                        <Nav variant="pills" className="login-register-tab-list">
                                            <Nav.Item>
                                                <Nav.Link eventKey="forgot-password">
                                                    <h4>{strings["Forgot Password"]}</h4>
                                                </Nav.Link>
                                            </Nav.Item>
                                        </Nav>
                                        <Tab.Content>
                                            <Tab.Pane eventKey="forgot-password">
                                                <div className="login-form-container">
                                                    <div className="login-register-form">
                                                        <form onSubmit={handleSubmit(onSubmit)} >
                                                            <p>{strings["Forgot Password Note"]}</p>
                                                            <div className="login-input">
                                                                <input
                                                                    type="text"
 placeholder={strings["Email address"]}
                                                                    {...register(forgotForm.username.name, forgotForm.username.validate)}
                                                                />

                                                                {errors[forgotForm.username.name] && <p className="error-msg">{errors[forgotForm.username.name].message}</p>}
                                                            </div>
                                                            <div className="button-box">
                                                                <div className="login-toggle-btn">
                                                                    {/* <input type="checkbox" /> */}
                                                                    <label className="ml-30"></label>
                                                                    <Link to={"/login"}>
                                                                        {strings["Go to login"]}
                                                                    </Link>
                                                                </div>
                                                                <button type="submit">
                                                                    <span>{strings["Reset Password"]}</span>
                                                                </button>
                                                            </div>
                                                        </form>
                                                    </div>
                                                </div>
                                            </Tab.Pane>
                                        </Tab.Content>
                                    </Tab.Container>


                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </Layout>
        </Fragment >
    );
};

ForgotPassword.propTypes = {
    location: PropTypes.object
};

const mapStateToProps = (state) => {
    return {
        defaultStore: state.merchantData.defaultStore,
        merchant: state.merchantData.merchant
    };
};
const mapDispatchToProps = dispatch => {
    return {
        setLoader: (value) => {
            dispatch(setLoader(value));
        }
    };
};


export default connect(mapStateToProps, mapDispatchToProps)(multilanguage(ForgotPassword));
            // export default LoginRegister;
