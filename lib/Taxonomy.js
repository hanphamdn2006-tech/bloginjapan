'use client';
import { useEffect, useState } from 'react';
import { supabase } from './supabase';

export default function Taxonomy() {
  const [topics, setTopics] = useState([]);
  const [posts, setPosts] = useState([]);
  const [ten, setTen] = useState('');
  const [msg, setMsg] = useState('');
  const tai = async () => {
    setTopics((await supabase.from('topics').select('*').order('name')).data || []);
    setPosts((await supabase.from('posts').select('id,tag,tags')).data?.map(p => ({ ...p, tags: p.tags || [] })) || []);
  };
  useEffect(() => { tai(); }, []);
  const lam = async (q) => { const { error } = await q; setMsg(error ? error.message : '✅'); tai(); };
  const tags = [...new Set(posts.flatMap(p => p.tags))].sort();
  async function doiTag(cu, moi) {
    for (const p of posts.filter(x => x.tags.includes(cu))) {
      const ds = [...new Set(p.tags.map(x => x === cu ? moi : x).filter(Boolean))];
      const { error } = await supabase.from('posts').update({ tags: ds }).eq('id', p.id);
      if (error) return setMsg(error.message);
    }
    tai();
  }
  return (<>
    <h2>Categories (chủ đề)</h2>
    <form onSubmit={e => { e.preventDefault(); lam(supabase.from('topics').insert({ key: 't' + Date.now(), name: ten.trim() })); setTen(''); }}>
      <input placeholder="Tên chủ đề mới" value={ten} onChange={e => setTen(e.target.value)} required />
      <button>+ Thêm chủ đề</button> {msg}
    </form>
    {topics.map(c => (<div className="card" key={c.key}>
      <strong>{c.name}</strong> <small>{posts.filter(p => p.tag === c.key).length} bài</small>{' '}
      <button onClick={() => { const v = prompt('Tên mới', c.name)?.trim(); if (v) lam(supabase.from('topics').update({ name: v }).eq('key', c.key)); }}>Đổi tên</button>{' '}
      {c.key !== 'other' && <button onClick={() => confirm('Xóa chủ đề? Bài sẽ chuyển sang "Khác".') && lam(supabase.from('topics').delete().eq('key', c.key))}>Xóa</button>}
    </div>))}
    <h2>Tags</h2>
    {!tags.length && <p>Chưa có tag. Thêm tag khi viết bài ở Manage Posts.</p>}
    {tags.map(x => (<div className="card" key={x}>#{x} <small>{posts.filter(p => p.tags.includes(x)).length} bài</small>{' '}
      <button onClick={() => { const v = prompt('Tên mới', x)?.trim(); if (v) doiTag(x, v); }}>Đổi tên</button>{' '}
      <button onClick={() => confirm('Gỡ tag này khỏi mọi bài?') && doiTag(x, '')}>Xóa</button>
    </div>))}
  </>);
}
