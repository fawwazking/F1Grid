'use client';

import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../language';

export function TrackFigure({ id, name }: { id: string; name: string }) {
  const { t } = useLanguage();
  const figure = useRef<HTMLElement>(null);
  const [failedId, setFailedId] = useState<string>();

  useEffect(() => {
    let active = true;
    let dispose: (() => void) | undefined;
    const unavailable = () => { if (active) setFailedId(id); };
    import('./track-stage').then(({ mountTrack }) => {
      if (active && figure.current) dispose = mountTrack(figure.current, '/assets/circuits/' + id + '.glb', unavailable);
    }).catch(unavailable);
    return () => {
      active = false;
      dispose?.();
    };
  }, [id]);

  return (
    <figure className="track-figure" ref={figure} aria-label={t('Model 3D lintasan ' + name, '3D track model of ' + name)}>
      {failedId === id && <p className="track-unavailable" role="status">{t('Model 3D lintasan belum bisa ditampilkan.', 'The 3D track model could not be displayed.')}</p>}
    </figure>
  );
}
