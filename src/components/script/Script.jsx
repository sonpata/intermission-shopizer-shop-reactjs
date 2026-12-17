import { useScript } from "../../helpers/useScript";

// Component form of `useScript`: its effect runs once the sibling inputs are in the DOM.
const Script = ({ url, onLoad }) => {
  useScript(url, onLoad);
  return null;
};

export default Script;
