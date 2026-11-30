/** Turn API validation details into an object keyed by field name. */
export function toFieldErrors(details = []) {
  return details.reduce((fieldErrors, detail) => {
    if (detail?.field) {
      fieldErrors[detail.field] = detail.message;
    }
    return fieldErrors;
  }, {});
}

export default toFieldErrors;