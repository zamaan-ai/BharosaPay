/** Join truthy class names. Keeps conditional Tailwind classes readable. */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

export default cn;