// Marine Drive, as a line: the sea on the left, six lanes, houses on the right. The curve and the widths are estimates, not a survey.
// s: metres past the start. o: metres to the right of the middle of our own carriageway. x east, z south, far from London's own places so that none of its sounds are near.
export const HALF = 5.2, LANES = [-3.75, -1.25, 1.25, 3.75], BACK = [10.6, 14, 17.4]; // three lanes are painted, but traffic runs in four loose streams, so there is no clear line to ride between them; and the lanes coming the other way
export const EDGE = { sea: -13.2, wall: -12.4, kerb: -5.4, median: 5.4, far: 8.4, kerb2: 19.6, houses: 27 }, KERB = .16, SEA = -3.4;
export const FINISH = 1000, SIGNALS = [310, 690], STOPS = [205, 560, 890];
const S0 = -320, N = 2600; export { S0, N };
export const X = new Float64Array(N), Z = new Float64Array(N), DX = new Float64Array(N), DZ = new Float64Array(N);
{ let x = 12000, z = 12000; for (let i = 0; i < N; i++) { const s = i + S0, h = .12 - .00042 * s - (s > 900 ? (s - 900) ** 2 * 1.6e-7 : 0); DX[i] = Math.sin(h); DZ[i] = -Math.cos(h); X[i] = x; Z[i] = z; x += DX[i]; z += DZ[i]; } }
export function at(s, o = 0, out = {}) { const f = Math.max(0, Math.min(N - 1.001, s - S0)), i = Math.floor(f), t = f - i, m = A => A[i] + (A[i + 1] - A[i]) * t; out.dx = m(DX); out.dz = m(DZ); out.x = m(X) - out.dz * o; out.z = m(Z) + out.dx * o; out.yaw = Math.atan2(out.dx, -out.dz); return out; }
let last = 0;
export function locate(x, z, out = {}) { // the line never doubles back, so walking from the last place finds the nearest
  let i = last, d = 0; for (let k = 0; k < 60; k++) { d = (x - X[i]) * DX[i] + (z - Z[i]) * DZ[i]; const j = Math.max(0, Math.min(N - 2, i + Math.round(d))); if (j === i) break; i = j; } last = i;
  d = (x - X[i]) * DX[i] + (z - Z[i]) * DZ[i]; out.s = i + S0 + d; out.o = (x - X[i]) * -DZ[i] + (z - Z[i]) * DX[i]; out.dx = DX[i]; out.dz = DZ[i]; out.d = Math.abs(out.o); out.x = X[i] + DX[i] * d; out.z = Z[i] + DZ[i] * d; return out;
}
