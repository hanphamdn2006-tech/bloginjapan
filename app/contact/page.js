'use client';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useUI } from '../../lib/ui';

export default function Contact() {
  const { t } = useUI();
  const [s, setS] = useState({});
  useEffect(() => { supabase.from('settings').select('*').maybeSingle().then(({ data }) => setS(data || {})); }, []);
  return (<article><h1>{t('contact')}</h1><p>{s.owner}</p>
    {s.email && <p>✉️ <a href={`mailto:${s.email}`}>{s.email}</a></p>}
    {s.facebook?.startsWith('https://') && <p>🔗 <a href={s.facebook} target="_blank" rel="noreferrer">Facebook</a></p>}
  </article>);
}
