import { NEW_YEAR } from '@/lib/season';

// Runs before the first paint: takes the season off once it is over, and plays the sunrise opening only on the first
// page of a visit. ?newyear=1 shows the page as it looks from January 1.
const script = `(function(){var r=document.documentElement,p=/[?&]newyear=1/.test(location.search);
if(p)r.dataset.nyPreview='1';else if(Date.now()>=${Date.parse(NEW_YEAR.end)}){delete r.dataset.season;return}
try{if(!sessionStorage.getItem('barmisaki-dawn')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){r.dataset.nyDawn='1';sessionStorage.setItem('barmisaki-dawn','1')}}catch(e){}})()`;

export const NewYearScript = () => <script dangerouslySetInnerHTML={{ __html: script }} />;

// Opening: a red sun rises on white paper with 迎春 in it, then grows until it is the red of the first scene.
// Pure CSS (newyear.css), so it always clears even if the scripts fail.
export const NewYearDawn = () => <div className="ny-dawn" aria-hidden="true"><i /><p>迎春</p></div>;
