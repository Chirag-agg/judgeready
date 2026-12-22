// Loaded into Node programs by try-app.mjs. Blocks outgoing connections, and can move today's date forward.
// TRY_OFFLINE=1 lets this computer talk to itself (a local database or backend). TRY_OFFLINE=all blocks that too.
import net from 'node:net';

if (process.env.TRY_OFFLINE) {
  const connect = net.Socket.prototype.connect;
  net.Socket.prototype.connect = function (...args) {
    const options = Array.isArray(args[0]) ? args[0][0] : args[0];
    if (options?.path && !options.host) return connect.apply(this, args); // pipes inside this computer
    const host = typeof options === 'object' ? options.host || 'localhost' : typeof args[1] === 'string' ? args[1] : 'localhost';
    if (process.env.TRY_OFFLINE !== 'all' && /^(localhost|127\.\d+\.\d+\.\d+|::1|\[::1\])$/i.test(host)) return connect.apply(this, args);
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
