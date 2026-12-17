export type DriverNote = { country: string; summary: string; profile: string };
export type ProfileSource = { label: string; href: string };
export type TeamProfileData = {
  lead: string;
  /** Negara asal, markas, didirikan, debut F1. */
  facts: [string, string, string, string];
  history: [period: string, title: string, summary: string][];
  titleYears: number[];
  /** Keterangan tambahan saat tim belum punya gelar konstruktor. */
  titlesNote?: string;
  sources: ProfileSource[];
  titleSources?: ProfileSource[];
  driverNotes: Record<number, DriverNote>;
};

const f1 = (id: string) => ({ label: 'Profil tim di Formula 1', href: 'https://www.formula1.com/en/teams/' + id });
const fiaTitles: ProfileSource = { label: 'Daftar gelar dari FIA', href: 'https://www.fia.com/sites/default/files/f1_gp_mco_2024_official_media_kit_gb.pdf#page=35' };
const teamLineage: ProfileSource = { label: 'Silsilah tim Formula 1', href: 'https://www.formula1.com/en/latest/article/the-family-tree-f1-11-teams-and-how-they-came-to-be.2QBA1PPMf0bC8mp2xxqZeq' };
const f1Driver = (slug: string) => 'https://www.formula1.com/en/drivers/' + slug;

