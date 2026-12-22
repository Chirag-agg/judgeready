import fs from 'node:fs';

const { pharmacies } = JSON.parse(fs.readFileSync(new URL('./data/pharmacies.json', import.meta.url), 'utf8'));
const isOpen = (p, hour) => (p.opens < p.closes ? hour >= p.opens && hour < p.closes : hour >= p.opens || hour < p.closes);

export const search = (medicine, hour) => pharmacies
  .filter((p) => medicine && p.stock.includes(medicine.trim().toLowerCase()) && isOpen(p, hour))
  .sort((a, b) => a.km - b.km);
