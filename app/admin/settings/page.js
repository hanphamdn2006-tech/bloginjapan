'use client';
import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { Guard, useUI } from '../../../lib/ui';
import { SOCIAL } from '../../../lib/data';
import Taxonomy from '../../../lib/Taxonomy';

const TABS = ['General', 'Profile', 'Appearance', 'Blog', 'Categories & Tags', 'Security', 'Backup & Data'];
const NHAN = { General: 'Chung', Profile: 'Hồ sơ', Appearance: 'Giao diện', Blog: 'Blog', 'Categories & Tags': 'Chủ đề & Thẻ', Security: 'Bảo mật', 'Backup & Data': 'Sao lưu & Dữ liệu' };
function Settings() {
  const { user } = useUI();
  const [tab, setTab] = useState('General');
  const [s, setS] = useState(null);
  const [msg, setMsg] = useState('');
  useEffect(() => { supabase.from('settings').select('*').maybeSingle().then(({ data, error }) => { setS(data); if (error) setMsg(error.message); }); }, []);
  if (!s) return <p>{msg || '…'}</p>;
  const set = (k, v) => setS(o => ({ ...o, [k]: v }));
  const O = (k, nhan, type = 'text') => <label key={k}>{nhan}<input type={type} value={s[k] || ''} onChange={e => set(k, e.target.value)} /></label>;



async function luu(e) {
  e.preventDefault();

  try {
    // Chỉ dịch tự động khi lưu tab Hồ sơ
    if (tab === 'Profile') {
      setMsg('Đang dịch nội dung hồ sơ...');

      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError || !sessionData.session) {
        throw new Error('Phiên đăng nhập đã hết hạn.');
      }

      const response = await fetch('/api/translate-profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionData.session.access_token}`
        },
        body: JSON.stringify({
          sidebar_bio_vi: s.sidebar_bio_vi || '',
          bio_vi: s.bio_vi || ''
        })
      });

      const translations = await response.json();

      if (!response.ok) {
        throw new Error(
          translations.error || 'Không thể dịch nội dung.'
        );
      }

      const updated = {
        ...s,
        ...translations
      };

      setMsg('Đang lưu hồ sơ...');

      const { error } = await supabase
        .from('settings')
        .update(updated)
        .eq('id', 1);

      if (error) throw error;

      setS(updated);
      setMsg('✅ Đã dịch và lưu hồ sơ thành công!');
    } else {
      // Các tab khác chỉ lưu, không gọi Gemini
      setMsg('Đang lưu cài đặt...');

      const { error } = await supabase
        .from('settings')
        .update(s)
        .eq('id', 1);

      if (error) throw error;

      setMsg('✅ Đã lưu cài đặt thành công!');
    }

  } catch (error) {
    setMsg('❌ ' + error.message);
  }
}

  async function anh(e, cot) {
    const file = e.target.files[0];
    if (!file) return;
    const path = `${cot}-${Date.now()}.${file.name.split('.').pop()}`;
    const { error } = await supabase.storage.from('files').upload(path, file);
    if (error) return setMsg(error.message);
    set(cot, supabase.storage.from('files').getPublicUrl(path).data.publicUrl);
    setMsg('Ảnh đã tải lên, hãy bấm Lưu');
  }
  const Anh = (cot, nhan) => <><p>{nhan}: <input type="file" accept="image/*" onChange={e => anh(e, cot)} /></p>
    {s[cot] && <img className={cot === 'avatar' ? 'avatar' : ''} src={s[cot]} alt={nhan} />}</>;

  async function doiMatKhau(e) {
    e.preventDefault();
    const form = e.target, d = new FormData(form);
    if (d.get('moi') !== d.get('lai')) return setMsg('Hai mật khẩu mới không khớp');
    const cu = await supabase.auth.signInWithPassword({ email: user.email, password: d.get('cu') });
    if (cu.error) return setMsg('Mật khẩu hiện tại không đúng');
    const { error } = await supabase.auth.updateUser({ password: d.get('moi') });
    setMsg(error ? error.message : '✅ Đã đổi mật khẩu');
    if (!error) form.reset();
  }
  async function saoLuu() {
    const out = {};
    for (const b of ['posts', 'folders', 'topics', 'settings']) {
      const { data, error } = await supabase.from(b).select('*');
      if (error) return setMsg(error.message);
      out[b] = data;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' }));
    a.download = `sao-luu-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  }
  // Chỉ thêm lại những bài đang thiếu (trùng tiêu đề + ngày thì bỏ qua), không ghi đè
  async function khoiPhuc(e) {
    try {
      const { posts } = JSON.parse(await e.target.files[0].text());
      const co = await supabase.from('posts').select('title,post_date');
      if (co.error) throw co.error;
      const da = new Set(co.data.map(p => p.title + p.post_date));
      const thieu = posts.filter(p => !da.has(p.title + p.post_date)).map(({ title, category, post_date, content, published, tags }) => ({ title, category, post_date, content, published, tags }));
      if (thieu.length) { const { error } = await supabase.from('posts').insert(thieu); if (error) throw error; }
      setMsg(`✅ Đã khôi phục ${thieu.length} bài`);
    } catch (err) { setMsg('Lỗi: ' + err.message); }
    e.target.value = '';
  }

  return (<>
    <h1>⚙️ Settings</h1>
    <div className="filters">{TABS.map(x => <button key={x} aria-pressed={tab === x} onClick={() => { setTab(x); setMsg(''); }}>{NHAN[x]}</button>)}</div>
    <p role="status">{msg}</p>
    {['General', 'Profile', 'Appearance', 'Blog'].includes(tab) && <form className="card" onSubmit={luu}>
      {tab === 'General' && [O('site', 'Tên trang web'), O('slogan', 'Khẩu hiệu')]}
      {tab === 'Profile' && <>
  {Anh('avatar', 'Ảnh đại diện')}
  {O('owner', 'Tên hiển thị')}
  <h3>Sidebar Bio – Giới thiệu ngắn</h3>

<label>
  Nội dung tiếng Việt
  <textarea
    rows="3"
    value={s.sidebar_bio_vi || ''}
    onChange={e => set('sidebar_bio_vi', e.target.value)}
    placeholder="Nhập phần giới thiệu ngắn bằng tiếng Việt..."
  />
</label>

<hr />

<h3>About Content – Giới thiệu đầy đủ</h3>

<label>
  Nội dung tiếng Việt
  <textarea
    rows="8"
    value={s.bio_vi || ''}
    onChange={e => set('bio_vi', e.target.value)}
    placeholder="Nhập nội dung giới thiệu bản thân bằng tiếng Việt..."
  />
</label>
  {O('email', 'Email liên hệ', 'email')}
  {O('phone', 'Số điện thoại (để trống nếu không muốn công khai)')}

  {SOCIAL.map(([k, l]) => O(k, `Link ${l} (https://…)`))}
</>}
      {tab === 'Appearance' && <>{Anh('banner', 'Banner (ảnh ngang, không có chữ)')}{O('accent', 'Màu nhấn (chế độ sáng)', 'color')}</>}
      {tab === 'Blog' && <>
        <label><input type="checkbox" checked={!!s.show_author} onChange={e => set('show_author', e.target.checked)} /> Hiện tác giả và thời gian đọc trên thẻ bài</label>
        <label>Thứ tự bài mặc định<select value={s.default_sort || 'recent'} onChange={e => set('default_sort', e.target.value)}>
          <option value="recent">Mới nhất trước</option><option value="oldest">Cũ nhất trước</option></select></label></>}
      <p><button>Lưu</button></p>
    </form>}
    {tab === 'Categories & Tags' && <Taxonomy />}
    {tab === 'Security' && <div className="card"><p>Tài khoản: {user.email}</p>
      <form onSubmit={doiMatKhau}>
        {[['cu', 'Mật khẩu hiện tại'], ['moi', 'Mật khẩu mới (ít nhất 8 ký tự)'], ['lai', 'Nhập lại mật khẩu mới']].map(([n, l]) =>
          <input key={n} name={n} type="password" placeholder={l} aria-label={l} minLength={n === 'cu' ? undefined : 8} required />)}
        <button>Đổi mật khẩu</button>
      </form>
      <p><button onClick={() => supabase.auth.signOut({ scope: 'global' })}>Đăng xuất mọi thiết bị</button></p></div>}
    {tab === 'Backup & Data' && <div className="card">
      <p><button onClick={saoLuu}>⬇️ Tải bản sao lưu (.json)</button></p>
      <p>Khôi phục bài bị thiếu: <input type="file" accept=".json" onChange={khoiPhuc} /></p>
      <p><small>Bản sao lưu gồm bài viết, thư mục, chủ đề, cài đặt. Không gồm file ảnh và PDF. Khôi phục chỉ thêm lại bài viết.</small></p></div>}
  </>);
}
export default function Page() { return <Guard><Settings /></Guard>; }
