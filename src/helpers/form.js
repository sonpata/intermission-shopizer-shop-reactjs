/**
 * Adds a change handler to a react-hook-form field registration.
 * The handler runs after react-hook-form has processed and validated the
 * change, so errors it sets with setError() are not overwritten.
 *
 *   <input {...withChange(register("zip", rules), (e) => lookup(e))} />
 */
export const withChange = (field, handler) => ({
  ...field,
  onChange: async (event) => {
    await field.onChange(event);
    handler(event);
  }
});
