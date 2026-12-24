// A wedge-shaped stone at the middle of a window head. y = 0 is the top of the opening.
export const meta = { id: 'keystone', name: 'Keystone', size: { w: .24, h: .42, d: .09 } };
export function build(k, detail, { w, h, d }) { const a = w * .36, b = w * .56; return { trim: k.put(k.plate([[-a, 0], [a, 0], [b, h], [-b, h]], d, 0xffffff), { at: [0, -.05, d / 2] }) }; }
