'use client';
import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import ImportWord from '../../../lib/ImportWord';
import Taxonomy from '../../../lib/Taxonomy';
import { Guard } from '../../../lib/ui';

function Folders() {
  const [ds, setDs] = useState([]);
  const [posts, setPosts] = useState([]);
  const [ten, setTen] = useState('');
  const [msg, setMsg] = useState('');
  const [mo, setMo] = useState(null);
  const [chon, setChon] = useState([]);
  const [cha, setCha] = useState('');
  const goc = ds.filter(f => !f.parent_id);
  const cay = goc.flatMap(f => [f, ...ds.filter(c => c.parent_id === f.id)]);
  const gom = (id) => [id, ...ds.filter(c => c.parent_id === id).map(c => c.id)];
  const tai = async () => {
    setDs((await supabase.from('folders').select('*').order('name')).data || []);
    setPosts((await supabase.from('posts').select('id,title,post_date,folder_id,published').order('post_date')).data || []);
  };
  useEffect(() => { tai(); }, []);
  const lam = async (q) => { const { error } = await q; setMsg(error ? error.message : '✅'); tai(); };
  const congKhai = (v, id) => {
    if (!confirm(v ? 'Công khai các bài này?' : 'Chuyển các bài này về nháp?')) return;
    const q = supabase.from('posts').update({ published: v }).eq('published', !v);
    lam(id ? q.in('folder_id', gom(id)) : q);
  };
  return (<>
    <h1>🏷️ Categories & Tags</h1>
    <Taxonomy />
    <h2>📁 Thư mục</h2>
    <form onSubmit={e => { e.preventDefault(); lam(supabase.from('folders').insert({ name: ten.trim(), parent_id: cha ? +cha : null })); setTen(''); }}>
      <input placeholder="Tên thư mục (vd: Tuần 3 tháng 9)" value={ten} onChange={e => setTen(e.target.value)} required />
      <select aria-label="Nằm trong" value={cha} onChange={e => setCha(e.target.value)}>
        <option value="">Thư mục lớn (không nằm trong đâu)</option>
        {goc.map(f => <option key={f.id} value={f.id}>Nằm trong: {f.name}</option>)}
      </select>{' '}
      <button>+ Thêm thư mục</button> {msg}
    </form>
    <p><button onClick={() => congKhai(true)}>Công khai TẤT CẢ bài nháp ({posts.filter(p => !p.published).length})</button></p>
    {cay.map(f => { const b = posts.filter(p => gom(f.id).includes(p.folder_id)); return (
      <div className="card" key={f.id} style={{ marginLeft: f.parent_id ? 28 : 0 }}><strong>{f.parent_id ? '↳ ' : '📁 '}{f.name}</strong> <small>{b.length} bài, {b.filter(p => !p.published).length} nháp</small><br />
        {gom(f.id).length === 1 && <select aria-label="Chuyển thư mục" value={f.parent_id || ''}
          onChange={e => lam(supabase.from('folders').update({ parent_id: e.target.value ? +e.target.value : null }).eq('id', f.id))}>
          <option value="">Thư mục lớn</option>
          {goc.filter(g => g.id !== f.id).map(g => <option key={g.id} value={g.id}>Nằm trong: {g.name}</option>)}
        </select>}{' '}
        <button onClick={() => { setMo(mo === f.id ? null : f.id); setChon([]); }}>{mo === f.id ? 'Đóng' : '➕ Thêm bài'}</button>{' '}
        <button onClick={() => congKhai(true, f.id)}>Công khai cả thư mục</button>{' '}
        <button onClick={() => congKhai(false, f.id)}>Ẩn cả thư mục</button>{' '}
        <button onClick={() => confirm('Xóa thư mục? Bài viết vẫn được giữ.') && lam(supabase.from('folders').delete().eq('id', f.id))}>Xóa</button>
        {mo === f.id && <div>
          <h3>Chọn bài có sẵn</h3>
          <div style={{ maxHeight: 320, overflowY: 'auto' }}>
            {posts.filter(p => p.folder_id !== f.id).map(p => (<label key={p.id} style={{ display: 'block' }}>
              <input type="checkbox" checked={chon.includes(p.id)} onChange={e => setChon(e.target.checked ? [...chon, p.id] : chon.filter(x => x !== p.id))} />{' '}
              {p.post_date.split('-').reverse().join('/')} · {p.title}
              <small> {ds.find(x => x.id === p.folder_id)?.name}</small>
            </label>))}
          </div>
          <button disabled={!chon.length} onClick={() => { lam(supabase.from('posts').update({ folder_id: f.id }).in('id', chon)); setChon([]); }}>Chuyển {chon.length} bài vào đây</button>
          <ImportWord thuMuc={f.id} xong={tai} />
        </div>}
      </div>); })}
  </>);
}
export default function Page() { return <Guard><Folders /></Guard>; }
