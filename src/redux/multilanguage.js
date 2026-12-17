import { connect } from "react-redux";

/*
 * In-app replacement for the unmaintained `redux-multilanguage` package (same API).
 * The package shipped a CommonJS bundle that `require`s react-redux, which resolves to
 * react-redux 9's `.cjs` build - a file type the react-scripts 5 webpack setup does not
 * treat as JavaScript.
 */

export const CHANGE_LANGUAGE = "redux-multilanguage/CHANGE_LANGUAGE";
export const LOAD_LANGUAGES = "redux-multilanguage/LOAD_LANGUAGES";

export const changeLanguage = languageCode => ({ type: CHANGE_LANGUAGE, languageCode });

export const loadLanguages = ({ languages }) => ({ type: LOAD_LANGUAGES, languages });

const initialState = {
  currentLanguageCode: "en",
  languages: {
    en: {}
  }
};

export function multilanguageReducer(state = initialState, action) {
  switch (action.type) {
    case LOAD_LANGUAGES:
      return { ...state, languages: { ...state.languages, ...action.languages } };
    case CHANGE_LANGUAGE:
      return { ...state, currentLanguageCode: action.languageCode };
    default:
      return state;
  }
}

export const createMultilanguageReducer = overrides => (state = { ...initialState, ...overrides }, action) =>
  multilanguageReducer(state, action);

// HOC: injects `strings` (translations of the current language) and `currentLanguageCode`.
export const multilanguage = WrappedComponent =>
  connect(state => ({
    currentLanguageCode: state.multilanguage.currentLanguageCode,
    strings: state.multilanguage.languages[state.multilanguage.currentLanguageCode]
  }))(WrappedComponent);
