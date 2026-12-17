import { BestMoments, Hero } from './home-motion';
import { HomeRankings } from './home-rankings';
import rows from '../data/moments.json';

export default function HomePage() {
  return (
    <main id="konten">
      <Hero />
      <HomeRankings />
      <BestMoments rows={rows} />
    </main>
  );
}
