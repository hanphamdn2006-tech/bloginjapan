'use client';
import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { Guard } from '../../../lib/ui';

function Settings() {
  const [s, setS] = useState(null);
  const [msg, setMsg] = useState('');
  useEffect(() => { supabase.from('settings').select('*').maybeSingle().then(({ data, error }) => { setS(data); if (error) setMsg(error.message); }); }, []);
  if (!s) return <p>{msg || '…'}</p>;
  async function banner(e) {
    const file = e.target.files[0];
    if (!file) return;
    const path = `banner-${Date.now()}.${file.name.split('.').pop()}`;
    const { error } = await supabase.storage.from('files').upload(path, file);
    if (error) return setMsg(error.message);
    setS(o => ({ ...o, banner: supabase.storage.from('files').getPublicUrl(path).data.publicUrl }));
    setMsg('Ảnh đã tải lên, hãy bấm Lưu');
  }
  async function luu(e) {
    e.preventDefault();
    const { error } = await supabase.from('settings').update(s).eq('id', 1);
    setMsg(error ? error.message : '✅ Đã lưu');
  }
  return (<form onSubmit={luu}>
    <h1>🎨 Trang trí</h1>
    <p>Ảnh banner: <input type="file" accept="image/*" onChange={banner} /></p>
    {s.banner && <img src={s.banner} alt="Banner hiện tại" />}
    {[['owner', 'Tên hiển thị'], ['email', 'Email liên hệ'], ['facebook', 'Link Facebook (https://…)']].map(([k, l]) =>
      <input key={k} placeholder={l} aria-label={l} value={s[k] || ''} onChange={e => setS({ ...s, [k]: e.target.value })} />)}
    <button>Lưu</button> {msg}
  </form>);
}
export default function Page() { return <Guard><Settings /></Guard>; }
