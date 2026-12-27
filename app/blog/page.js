'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import { useUI } from '../../lib/ui';
import { useTopics } from '../../lib/data';
import { LayoutGrid, ArrowRight } from 'lucide-react';

const anhBia = (s) => s.match(/!\[[^\]]*\]\((https?:[^)\s]+)\)/)?.[1];
const boDau = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
export default function Blog() {
  const { t, q, lang, loc, setLoc, set } = useUI();
  const TAGS = useTopics();
  const { loai, tag, sort } = loc;
  const doi = (v) => setLoc(o => ({ ...o, ...v }));
  const [data, setData] = useState(null);
  const [tm, setTm] = useState('');
  const [tuan, setTuan] = useState('');
  const [nam, setNam] = useState('');
  useEffect(() => {
    Promise.all([
      supabase.from('posts').select('*').eq('published', true).order('post_date', { ascending: false }),
      supabase.from('folders').select('*').order('name'),
      supabase.rpc('popular'),
    ]).then(([p, f, v]) => setData({ posts: p.data || [], folders: f.data || [], views: Object.fromEntries((v.data || []).map(x => [x.id, x.views])) }));
  }, []);
  if (!data) return <p>…</p>;
  const ds = data.posts.filter(p => (!nam || p.post_date.startsWith(nam)) && (!loai || p.category === loai) && (!tag || p.tag === tag) && (tuan ? p.folder_id === +tuan : !tm || p.folder_id === +tm || data.folders.some(f => f.id === p.folder_id && f.parent_id === +tm))
    && boDau(p.title + ' ' + p.content + ' ' + (p.tags || []).join(' ')).includes(boDau(q)));
  const xep = (a, b) => a.name.localeCompare(b.name, 'vi', { numeric: true }); // Tuần 2 < Tuần 10, Tháng 9 < Tháng 10
  const cacThang = data.folders.filter(f => !f.parent_id).sort(xep);
  const cacTuan = data.folders.filter(f => f.parent_id === +tm).sort(xep);
  const cacNam = [...new Set(data.posts.map(p => p.post_date.slice(0, 4)))];
  if (set.default_sort === 'oldest' && sort !== 'popular') ds.reverse();
  if (sort === 'popular') ds.sort((a, b) => (data.views[b.id] || 0) - (data.views[a.id] || 0));
  const chu = (md) => md.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[#>*_|`\\-]+/g, ' ').trim();
  return (<>
    <header className="hero" style={set.banner ? { backgroundImage: `linear-gradient(90deg,#3a1d4a66,#0000 70%), url("${set.banner}")` } : undefined}>
      <h1>{set.site || 'HanaJournal'} 🌸</h1><p>{set.slogan}</p>
    </header>
    <div className="filters">
      <button aria-pressed={!tag} onClick={() => doi({ tag: '', loai: '', sort: 'recent' })}><LayoutGrid size={18} />{t('all')}</button>
      {Object.entries(TAGS).map(([k, [I, ten]]) => <button key={k} aria-pressed={tag === k} onClick={() => doi({ tag: k })}><I size={18} />{ten[lang]}</button>)}
    </div>
    <div className="filters nho">
      <select aria-label={t('cats')} value={loai} onChange={e => doi({ loai: e.target.value })}>
        <option value="">{t('cats')}: {t('all')}</option><option value="nhatky">{t('nhatky')}</option><option value="baocao">{t('baocao')}</option>
      </select>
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
    <div className="grid">
      {ds.map(p => { const [I, ten] = TAGS[p.tag] || TAGS.other; const bia = anhBia(p.content); return (
        <Link className="post" href={`/blog/${p.id}`} key={p.id}>
          <div className="cover">
            {bia ? <img src={bia} alt="" loading="lazy" /> : <span>🌸</span>}
            <em><I size={14} />{ten[lang]}</em><em>{p.post_date.split('-').reverse().join('/')}</em>
          </div>
          <div className="body">
            <strong>{p.title}</strong><p>{chu(p.content).slice(0, 120)}</p>
            {set.show_author !== false && <div className="tacgia">
              {set.avatar && <img src={set.avatar} alt="" />}<span>{set.owner}</span>
              <small>{Math.max(1, Math.round(chu(p.content).split(/\s+/).length / 200))} min read</small><ArrowRight size={18} />
            </div>}
          </div>
        </Link>); })}
    </div>
  </>);
}
