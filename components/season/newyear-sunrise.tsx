import { withBase } from '@/lib/base-path';

// First sunrise over Mt. Fuji with the sheep of 2027, closing every page above the footer.
export const NewYearSunrise = () => <picture className="ny-sunrise">
  <source media="(max-width: 900px)" srcSet={withBase('/season/newyear/sunrise-sp.webp')} width={1080} height={1120} />
  <img src={withBase('/season/newyear/sunrise.webp')} alt="" width={2400} height={960} />
</picture>;
