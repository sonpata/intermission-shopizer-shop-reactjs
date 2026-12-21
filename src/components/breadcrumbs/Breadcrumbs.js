import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";

// Small local replacement for the unmaintained react-breadcrumbs-dynamic.
// <BreadcrumbsItem> registers itself (in mount order) and <Breadcrumbs>
// renders whatever is currently registered.
const ItemsContext = createContext([]);
const ActionsContext = createContext(null);

export const BreadcrumbsProvider = ({ children }) => {
  const [items, setItems] = useState([]);

  const actions = useMemo(
    () => ({
      // add the item, or update it in place (keeps its position)
      set: item =>
        setItems(prev =>
          prev.some(i => i.id === item.id)
            ? prev.map(i => (i.id === item.id ? item : i))
            : [...prev, item]
        ),
      remove: id => setItems(prev => prev.filter(i => i.id !== id))
    }),
    []
  );

  return (
    <ActionsContext.Provider value={actions}>
      <ItemsContext.Provider value={items}>{children}</ItemsContext.Provider>
    </ActionsContext.Provider>
  );
};

let nextId = 0;

export const BreadcrumbsItem = ({ children, to, ...rest }) => {
  const actions = useContext(ActionsContext);
  const idRef = useRef(null);
  if (idRef.current === null) idRef.current = ++nextId;
  const id = idRef.current;

  // register / update
  useEffect(() => {
    if (actions) actions.set({ id, to, children, props: rest });
  });

  // unregister on unmount
  useEffect(() => () => actions && actions.remove(id), [actions, id]);

  return null;
};

export const Breadcrumbs = ({
  separator = <span> / </span>,
  item: Item = "a",
  finalItem: FinalItem = "span",
  finalProps = {},
  container: Container = "span",
  containerProps = {},
  hideIfEmpty = false
}) => {
  const items = useContext(ItemsContext);
  if (hideIfEmpty && items.length === 0) return null;
  return (
    <Container {...containerProps}>
      {items.map((it, index) => {
        const isLast = index === items.length - 1;
        const { to, children, props } = it;
        return (
          <React.Fragment key={it.id}>
            {isLast ? (
              <FinalItem {...props} {...finalProps}>
                {children}
              </FinalItem>
            ) : (
              <Item {...props} {...(Item === "a" ? { href: to } : { to })}>
                {children}
              </Item>
            )}
            {!isLast && separator}
          </React.Fragment>
        );
      })}
    </Container>
  );
};
