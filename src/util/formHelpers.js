// react-hook-form v7 runs a register() option "onChange" BEFORE it validates the
// field, so a manual setError() made there is wiped by the validation that
// follows. This wrapper runs our handler AFTER react-hook-form has processed the
// change (the order react-hook-form v6 + a separate onChange prop used to give).
export const withOnChange = (registered, handler) => ({
  ...registered,
  onChange: async e => {
    await registered.onChange(e);
    handler(e);
  }
});
