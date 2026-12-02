export const money = (value: number | null) => (value === null ? 'n/a' : `$${value.toFixed(2)}`);
