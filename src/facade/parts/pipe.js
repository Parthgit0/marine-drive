// A cast-iron rainwater pipe with a hopper at the top and collars every 1.8 m. h is its height; y = 0 is the pavement. pots: a second, thinner waste pipe beside it.
export const meta = { id: 'pipe', name: 'Drainpipe', size: { h: 9, r: .05, hopper: 1, waste: 0 } };
export function build(k, detail, { h, r, hopper, waste }) {
  const C = 0xffffff, o = [k.cyl(r, r, h, C, 7, 0, h / 2, r + .035)]; for (let y = 1.7; y < h - .3; y += 1.83) o.push(k.box(r * 2 + .1, .05, .05, C, 0, y, .03), k.cyl(r * 1.28, r * 1.28, .09, C, 7, 0, y, r + .035)); if (hopper) o.push(k.box(.26, .2, .2, C, 0, h + .02, .1), k.box(.3, .04, .23, C, 0, h + .13, .115)); o.push(k.cyl(r, r, .2, C, 7, 0, .075, r + .1, -.9, 0, 0), k.cyl(r * .8, r * .8, .006, 0x0b0b0b, 7, 0, .0125, r + .1785, -.9, 0, 0)); if (waste) { o.push(k.cyl(.028, .028, h * .7, C, 6, .2, h * .35 + .4, .06)); for (let y = 3.4; y < h * .7; y += 3) o.push(k.cyl(.022, .022, .34, C, 5, .36, y, .06, 0, 0, 1.25)); } return { tint: o };
}
