import { connect } from "react-redux";

// Action types and state shape are kept from the former redux-multilanguage
// package, so translations state persisted in localStorage stays valid.
export const CHANGE_LANGUAGE = "redux-multilanguage/CHANGE_LANGUAGE";
export const LOAD_LANGUAGES = "redux-multilanguage/LOAD_LANGUAGES";

export const changeLanguage = (languageCode) => ({
  type: CHANGE_LANGUAGE,
  languageCode
});

export const loadLanguages = ({ languages }) => ({
  type: LOAD_LANGUAGES,
  languages
});

const defaultState = {
  currentLanguageCode: "en",
  languages: {
    en: {}
  }
};

export const createMultilanguageReducer = (initialState) => (
  state = { ...defaultState, ...initialState },
  action
) => {
  switch (action.type) {
    case LOAD_LANGUAGES:
      return {
        ...state,
        languages: { ...state.languages, ...action.languages }
      };
    case CHANGE_LANGUAGE:
      return { ...state, currentLanguageCode: action.languageCode };
    default:
      return state;
  }
};

/**
 * Higher-order component that passes `strings` (the translations of the
 * current language) and `currentLanguageCode` to the wrapped component.
 */
export const multilanguage = (WrappedComponent) =>
  connect((state) => {
    const { currentLanguageCode, languages } = state.multilanguage;
    return {
      currentLanguageCode,
      strings: languages[currentLanguageCode]
    };
  })(WrappedComponent);
