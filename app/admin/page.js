'use client';
import { useEffect, useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useTopics } from '../../lib/data';
import ImportWord from '../../lib/ImportWord';
import { supabase, LOAI } from '../../lib/supabase';

const TRONG = { title: '', category: 'nhatky', post_date: '', content: '', published: false, folder_id: null, tag: 'other', tags: [] };

export default function Admin() {
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [f, setF] = useState(TRONG);
  const TAGS = useTopics();
  const [folders, setFolders] = useState([]);
  const [msg, setMsg] = useState('');
  const set = (k, v) => setF(old => ({ ...old, [k]: v }));
  const tai = () => supabase.from('posts').select('*').order('post_date', { ascending: false })
    .then(({ data }) => setPosts(data || []));

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user || null));
    return () => data.subscription.unsubscribe();
  }, []);
  const taiLai = () => { tai(); supabase.from('folders').select('*').order('name').then(({ data }) => setFolders(data || [])); };
  useEffect(() => { if (user) taiLai(); }, [user?.id]);

  async function dangNhap(e) {
    e.preventDefault();
    const d = new FormData(e.target);
    const { error } = await supabase.auth.signInWithPassword({ email: d.get('email'), password: d.get('pass') });
    setMsg(error ? error.message : '');
  }
  async function luu(e) {
    e.preventDefault();
    const { id, ...row } = f;
    row.tags = [...new Set((row.tags || []).map(x => x.trim()).filter(Boolean))];
    const q = id ? supabase.from('posts').update(row).eq('id', id) : supabase.from('posts').insert(row);
    const { error } = await q;
    setMsg(error ? error.message : 'Đã lưu');
    if (!error) { setF(TRONG); tai(); }
  }
  async function xoa(id) {
    if (!confirm('Xóa bài này?')) return;
    const { error } = await supabase.from('posts').delete().eq('id', id);
    setMsg(error ? error.message : 'Đã xóa');
    tai();
  }
  async function taiTep(e) {
    const file = e.target.files[0];
    if (!file) return;
    const path = Date.now() + '.' + file.name.split('.').pop();
    const { error } = await supabase.storage.from('files').upload(path, file);
    if (error) return setMsg(error.message);
    const url = supabase.storage.from('files').getPublicUrl(path).data.publicUrl;
    const md = file.type.startsWith('image/') ? `![Ảnh](${url})` : `[Tải ${file.name}](${url})`;
    setF(old => ({ ...old, content: old.content + '\n\n' + md }));
    e.target.value = '';
  }

  if (!user) return (<form onSubmit={dangNhap}>
    <h1>Đăng nhập</h1>
    <input name="email" type="email" placeholder="Email" required />
    <input name="pass" type="password" placeholder="Mật khẩu" required />
    <button>Đăng nhập</button><p>{msg}</p>
  </form>);

  return (<>
    <h1>{f.id ? 'Sửa bài' : 'Bài mới'}</h1>
    <form onSubmit={luu}>
      <input placeholder="Tiêu đề" value={f.title} onChange={e => set('title', e.target.value)} required />
      <select value={f.category} onChange={e => set('category', e.target.value)}>
        {Object.entries(LOAI).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select>
      <select aria-label="Chủ đề" value={f.tag || 'other'} onChange={e => set('tag', e.target.value)}>
        {Object.entries(TAGS).map(([k, [, ten]]) => <option key={k} value={k}>Chủ đề: {ten[0]}</option>)}
      </select>
      <input aria-label="Tags" placeholder="Tags, cách nhau bằng dấu phẩy (vd: Kyoto, lễ hội)" value={(f.tags || []).join(',')} onChange={e => set('tags', e.target.value.split(','))} />
      <select aria-label="Thư mục" value={f.folder_id || ''} onChange={e => set('folder_id', e.target.value ? +e.target.value : null)}>
        <option value="">(Không thư mục)</option>
        {folders.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}
      </select>
      <input type="date" value={f.post_date} onChange={e => set('post_date', e.target.value)} required />
      <div>
        {[['+ Tiêu đề nhỏ', '## Tiêu đề nhỏ'], ['+ Câu đáng nhớ', '> Điều mình nhớ nhất…'], ['+ Đường ngăn', '---']].map(([ten, mau]) =>
          <button type="button" key={ten} onClick={() => setF(o => ({ ...o, content: o.content + '\n\n' + mau + '\n\n' }))}>{ten}</button>)}
      </div>
      <textarea rows="12" placeholder="Nội dung" value={f.content} onChange={e => set('content', e.target.value)} />
      <label>Chèn ảnh / PDF: <input type="file" accept="image/*,.pdf" onChange={taiTep} /></label>
      <p><label><input type="checkbox" checked={f.published} onChange={e => set('published', e.target.checked)} /> Công khai</label></p>
      <button>Lưu</button> {f.id && <button type="button" onClick={() => setF(TRONG)}>Hủy</button>} {msg}
    </form>
    <ImportWord xong={taiLai} />
    <h2>Xem trước</h2>
    <article><h1>{f.title}</h1><Markdown remarkPlugins={[remarkGfm]}>{f.content}</Markdown></article>
    <h2>Các bài đã viết</h2>
    {posts.map(p => (<div className="card" key={p.id}>
      {p.title} <small>({p.published ? 'công khai' : 'nháp'})</small><br />
      <button onClick={() => { setF(p); scrollTo(0, 0); }}>Sửa</button> <button onClick={() => xoa(p.id)}>Xóa</button>
    </div>))}
  </>);
}
