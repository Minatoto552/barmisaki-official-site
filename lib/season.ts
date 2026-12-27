// Seasonal look: 'newyear' or 'christmas' adds that layer (components/season/); null returns to the normal site.
// Nothing else changes: every seasonal style is scoped to html[data-season="..."].
export const SEASON: 'christmas' | 'newyear' | null = 'newyear';

// New Year, in Japan time. Before START the page counts down to midnight; from END on it takes the decoration
// down by itself in the visitor's browser, without a new build.
export const NEW_YEAR = { start: '2027-01-01T00:00:00+09:00', end: '2027-01-16T00:00:00+09:00' };
