// What SponsorBlock knows of a video, by kind: the colour on the bar and what happens with it until you choose something else.
export const PARTS = {
  sponsor: ['#00d400', 'once'], selfpromo: ['#ffff00', 'button'], interaction: ['#cc00ff', 'button'], poi_highlight: ['#ff1684', 'bar'], intro: ['#00ffff', 'button'],
  outro: ['#0202ed', 'button'], preview: ['#008fd6', 'off'], hook: ['#395699', 'off'], filler: ['#7300ff', 'off'], music_offtopic: ['#ff9900', 'button'],
};
export const CATS = Object.keys(PARTS), MODES = ['always', 'once', 'button', 'bar', 'off'];
// The best moment is one point in the video: there is nothing to skip. You see it on the bar, and only who asks for it gets a button for a moment. Up to 1.15 that button was there by itself, saved as "button": that no longer counts, so it is gone for everybody.
export const modesOf = c => c === 'poi_highlight' ? ['show', 'bar', 'off'] : MODES;
/** Every kind with a choice that exists. Before 1.14 there was only a list of kinds to skip. */
export const cleanParts = (v, old) => Object.fromEntries(CATS.map(c => [c, modesOf(c).includes(v?.[c]) ? v[c] : !v && Array.isArray(old) && old.includes(c) && c !== 'poi_highlight' ? 'once' : PARTS[c][1]]));
