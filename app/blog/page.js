'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import { useUI } from '../../lib/ui';

const anhBia = (s) => s.match(/!\[[^\]]*\]\((https?:[^)\s]+)\)/)?.[1];
const boDau = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
export default function Blog() {
  const { t, q, lang } = useUI();
  const [data, setData] = useState(null);
  const [loai, setLoai] = useState('');
  const [tm, setTm] = useState('');
  const [tuan, setTuan] = useState('');
  const [nam, setNam] = useState('');
  useEffect(() => {
    Promise.all([
      supabase.from('posts').select('*').eq('published', true).order('post_date', { ascending: false }),
      supabase.from('folders').select('*').order('name'),
      supabase.from('settings').select('*').maybeSingle(),
    ]).then(([p, f, s]) => setData({ posts: p.data || [], folders: f.data || [], st: s.data || {} }));
  }, []);
  if (!data) return <p>…</p>;
  const ds = data.posts.filter(p => (!nam || p.post_date.startsWith(nam)) && (!loai || p.category === loai) && (tuan ? p.folder_id === +tuan : !tm || p.folder_id === +tm || data.folders.some(f => f.id === p.folder_id && f.parent_id === +tm))
    && boDau(p.title + ' ' + p.content).includes(boDau(q)));
  const xep = (a, b) => a.name.localeCompare(b.name, 'vi', { numeric: true }); // Tuần 2 < Tuần 10, Tháng 9 < Tháng 10
  const cacThang = data.folders.filter(f => !f.parent_id).sort(xep);
  const cacTuan = data.folders.filter(f => f.parent_id === +tm).sort(xep);
  const nhom = (d) => `${d.slice(5, 7)}/${d.slice(0, 4)}`;
  const cacNam = [...new Set(data.posts.map(p => p.post_date.slice(0, 4)))]; // tự thêm khi có bài năm mới
  const cacNhom = [...new Set(ds.map(p => nhom(p.post_date)))];
  return (<>
    <header className={data.st.banner ? 'hero anh' : 'hero'} style={data.st.banner ? { backgroundImage: `linear-gradient(#0005,#0007), url("${data.st.banner}")` } : undefined}>
      <h1>🌸 {t('title')}</h1>
      <p>{data.st.owner} · 09 – 12/2026</p>
    </header>
    <div className="filters">
      {['', 'nhatky', 'baocao'].map(k => <button key={k} aria-pressed={loai === k} onClick={() => setLoai(k)}>{t(k || 'all')}</button>)}
      <select aria-label={t('folders')} value={tm} onChange={e => { setTm(e.target.value); setTuan(''); }}>
        <option value="">📁 {t('all')}</option>
        {cacThang.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
      </select>
      {cacTuan.length > 0 && <select aria-label="Tuần" value={tuan} onChange={e => setTuan(e.target.value)}>
        <option value="">{['Tất cả các tuần', 'All weeks', 'すべての週'][lang]}</option>
        {cacTuan.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
      </select>}
      <select aria-label="Năm" value={nam} onChange={e => setNam(e.target.value)}>
        <option value="">{['Tất cả các năm', 'All years', 'すべての年'][lang]}</option>
        {cacNam.map(n => <option key={n} value={n}>{n}</option>)}
      </select>
    </div>
    {!ds.length && <p>{t('empty')}</p>}
    {cacNhom.map(g => (<section key={g}>
      <h2 className="month">{g}</h2>
      <div className="grid">
        {ds.filter(p => nhom(p.post_date) === g).map(p => (
          <Link className="post" href={`/blog/${p.id}`} key={p.id}>
            {anhBia(p.content) ? <img className="cover" src={anhBia(p.content)} alt="" loading="lazy" />
              : <span className="cover">{p.category === 'baocao' ? '📚' : '🌸'}</span>}
            <div className="body"><small>{p.post_date.split('-').reverse().join('/')} · {t(p.category)}</small><strong>{p.title}</strong></div>
          </Link>))}
      </div>
    </section>))}
  </>);
}
