'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import { useUI } from '../../lib/ui';
import { useTopics } from '../../lib/data';

export default function Archive() {
  const { t, lang, setLoc } = useUI();
  const router = useRouter();
  const TAGS = useTopics();
  const [ds, setDs] = useState([]);
  useEffect(() => { supabase.from('posts').select('id,title,post_date').eq('published', true).order('post_date', { ascending: false }).then(({ data }) => setDs(data || [])); }, []);
  const thang = [...new Set(ds.map(p => p.post_date.slice(0, 7)))];
  return (<article><h1>{t('archive')}</h1>
    <div className="filters">{Object.entries(TAGS).map(([k, [I, ten]]) =>
      <button key={k} onClick={() => { setLoc(o => ({ ...o, loai: '', tag: k })); router.push('/blog'); }}><I size={18} />{ten[lang]}</button>)}</div>
    {thang.map(m => <details key={m}><summary>{m.split('-').reverse().join('/')} ({ds.filter(p => p.post_date.startsWith(m)).length})</summary>
      {ds.filter(p => p.post_date.startsWith(m)).map(p => <p key={p.id}><Link href={`/blog/${p.id}`}>{p.title}</Link></p>)}
    </details>)}
  </article>);
}