/** Satu sumber data untuk tahun juara, total gelar, dan jumlah trofi. */
export const teamProfiles: Partial<Record<string, TeamProfileData>> = {
  ferrari: {
    lead: 'Tim balap pabrikan asal Italia yang ikut di setiap musim Formula 1 sejak kejuaraan dimulai pada 1950.',
    facts: ['Italia', 'Maranello', '1929 · Enzo Ferrari', 'Monako, 1950'],
    history: [
      ['1929', 'Awal di Modena', 'Enzo Ferrari mendirikan Scuderia Ferrari untuk menurunkan mobil Alfa Romeo di balapan. Pusat operasinya kemudian pindah ke Maranello pada 1943.'],
      ['1950–1951', 'Debut dan kemenangan pertama', 'Ferrari memulai kiprah F1 di GP Monako 1950. Setahun kemudian, José Froilán González meraih kemenangan GP pertama tim di Silverstone.'],
      ['1961', 'Gelar konstruktor pertama', 'Ferrari meraih gelar konstruktor pertamanya pada musim yang sama ketika Phil Hill menjadi juara dunia pembalap.'],
      ['1975–1979', 'Kembali ke puncak', 'Ferrari meraih tiga gelar konstruktor beruntun pada 1975–1977 bersama Niki Lauda, lalu juara lagi pada 1979 di era Jody Scheckter dan Gilles Villeneuve.'],
      ['1999–2004', 'Enam gelar beruntun', 'Ferrari memenangi enam gelar konstruktor berturut-turut. Michael Schumacher juga memenangi lima gelar pembalap beruntun bersama tim pada 2000–2004.'],
      ['2007–2008', 'Dua gelar berikutnya', 'Kimi Räikkönen dan Felipe Massa membawa Ferrari menjuarai klasemen konstruktor dua musim beruntun. Gelar tahun 2008 adalah gelar konstruktor ke-16 tim.'],
    ],
    titleYears: [1961, 1964, 1975, 1976, 1977, 1979, 1982, 1983, 1999, 2000, 2001, 2002, 2003, 2004, 2007, 2008],
    sources: [
      { label: 'Arsip Ferrari', href: 'https://cdn.ferrari.com/download/Ferrari_Annual_Report_2024.pdf#page=48' },
      f1('ferrari'),
    ],
    titleSources: [fiaTitles],
    driverNotes: {
      16: { country: 'Monako', summary: 'Lulusan Ferrari Driver Academy yang bergabung dengan tim F1 Ferrari pada 2019. Ia meraih kemenangan F1 pertamanya di Spa pada musim itu.', profile: f1Driver('charles-leclerc') },
      44: { country: 'Britania Raya', summary: 'Juara dunia tujuh kali yang bergabung dengan Ferrari pada musim 2025 setelah membalap bersama Mercedes.', profile: f1Driver('lewis-hamilton') },
    },
  },

  mclaren: {
    lead: 'Tim asal Britania Raya yang didirikan pembalap Selandia Baru Bruce McLaren, lalu kembali ke puncak sebagai juara konstruktor 2024 dan 2025.',
    facts: ['Britania Raya', 'Woking, Surrey', '1963 · Bruce McLaren', 'Monako, 1966'],
    history: [
      ['1963', 'Berdiri di Inggris', 'Bruce McLaren, pembalap asal Selandia Baru, mendirikan Bruce McLaren Motor Racing. Tim mulai berlaga di F1 pada GP Monako 1966 dengan sasis buatan sendiri.'],
      ['1974', 'Gelar konstruktor pertama', 'Dengan Emerson Fittipaldi dan Denny Hulme, McLaren memenangi gelar konstruktor pertamanya sekaligus gelar pembalap lewat Fittipaldi.'],
      ['1984–1985', 'Era mesin TAG-Porsche', 'Kemitraan mesin TAG-Porsche membawa dua gelar beruntun bersama Niki Lauda dan Alain Prost: Lauda juara pembalap 1984, Prost pada 1985.'],
      ['1988–1991', 'Empat gelar beruntun', 'Dengan mesin Honda, Ayrton Senna dan Alain Prost mendominasi, termasuk 15 kemenangan dari 16 balapan pada 1988.'],
      ['1998', 'Gelar kedelapan bersama Häkkinen', 'Mika Häkkinen meraih gelar pembalap pertamanya dan McLaren kembali juara konstruktor untuk pertama kali sejak 1991.'],
      ['2024–2025', 'Bangkit kembali', 'Setelah 26 tahun, McLaren kembali juara konstruktor pada 2024 dan mempertahankannya pada 2025, ketika Lando Norris menjadi juara dunia pembalap.'],
    ],
    titleYears: [1974, 1984, 1985, 1988, 1989, 1990, 1991, 1998, 2024, 2025],
    sources: [f1('mclaren'), { label: 'McLaren Heritage', href: 'https://www.mclaren.com/racing/heritage/honours/' }],
    titleSources: [{ label: 'Sepuluh gelar konstruktor McLaren', href: 'https://www.mclaren.com/racing/heritage/the-title-winning-10-the-history-of-mclarens-constructors-championship-victories/' }],
    driverNotes: {
      1: { country: 'Britania Raya', summary: 'Juara dunia 2025 yang membalap untuk McLaren sejak debut F1 pada 2019. Pada 2025 ia menjadi pembalap McLaren dengan jumlah balapan terbanyak.', profile: f1Driver('lando-norris') },
      81: { country: 'Australia', summary: 'Juara Formula 2 2021 yang bergabung dengan McLaren pada 2023, meraih kemenangan GP pertamanya di Hungaria 2024, dan finis ketiga klasemen 2025.', profile: f1Driver('oscar-piastri') },
    },
  },

  mercedes: {
    lead: 'Tim pabrikan Jerman yang berbasis di Brackley, mendominasi era turbo hibrida, lalu kembali juara bersama Andrea Kimi Antonelli pada 2026.',
    facts: ['Jerman', 'Brackley, Britania Raya', '2010 · Daimler AG', 'Prancis, 1954'],
    history: [
      ['1954–1955', 'Panah Perak', 'Mercedes masuk F1 sebagai pabrikan pada 1954 dan memenangi dua gelar pembalap lewat Juan Manuel Fangio sebelum mundur setelah musim 1955.'],
      ['2009–2010', 'Mengambil alih tim juara', 'Daimler membeli Brawn GP, juara konstruktor dan pembalap 2009, lalu mengubahnya menjadi Mercedes GP untuk musim 2010.'],
      ['2014–2021', 'Delapan gelar beruntun', 'Mercedes mendominasi era mesin V6 hibrida dan merebut delapan gelar berturut-turut bersama Lewis Hamilton, Nico Rosberg, dan Valtteri Bottas.'],
      ['2022–2025', 'Transisi regulasi', 'Regulasi baru 2022 mengakhiri dominasi tim. Setelah finis kedua pada 2025, Mercedes mempertahankan George Russell dan Kimi Antonelli untuk 2026.'],
      ['2026', 'Gelar kesembilan', 'Pada musim regulasi baru 2026, Kimi Antonelli menjadi juara dunia pembalap dan Mercedes menambah gelar konstruktor kesembilan.'],
    ],
    titleYears: [2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2026],
    sources: [f1('mercedes'), { label: 'Mercedes-AMG Petronas F1', href: 'https://www.mercedesamgf1.com/about' }],
    titleSources: [{ label: 'Sembilan gelar konstruktor Mercedes', href: 'https://www.mercedesamgf1.com/news/nine-times-champions-the-story-of-mercedes-constructors-championship-success' }],
    driverNotes: {
      63: { country: 'Britania Raya', summary: 'Bergabung dengan Mercedes pada 2022 setelah tiga musim bersama Williams. Ia meraih kemenangan GP pertamanya di São Paulo 2022.', profile: f1Driver('george-russell') },
      12: { country: 'Italia', summary: 'Juara dunia 2026 pada musim keduanya di F1 dengan sepuluh kemenangan, menjadi pembalap Italia pertama yang juara dunia sejak 1953.', profile: f1Driver('kimi-antonelli') },
    },
  },

  'red-bull-racing': {
    lead: 'Tim milik Red Bull asal Austria yang berlaga sejak 2005 dan meraih enam gelar konstruktor lewat era Sebastian Vettel dan Max Verstappen.',
    facts: ['Austria', 'Milton Keynes, Britania Raya', '2005 · Red Bull GmbH', 'Australia, 2005'],
    history: [
      ['1997–2004', 'Jejak Stewart hingga Jaguar', 'Tim bermula dari Stewart Grand Prix pada 1997. Setelah diambil alih oleh Ford, tim berlaga dengan nama Jaguar Racing mulai 2000.'],
      ['2005', 'Era Red Bull', 'Red Bull GmbH membeli Jaguar dan menurunkan tim pada 2005. Kemenangan GP pertama datang di GP Tiongkok 2009 lewat Sebastian Vettel.'],
      ['2010–2013', 'Empat gelar beruntun', 'Vettel dan Mark Webber membawa Red Bull meraih empat gelar konstruktor berturut-turut, seluruhnya disertai gelar pembalap Vettel.'],
      ['2022–2023', 'Era Verstappen', 'Max Verstappen memenangi empat gelar pembalap beruntun pada 2021–2024, sementara tim meraih gelar konstruktor 2022 dan 2023.'],
      ['2025–2026', 'Transisi kepemimpinan dan mesin', 'Christian Horner digantikan Laurent Mekies pada 2025. Mulai 2026 tim memakai mesin Red Bull Ford, dengan Isack Hadjar dipromosikan menjadi rekan Verstappen.'],
    ],
    titleYears: [2010, 2011, 2012, 2013, 2022, 2023],
    sources: [f1('red-bull-racing'), teamLineage],
    titleSources: [{ label: 'Enam gelar konstruktor Red Bull', href: 'https://www.redbullracing.com/int-en/about' }],
    driverNotes: {
      3: { country: 'Belanda', summary: 'Empat kali juara dunia pembalap (2021–2024) yang bergabung dengan Red Bull pada 2016 dari Toro Rosso. Kemenangan GP ke-76 diraihnya di Abu Dhabi 2026.', profile: f1Driver('max-verstappen') },
      6: { country: 'Prancis', summary: 'Debutan F1 2025 bersama Racing Bulls yang dipromosikan menjadi rekan setim Verstappen pada 2026 dan mengakhiri musim di peringkat kedelapan.', profile: f1Driver('isack-hadjar') },
    },
  },

  'aston-martin': {
    lead: 'Tim asal Britania Raya bermarkas di Silverstone yang kembali ke F1 pada 2021 dari tim pendahulu Jordan hingga Racing Point.',
    facts: ['Britania Raya', 'Silverstone, Northamptonshire', '2021 · Konsorsium Lawrence Stroll', 'Belanda, 1959'],
    history: [
      ['1959–1960', 'Aston Martin era awal', 'Aston Martin menurunkan DBR4 di GP Belanda 1959 bersama Roy Salvadori dan Carroll Shelby, tetapi belum mencetak poin sebelum mundur.'],
      ['1991–2018', 'Rantai tim Jordan hingga Racing Point', 'Tim di Silverstone bermula dari Jordan (1991), lalu berganti nama menjadi Midland (2006), Spyker (2007), Force India (2008–2018), dan Racing Point.'],
      ['2021', 'Kembali sebagai Aston Martin', 'Konsorsium yang dipimpin Lawrence Stroll mengubah Racing Point menjadi Aston Martin. Sebastian Vettel meraih podium pertama tim di Baku 2021.'],
      ['2022–2024', 'Alonso dan pabrik baru', 'Fernando Alonso bergabung pada 2023 dan mengumpulkan delapan podium dalam musim terbaik tim hingga saat itu.'],
      ['2025–2026', 'Era Newey dan Honda', 'Adrian Newey bergabung pada 2025 dan mengambil alih peran Team Principal untuk 2026, musim pertama Aston Martin sebagai tim pabrikan Honda.'],
    ],
    titleYears: [],
    titlesNote: 'Tim pendahulu Jordan, Force India, dan Racing Point juga belum pernah menjuarai klasemen konstruktor.',
    sources: [f1('aston-martin'), teamLineage],
    driverNotes: {
      14: { country: 'Spanyol', summary: 'Juara dunia dua kali (2005, 2006) yang membalap untuk Aston Martin sejak 2023. Musim 2026 adalah musim ke-23-nya di Formula 1.', profile: f1Driver('fernando-alonso') },
      18: { country: 'Kanada', summary: 'Putra pemilik tim yang membalap di F1 sejak 2017 bersama Williams, lalu bergabung dengan tim Silverstone pada 2019 dan meraih podium di Baku 2017.', profile: f1Driver('lance-stroll') },
    },
  },

  audi: {
    lead: 'Tim pabrikan Jerman yang mengambil alih Sauber dan masuk Formula 1 dengan identitas Audi pada 2026, berbasis di Hinwil, Swiss.',
    facts: ['Jerman', 'Hinwil, Swiss', '2026 · sebagai Audi', 'Australia, 2026'],
    history: [
      ['1970', 'Sauber berdiri', 'Peter Sauber mendirikan PP Sauber AG pada 15 Mei 1970. Sebelum F1, tim menjuarai Le Mans 1989 bersama Mercedes-Benz.'],
      ['1993', 'Debut F1', 'Sauber memulai kiprah F1 di GP Afrika Selatan 1993 bersama JJ Lehto dan Karl Wendlinger, lalu bermitra dengan Mercedes hingga 1994.'],
      ['2006–2009', 'Era BMW Sauber', 'BMW mengambil alih tim dan kemenangan GP pertama lahir di GP Kanada 2008 lewat Robert Kubica.'],
      ['2010–2023', 'Kembali ke Sauber dan Alfa Romeo', 'Setelah BMW mundur, Peter Sauber membeli kembali tim. Alfa Romeo menjadi mitra utama sejak 2019 sebelum tim berganti identitas.'],
      ['2024–2026', 'Akuisisi Audi', 'Audi mengumumkan rencana akuisisi penuh pada 2024 dan menuntaskannya pada 2025. Tim pabrikan Audi debut pada 2026 bersama Nico Hülkenberg dan Gabriel Bortoleto.'],
    ],
    titleYears: [],
    titlesNote: 'Sauber dan BMW Sauber belum pernah menjuarai klasemen konstruktor, begitu pula tim Audi.',
    sources: [f1('audi'), teamLineage, { label: 'Linimasa proyek Audi F1', href: 'https://uploads.audi-mediacenter.com/system/production/uploaded_files/37842/file/339d4e60d7e647c3947e763bc987223ae42b8ee9/260424_BasicInfo_Audi_F1_EN.pdf#page=18' }],
    driverNotes: {
      27: { country: 'Jerman', summary: 'Veteran yang memenangi Le Mans 2015 dan kembali penuh waktu di F1 pada 2023. Podium F1 pertamanya diraih di Silverstone 2025 sebelum bergabung dengan Audi.', profile: f1Driver('nico-hulkenberg') },
      5: { country: 'Brasil', summary: 'Juara Formula 3 2023 dan Formula 2 2024 yang menjalani musim debut F1 bersama Sauber pada 2025.', profile: f1Driver('gabriel-bortoleto') },
    },
  },

  alpine: {
    lead: 'Tim pabrikan Prancis yang bermarkas di Enstone dan memakai nama Alpine sejak 2021, melanjutkan warisan tim Toleman, Benetton, dan Renault.',
    facts: ['Prancis', 'Enstone, Britania Raya', '2021 · sebagai Alpine', 'Bahrain, 2021'],
    history: [
      ['1981–1985', 'Toleman', 'Tim Enstone lahir sebagai Toleman pada 1981; Ayrton Senna membalap untuk tim tersebut pada 1984.'],
      ['1986–2001', 'Benetton', 'Benetton mengambil alih tim pada 1986. Michael Schumacher memenangi gelar pembalap 1994 dan 1995, serta gelar konstruktor 1995.'],
      ['2002–2015', 'Renault dan Lotus', 'Tim berganti nama menjadi Renault pada 2002. Bersama Fernando Alonso, Renault meraih gelar pembalap dan konstruktor pada 2005 dan 2006. Tim sempat memakai nama Lotus pada 2012–2015.'],
      ['2016–2020', 'Renault kembali', 'Renault kembali sebagai tim pabrikan penuh sejak 2016 dan mulai kembali meraih podium pada 2020.'],
      ['2021–2026', 'Era Alpine', 'Mulai 2021 tim memakai nama Alpine sebagai merek pabrikan Renault. Untuk musim 2026, Alpine beralih ke mesin Mercedes.'],
    ],
    titleYears: [],
    titlesNote: 'Gelar tim Enstone tercatat atas nama Benetton pada 1995 dan Renault pada 2005 serta 2006.',
    sources: [f1('alpine'), teamLineage],
    driverNotes: {
      10: { country: 'Prancis', summary: 'Pemenang GP Italia 2020 bersama AlphaTauri yang bergabung dengan Alpine pada 2023.', profile: f1Driver('pierre-gasly') },
      43: { country: 'Argentina', summary: 'Pembalap Argentina pertama di F1 sejak 2001 yang debut pada 2024 bersama Williams, lalu bergabung dengan Alpine pada 2025.', profile: f1Driver('franco-colapinto') },
    },
  },

  cadillac: {
    lead: 'Tim kesebelas dan terbaru di grid Formula 1, dimiliki General Motors dan TWG Global, dengan markas di Silverstone dan debut pada 2026.',
    facts: ['Amerika Serikat', 'Silverstone, Britania Raya', '2024 · General Motors & TWG Global', 'Australia, 2026'],
    history: [
      ['2023', 'Kandidat kesebelas', 'Kemitraan General Motors dan Andretti mengajukan permohonan sebagai tim kesebelas dan memperoleh persetujuan FIA pada 2023.'],
      ['2024–2025', 'Identitas Cadillac', 'Formula 1 mencapai kesepakatan awal dengan GM pada November 2024. FIA dan Formula 1 memberi persetujuan final kepada Cadillac pada Maret 2025.'],
      ['2026', 'Debut di Melbourne', 'Cadillac memulai musim debutnya di GP Australia 2026 bersama Valtteri Bottas dan Sergio Pérez, memakai mesin Ferrari, dengan basis operasi di Silverstone dan Fishers, Indiana.'],
    ],
    titleYears: [],
    titlesNote: 'Musim 2026 adalah musim pertama tim, sehingga belum ada gelar konstruktor.',
    sources: [f1('cadillac'), { label: 'Persetujuan tim Cadillac dari FIA dan Formula 1', href: 'https://corp.formula1.com/fia-and-formula-1-joint-statement-regarding-2026-eleventh-team-process/' }],
    driverNotes: {
      77: { country: 'Finlandia', summary: 'Sepuluh kali pemenang GP bersama Mercedes. Ia kembali ke grid pada 2026 setelah membalap untuk Sauber dan menjalani musim 2025 sebagai pembalap cadangan Mercedes.', profile: f1Driver('valtteri-bottas') },
      11: { country: 'Meksiko', summary: 'Pemenang enam GP yang pernah membalap untuk Red Bull dan meraih gelar konstruktor 2022–2023 bersama tim itu, kini kembali ke grid bersama Cadillac.', profile: f1Driver('sergio-perez') },
    },
  },
};
