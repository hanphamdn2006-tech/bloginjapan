
'use client';

import { useUI } from '../../lib/ui';
import { Social } from '../../lib/data';

export default function About() {
  const { t, set, lang } = useUI();

  const bio = [
    set.bio_vi,
    set.bio_en,
    set.bio_ja
  ][lang] || set.bio_vi || '';

  return (
    <article>
      <h1>{t('about')}</h1>

      {set.avatar && (
        <img
          className="avatar"
          src={set.avatar}
          alt={set.owner}
        />
      )}

      <h3>{set.owner}</h3>

      <div className="about-content">
        {bio.split('\n').map((paragraph, index) =>
          paragraph.trim() && (
            <p key={index}>{paragraph}</p>
          )
        )}
      </div>

      <Social s={set} />
    </article>
  );
}
