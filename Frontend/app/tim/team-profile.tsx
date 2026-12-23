import type teams from '../../data/studio-teams.json';
import { teamProfiles } from './team-profiles';
import { Reveal } from '../reveal';
import { CountUp } from '../count-up';
import { useLanguage } from '../language';
import { englishCountries } from '../english-content';
import { englishProfiles, englishSourceLabels } from './team-profiles-english';

type Team = Pick<(typeof teams)[number], 'id' | 'fullName' | 'drivers'>;

const factLabels = ['Negara asal', 'Markas', 'Didirikan', 'Debut F1'];

export function TeamProfile({ team }: { team: Team }) {
  const { locale, t } = useLanguage();
  const profile = teamProfiles[team.id];
  if (!profile) return null;
  const english = englishProfiles[team.id];
  const labels = locale === 'en' ? ['Country', 'Headquarters', 'Founded', 'F1 debut'] : factLabels;
  const id = team.id;
  const years = profile.titleYears;

  return (
    <section className="team-profile" aria-labelledby={id + '-profile-title'}>
      <div className="team-profile-inner">
        <Reveal className="team-profile-intro">
          <div>
            <h2 id={id + '-profile-title'}>{team.fullName}</h2>
            <p className="team-profile-lead">{t(profile.lead, english.lead)}</p>
          </div>
          <dl className="team-profile-facts">
            {profile.facts.map((value, index) => (
              <div key={factLabels[index]}><dt>{labels[index]}</dt><dd>{t(value, english.facts[index])}</dd></div>
            ))}
          </dl>
        </Reveal>

        <section className="team-profile-part" aria-labelledby={id + '-history-title'}>
          <Reveal><h3 id={id + '-history-title'}>{t('Sejarah tim', 'Team history')}</h3></Reveal>
          <ol className="team-history">
            {profile.history.map(([period, title, summary], index) => (
              <li key={period}>
                <Reveal className="team-history-entry">
                  <span>{period}</span>
                  <div><h4>{t(title, english.history[index][0])}</h4><p>{t(summary, english.history[index][1])}</p></div>
                </Reveal>
              </li>
            ))}
          </ol>
          <p className="team-profile-sources">
            {profile.sources.map(source => <a key={source.href} href={source.href}>{t(source.label, englishSourceLabels[source.label] ?? source.label)}</a>)}
          </p>
        </section>

        <section className="team-profile-part" aria-labelledby={id + '-titles-title'}>
          <Reveal className="team-titles">
            <div>
              <h3 id={id + '-titles-title'}>{t('Gelar konstruktor', 'Constructors’ titles')}</h3>
              <p className="team-title-count"><CountUp value={years.length} from={1} /><span className="sr-only"> {t('gelar', 'titles')}</span></p>
            </div>
            <div>
              {years.length > 0 ? (
                <>
                  <ol className="team-title-years" aria-label={t('Tahun juara konstruktor', 'Constructors’ championship years')}>
                    {years.map(year => <li key={year}>{year}</li>)}
                  </ol>
                  <p className="team-profile-sources">
                    {profile.titleSources?.map(source => <a key={source.href} href={source.href}>{t(source.label, englishSourceLabels[source.label] ?? source.label)}</a>)}
                  </p>
                </>
              ) : (
                <p className="team-titles-note">
                  {t('Belum pernah juara konstruktor', 'No constructors’ championship titles')}{profile.titlesNote ? '. ' + t(profile.titlesNote, english.titlesNote ?? '') : ''}
                </p>
              )}
            </div>
          </Reveal>
        </section>

        <section className="team-profile-part" aria-labelledby={id + '-drivers-title'}>
          <Reveal>
            <h3 id={id + '-drivers-title'}>{t('Pembalap 2026', '2026 drivers')}</h3>
          </Reveal>
          <ul className="team-roster">
            {team.drivers.map((driver, index) => {
              const notes = profile.driverNotes[driver.number];
              return (
                <li key={driver.number}>
                  <Reveal delay={index * 0.08}>
                    <p className="team-driver-number">#{driver.number}</p>
                    <h4>{driver.name}</h4>
                    {notes && <>
                      <p className="team-driver-country">{t(notes.country, englishCountries[notes.country] ?? notes.country)}</p>
                      <p>{t(notes.summary, english.drivers[driver.number] ?? notes.summary)}</p>
                      <a href={notes.profile} aria-label={t('Profil Formula 1 ' + driver.name, 'Formula 1 profile for ' + driver.name)}>{t('Profil Formula 1', 'Formula 1 profile')}</a>
                    </>}
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </section>
  );
}
