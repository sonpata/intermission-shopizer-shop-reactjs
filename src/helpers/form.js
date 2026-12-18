// Combines react-hook-form's register() props with an extra onChange handler,
// so both run: the form keeps tracking values, and the component's own handler still fires.
export const registerWith = (registration, handler) => ({
  ...registration,
  onChange: (event) => {
    registration.onChange(event);
    if (handler) handler(event);
  },
});
