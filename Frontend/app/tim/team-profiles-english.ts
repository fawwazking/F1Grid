import type { TeamProfileData } from './team-profiles';

type EnglishProfile = Pick<TeamProfileData, 'lead' | 'facts' | 'titlesNote'> & {
  history: [title: string, summary: string][];
  drivers: Record<number, string>;
};

export const englishProfiles: Record<string, EnglishProfile> = {
  ferrari: {
    lead: 'The Italian works team that has competed in every Formula 1 season since the championship began in 1950.',
    facts: ['Italy', 'Maranello', '1929 · Enzo Ferrari', 'Monaco, 1950'],
    history: [
      ['Beginnings in Modena', 'Enzo Ferrari founded Scuderia Ferrari to race Alfa Romeo cars. Operations later moved to Maranello in 1943.'],
      ['Debut and first victory', 'Ferrari made its F1 debut at Monaco in 1950. José Froilán González took the team’s first Grand Prix victory at Silverstone the following year.'],
      ['First constructors’ title', 'Ferrari secured its first constructors’ championship in the same season that Phil Hill became world drivers’ champion.'],
      ['Back on top', 'Ferrari won three consecutive constructors’ titles from 1975 to 1977 with Niki Lauda, then won again in 1979 with Jody Scheckter and Gilles Villeneuve.'],
      ['Six consecutive titles', 'Ferrari won six consecutive constructors’ championships. Michael Schumacher also won five consecutive drivers’ titles with the team from 2000 to 2004.'],
      ['Two more championships', 'Kimi Räikkönen and Felipe Massa helped Ferrari win back-to-back constructors’ championships. The 2008 title was its 16th.'],
    ],
    drivers: { 16: 'A Ferrari Driver Academy graduate who joined the F1 team in 2019 and claimed his first Grand Prix victory at Spa that season.', 44: 'The seven-time world champion joined Ferrari for 2025 after racing for Mercedes.' },
  },
  mclaren: {
    lead: 'The British team founded by New Zealand driver Bruce McLaren returned to the top as constructors’ champion in 2024 and 2025.',
    facts: ['United Kingdom', 'Woking, Surrey', '1963 · Bruce McLaren', 'Monaco, 1966'],
    history: [
      ['Founded in Britain', 'New Zealand driver Bruce McLaren founded Bruce McLaren Motor Racing. The team made its F1 debut at Monaco in 1966 with its own chassis.'],
      ['First constructors’ title', 'With Emerson Fittipaldi and Denny Hulme, McLaren won its first constructors’ championship, while Fittipaldi took the drivers’ title.'],
      ['The TAG-Porsche era', 'The TAG-Porsche engine partnership delivered two consecutive titles with Niki Lauda and Alain Prost: Lauda won in 1984 and Prost in 1985.'],
      ['Four consecutive championships', 'With Honda power, Ayrton Senna and Alain Prost dominated, including 15 wins from 16 races in 1988.'],
      ['Eighth title with Häkkinen', 'Mika Häkkinen won his first drivers’ championship as McLaren returned to the top of the constructors’ standings for the first time since 1991.'],
      ['Return to the top', 'After 26 years, McLaren won the 2024 constructors’ title and defended it in 2025, when Lando Norris became world drivers’ champion.'],
    ],
    drivers: { 1: 'The 2025 world champion has raced for McLaren since his F1 debut in 2019. In 2025 he became the team’s most experienced race driver.', 81: 'The 2021 Formula 2 champion joined McLaren in 2023, won his first GP in Hungary in 2024 and finished third in the 2025 championship.' },
  },
  mercedes: {
    lead: 'The German works team based in Brackley dominated the turbo-hybrid era and returned to championship glory with Kimi Antonelli in 2026.',
    facts: ['Germany', 'Brackley, United Kingdom', '2010 · Daimler AG', 'France, 1954'],
    history: [
      ['The Silver Arrows', 'Mercedes entered F1 as a manufacturer in 1954 and won two drivers’ championships with Juan Manuel Fangio before withdrawing after 1955.'],
      ['Taking over the champions', 'Daimler acquired 2009 constructors’ and drivers’ champion Brawn GP, renaming it Mercedes GP for 2010.'],
      ['Eight consecutive titles', 'Mercedes dominated the V6 hybrid era, winning eight consecutive constructors’ championships with Lewis Hamilton, Nico Rosberg and Valtteri Bottas.'],
      ['Regulation transition', 'The new 2022 regulations ended that dominance. After finishing second in 2025, Mercedes retained George Russell and Kimi Antonelli for 2026.'],
      ['Ninth championship', 'In the new 2026 regulation era, Kimi Antonelli became drivers’ champion and Mercedes won its ninth constructors’ title.'],
    ],
    drivers: { 63: 'Joined Mercedes in 2022 after three seasons with Williams and won his first Grand Prix in São Paulo in 2022.', 12: 'World champion in 2026, his second F1 season, with ten wins. The first Italian drivers’ champion since 1953.' },
  },
  'red-bull-racing': {
    lead: 'The Austrian-owned team has raced since 2005 and won six constructors’ titles through the Sebastian Vettel and Max Verstappen eras.',
    facts: ['Austria', 'Milton Keynes, United Kingdom', '2005 · Red Bull GmbH', 'Australia, 2005'],
    history: [
      ['From Stewart to Jaguar', 'The team began as Stewart Grand Prix in 1997. Ford took over and entered it as Jaguar Racing from 2000.'],
      ['The Red Bull era', 'Red Bull GmbH bought Jaguar and entered the team in 2005. Sebastian Vettel delivered its first GP victory in China in 2009.'],
      ['Four consecutive titles', 'Vettel and Mark Webber helped Red Bull win four consecutive constructors’ championships, alongside four drivers’ titles for Vettel.'],
      ['The Verstappen era', 'Max Verstappen won four consecutive drivers’ titles from 2021 to 2024, while the team won the 2022 and 2023 constructors’ titles.'],
      ['Leadership and engine transition', 'Laurent Mekies replaced Christian Horner in 2025. From 2026 the team uses Red Bull Ford power, with Isack Hadjar promoted alongside Verstappen.'],
    ],
    drivers: { 3: 'Four-time drivers’ champion from 2021 to 2024, who joined Red Bull from Toro Rosso in 2016. His 76th GP win came in Abu Dhabi in 2026.', 6: 'Made his F1 debut with Racing Bulls in 2025 before being promoted to partner Verstappen in 2026, finishing eighth in the standings.' },
  },
  'aston-martin': {
    lead: 'The British team based at Silverstone returned to F1 in 2021, following the team’s earlier identities from Jordan to Racing Point.',
    facts: ['United Kingdom', 'Silverstone, Northamptonshire', '2021 · Lawrence Stroll consortium', 'Netherlands, 1959'],
    history: [
      ['The original Aston Martin era', 'Aston Martin entered the DBR4 at the 1959 Dutch Grand Prix with Roy Salvadori and Carroll Shelby, but withdrew after racing without scoring points.'],
      ['From Jordan to Racing Point', 'The Silverstone team began as Jordan in 1991, then became Midland, Spyker, Force India and Racing Point.'],
      ['Return as Aston Martin', 'The consortium led by Lawrence Stroll renamed Racing Point in 2021. Sebastian Vettel took the team’s first podium in Baku that year.'],
      ['Alonso and a new factory', 'Fernando Alonso joined in 2023 and earned eight podiums in the team’s strongest season up to that point.'],
      ['The Newey and Honda era', 'Adrian Newey joined in 2025 and became team principal for 2026, Aston Martin’s first season as Honda’s works team.'],
    ],
    titlesNote: 'Predecessors Jordan, Force India and Racing Point also never won the constructors’ championship.',
    drivers: { 14: 'The two-time world champion of 2005 and 2006 has raced for Aston Martin since 2023. The 2026 season was his 23rd in Formula 1.', 18: 'The son of the team owner made his F1 debut with Williams in 2017, joined the Silverstone team in 2019 and earned his first podium in Baku in 2017.' },
  },
  audi: {
    lead: 'The German works team took over Sauber and entered Formula 1 under the Audi identity in 2026, based in Hinwil, Switzerland.',
    facts: ['Germany', 'Hinwil, Switzerland', '2026 · as Audi', 'Australia, 2026'],
    history: [
      ['Sauber founded', 'Peter Sauber founded PP Sauber AG on 15 May 1970. Before F1, the team won Le Mans in 1989 with Mercedes-Benz.'],
      ['Formula 1 debut', 'Sauber began its F1 journey at the 1993 South African Grand Prix with JJ Lehto and Karl Wendlinger, partnering Mercedes through 1994.'],
      ['The BMW Sauber era', 'BMW took over the team and Robert Kubica delivered its first GP victory in Canada in 2008.'],
      ['Return to Sauber and Alfa Romeo', 'After BMW withdrew, Peter Sauber bought the team back. Alfa Romeo became its main partner from 2019 before the team changed identity.'],
      ['Audi acquisition', 'Audi announced its full acquisition plan in 2024 and completed it in 2025. The works team debuted in 2026 with Nico Hülkenberg and Gabriel Bortoleto.'],
    ],
    titlesNote: 'Sauber and BMW Sauber never won a constructors’ title, and neither has Audi.',
    drivers: { 27: 'The 2015 Le Mans winner returned to full-time F1 in 2023 and earned his first F1 podium at Silverstone in 2025 before joining Audi.', 5: 'The 2023 Formula 3 and 2024 Formula 2 champion made his F1 debut with Sauber in 2025.' },
  },
  alpine: {
    lead: 'The French works team based in Enstone has competed as Alpine since 2021, continuing the legacy of Toleman, Benetton and Renault.',
    facts: ['France', 'Enstone, United Kingdom', '2021 · as Alpine', 'Bahrain, 2021'],
    history: [
      ['Toleman', 'The Enstone team began as Toleman in 1981. Ayrton Senna raced for it in 1984.'],
      ['Benetton', 'Benetton took over in 1986. Michael Schumacher won the drivers’ titles in 1994 and 1995, while Benetton won the 1995 constructors’ title.'],
      ['Renault and Lotus', 'The team became Renault in 2002. Fernando Alonso won the drivers’ and constructors’ championships with the team in 2005 and 2006. It competed as Lotus from 2012 to 2015.'],
      ['Renault returns', 'Renault returned as a full works team in 2016 and began scoring podiums again in 2020.'],
      ['The Alpine era', 'The team adopted Renault’s Alpine brand in 2021. For 2026, Alpine switched to Mercedes power.'],
    ],
    titlesNote: 'Enstone’s championships were won as Benetton in 1995 and Renault in 2005 and 2006.',
    drivers: { 10: 'Won the 2020 Italian Grand Prix with AlphaTauri before joining Alpine in 2023.', 43: 'The first Argentine F1 driver since 2001 debuted with Williams in 2024, then joined Alpine in 2025.' },
  },
  cadillac: {
    lead: 'Formula 1’s eleventh and newest team is owned by General Motors and TWG Global, based at Silverstone, with its debut in 2026.',
    facts: ['United States', 'Silverstone, United Kingdom', '2024 · General Motors & TWG Global', 'Australia, 2026'],
    history: [
      ['Eleventh team candidate', 'The partnership between General Motors and Andretti applied to become the eleventh team and received FIA approval in 2023.'],
      ['Cadillac identity', 'Formula 1 reached an agreement in principle with GM in November 2024. The FIA and Formula 1 gave Cadillac final approval in March 2025.'],
      ['Melbourne debut', 'Cadillac began its debut season at the 2026 Australian Grand Prix with Valtteri Bottas and Sergio Pérez, using Ferrari engines and operating from Silverstone and Fishers, Indiana.'],
    ],
    titlesNote: '2026 was the team’s first season, so it has not yet won a constructors’ title.',
    drivers: { 77: 'The winner of ten Grands Prix with Mercedes returned to the grid in 2026 after racing with Sauber and serving as a Mercedes reserve driver in 2025.', 11: 'The six-time Grand Prix winner previously raced for Red Bull and helped claim the 2022 and 2023 constructors’ titles before returning with Cadillac.' },
  },
};

export const englishSourceLabels: Record<string, string> = {
  'Profil tim di Formula 1': 'Formula 1 team profile', 'Daftar gelar dari FIA': 'FIA championship records',
  'Silsilah tim Formula 1': 'Formula 1 team family tree', 'Arsip Ferrari': 'Ferrari archive',
  'Sepuluh gelar konstruktor McLaren': 'McLaren’s ten constructors’ titles',
  'Sembilan gelar konstruktor Mercedes': 'Mercedes’ nine constructors’ titles',
  'Enam gelar konstruktor Red Bull': 'Red Bull’s six constructors’ titles',
  'Linimasa proyek Audi F1': 'Audi F1 project timeline',
  'Persetujuan tim Cadillac dari FIA dan Formula 1': 'FIA and Formula 1 Cadillac approval',
};
