import { connect } from "react-redux";

// Local replacement for the unmaintained `redux-multilanguage` package.
// Action types and state shape are unchanged, so persisted state stays valid.
const CHANGE_LANGUAGE = "redux-multilanguage/CHANGE_LANGUAGE";
const LOAD_LANGUAGES = "redux-multilanguage/LOAD_LANGUAGES";

export const changeLanguage = languageCode => ({ type: CHANGE_LANGUAGE, languageCode });
export const loadLanguages = ({ languages }) => ({ type: LOAD_LANGUAGES, languages });

export const createMultilanguageReducer = initial => (
  state = { currentLanguageCode: "en", languages: { en: {} }, ...initial },
  action
) => {
  switch (action.type) {
    case LOAD_LANGUAGES:
      return { ...state, languages: { ...state.languages, ...action.languages } };
    case CHANGE_LANGUAGE:
      return { ...state, currentLanguageCode: action.languageCode };
    default:
      return state;
  }
};

/** Higher-order component that injects `strings`, `currentLanguageCode` and `dispatch`. */
export const multilanguage = WrappedComponent =>
  connect(({ multilanguage: { currentLanguageCode, languages } }) => ({
    currentLanguageCode,
    strings: languages[currentLanguageCode]
  }))(WrappedComponent);
