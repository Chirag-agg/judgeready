// Loaded into Node programs by try-app.mjs. Blocks outgoing connections, and can move today's date forward.
import net from 'node:net';

if (process.env.TRY_OFFLINE) {
  const connect = net.Socket.prototype.connect;
  net.Socket.prototype.connect = function (...args) {
    const options = Array.isArray(args[0]) ? args[0][0] : args[0];
    if (options?.path && !options.host) return connect.apply(this, args); // pipes inside this computer
    process.nextTick(() => this.destroy(Object.assign(new Error('network blocked by try-app'), { code: 'ECONNREFUSED' })));
    return this;
  };
}

const shift = Number(process.env.TRY_DAYS || 0) * 864e5;
if (shift) {
  const Real = Date;
  globalThis.Date = class extends Real {
    constructor(...a) { if (a.length) super(...a); else super(Real.now() + shift); }
    static now() { return Real.now() + shift; }
  };
}
