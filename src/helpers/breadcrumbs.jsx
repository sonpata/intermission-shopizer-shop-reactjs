import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState
} from "react";

const ItemsContext = createContext([]);
const RegistryContext = createContext(null);

/**
 * Collects the breadcrumb items declared anywhere below it (BreadcrumbsItem)
 * and makes them available to the Breadcrumbs trail.
 */
export const BreadcrumbsProvider = ({ children }) => {
  const [items, setItems] = useState({});

  const setItem = useCallback((id, item) => {
    setItems((current) => ({ ...current, [id]: item }));
  }, []);

  const removeItem = useCallback((id) => {
    setItems((current) => {
      const { [id]: removed, ...rest } = current;
      return rest;
    });
  }, []);

  const registry = useMemo(() => ({ setItem, removeItem }), [setItem, removeItem]);

  // shortest path first, e.g. "/" > "/category" > "/category/shoes"
  const sortedItems = useMemo(
    () =>
      // one entry per target; a later declaration replaces an earlier one
      Array.from(
        new Map(
          Object.entries(items).map(([id, item]) => [item.to, { id, ...item }])
        ).values()
      ).sort((a, b) => a.to.length - b.to.length),
    [items]
  );

  return (
    <RegistryContext.Provider value={registry}>
      <ItemsContext.Provider value={sortedItems}>{children}</ItemsContext.Provider>
    </RegistryContext.Provider>
  );
};

/**
 * Declares one entry of the breadcrumb trail. Renders nothing itself.
 */
export const BreadcrumbsItem = ({ to, children, ...props }) => {
  const id = useId();
  const registry = useContext(RegistryContext);

  useEffect(() => {
    registry.setItem(id, { to, children, props });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [registry, id, to, children]);

  useEffect(() => () => registry.removeItem(id), [registry, id]);

  return null;
};

/**
 * Renders the collected trail: every entry as `item` (a link component),
 * the last one as `finalItem`.
 */
export const Breadcrumbs = ({
  item: Item = "a",
  finalItem: FinalItem = Item,
  separator = null
}) => {
  const items = useContext(ItemsContext);

  // the span nesting is what the theme's breadcrumb styles target
  return (
    <span>
      {items.map(({ id, to, children, props }, index) =>
        index === items.length - 1 ? (
          <FinalItem key={id}>{children}</FinalItem>
        ) : (
          <span key={id}>
            <Item to={to} {...props}>
              {children}
            </Item>
            {separator}
          </span>
        )
      )}
    </span>
  );
};
