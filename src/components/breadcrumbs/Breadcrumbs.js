import React, {
  createContext,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useState
} from "react";

/*
 * Minimal replacement for react-breadcrumbs-dynamic (which relied on the legacy context
 * API removed in React 19). Pages declare <BreadcrumbsItem to="...">label</BreadcrumbsItem>
 * anywhere in their tree; <Breadcrumbs /> renders them, ordered by the length of `to`
 * (the same ordering the previous library used). Items sharing a `to` are de-duplicated.
 */

const ItemsContext = createContext([]);
const RegistryContext = createContext(null);

export const BreadcrumbsProvider = ({ children }) => {
  const [items, setItems] = useState({});

  const register = useCallback((id, item) => {
    setItems(prev => ({ ...prev, [id]: item }));
  }, []);

  const unregister = useCallback(id => {
    setItems(prev => {
      const { [id]: _removed, ...rest } = prev;
      return rest;
    });
  }, []);

  const registry = useMemo(() => ({ register, unregister }), [register, unregister]);

  const sorted = useMemo(() => {
    const byPath = new Map();
    Object.values(items).forEach(item => byPath.set(item.to, item));
    return [...byPath.values()].sort((a, b) => a.to.length - b.to.length);
  }, [items]);

  return (
    <RegistryContext.Provider value={registry}>
      <ItemsContext.Provider value={sorted}>{children}</ItemsContext.Provider>
    </RegistryContext.Provider>
  );
};

export const BreadcrumbsItem = ({ to, children, ...rest }) => {
  const registry = useContext(RegistryContext);
  const id = useId();

  useLayoutEffect(() => {
    if (!registry) return undefined;
    registry.register(id, { to: to || "", children, ...rest });
    return () => registry.unregister(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [registry, id, to, children, rest.onClick]);

  return null;
};

export const Breadcrumbs = ({ separator, item: Item = "a", finalItem: FinalItem = Item }) => {
  const items = useContext(ItemsContext);

  const renderItem = (Component, { to, ...props }, key) =>
    typeof Component === "string" ? (
      // plain DOM elements get an href only when they are links
      <Component key={key} {...(Component === "a" ? { href: to } : {})} {...props} />
    ) : (
      <Component key={key} to={to} {...props} />
    );

  return (
    <span>
      {items.map((item, i) =>
        i + 1 < items.length ? (
          <span key={i}>
            {renderItem(Item, item)}
            {separator}
          </span>
        ) : (
          renderItem(FinalItem, item, i)
        )
      )}
    </span>
  );
};
