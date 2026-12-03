export const money = (value: number | null) => (value === null ? 'n/a' : `$${value.toFixed(2)}`);
export const label = (value: string) => value[0].toUpperCase() + value.slice(1).replaceAll('_', ' ');
