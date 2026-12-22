import { lateness } from '../lateness.js';

const arrivals = Array.from({ length: 100000 }, (_, i) => ({ route: String(i % 50), due: '08:00', came: `08:${String(i % 60).padStart(2, '0')}` }));
lateness(arrivals); // warm up
const start = performance.now();
lateness(arrivals);
console.log(`100,000 arrivals in ${Math.round(performance.now() - start)} ms`);
