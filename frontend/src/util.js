export const money = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(Number(n) || 0);

export const errorOf = (e) => e?.response?.data?.message || 'Something went wrong. Please try again.';
