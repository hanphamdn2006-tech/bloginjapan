'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from './supabase';

// [Việt, English, 日本語]
const T = {
  blog: ['Trang chủ', 'Home', 'ホーム'], contact: ['Liên hệ', 'Contact', 'お問い合わせ'],
  admin: ['Quản trị', 'Admin', '管理'], folders: ['Thư mục', 'Folders', 'フォルダー'],
  imp: ['Nhập file Word', 'Import Word', 'Word取込'], settings: ['Trang trí', 'Appearance', '外観'],
  stats: ['Thống kê', 'Statistics', '統計'], logout: ['Đăng xuất', 'Log out', 'ログアウト'],
  search: ['Tìm kiếm…', 'Search…', '検索…'], all: ['Tất cả', 'All', 'すべて'],
  nhatky: ['Nhật ký du học', 'Diary', '留学日記'], baocao: ['Báo cáo học tập', 'Reports', '学習報告'],
  week: ['Theo tuần', 'By week', '週別'], month: ['Theo tháng', 'By month', '月別'], year: ['Theo năm', 'By year', '年別'],
  title: ['Nhật ký du học Nhật Bản', 'My Study Abroad in Japan', '日本留学日記'],
  empty: ['Chưa có bài.', 'No posts yet.', '記事はありません。'], copy: ['Sao chép liên kết', 'Copy link', 'リンクをコピー'],
};
const Ctx = createContext(null);
export const useUI = () => useContext(Ctx);

export default function Shell({ children }) {
  const [lang, setLang] = useState(0);
  const [theme, setTheme] = useState('light');
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [user, setUser] = useState(undefined);
  const path = usePathname();
  const router = useRouter();
  const t = (k) => T[k][lang];

  useEffect(() => {
    try {
      setLang(Number(localStorage.getItem('lang')) || 0);
      setTheme(localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
    } catch {}
    setOpen(innerWidth > 800);
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user || null));
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => {
    if (innerWidth <= 800) setOpen(false);
    if (user === null) supabase.rpc('hit', { p: path }).then(() => {});
  }, [path, user === null]);
  const luu = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

  const links = [['/blog', '🏠', 'blog'], ['/contact', '✉️', 'contact'], ['/admin', '✏️', 'admin'],
    ...(user ? [['/admin/folders', '📁', 'folders'], ['/admin/settings', '🎨', 'settings'], ['/admin/stats', '📊', 'stats']] : [])];

  return (<Ctx.Provider value={{ lang, t, q, user }}>
    <header className="top">
      <button aria-label="Menu" onClick={() => setOpen(!open)}>☰</button>
      <input className="search" aria-label={t('search')} placeholder={t('search')} value={q}
        onChange={e => { setQ(e.target.value); if (path !== '/blog') router.push('/blog'); }} />
      <select aria-label="Language" value={lang} onChange={e => { setLang(+e.target.value); luu('lang', e.target.value); }}>
        <option value="0">VI</option><option value="1">EN</option><option value="2">日本語</option>
      </select>
      <button aria-label="Sáng / tối" onClick={() => { const v = theme === 'dark' ? 'light' : 'dark'; setTheme(v); luu('theme', v); }}>{theme === 'dark' ? '☀️' : '🌙'}</button>
    </header>
    <div className="shell">
      {open && <aside>
        {links.map(([h, i, k]) => <Link key={h} href={h} className={path === h ? 'on' : ''}>{i} {t(k)}</Link>)}
        {user && <button onClick={() => supabase.auth.signOut()}>🚪 {t('logout')}</button>}
      </aside>}
      <main>{children}</main>
    </div>
  </Ctx.Provider>);
}

export function Guard({ children }) {
  const { user } = useUI();
  if (user === undefined) return <p>…</p>;
  return user ? children : <p><Link href="/admin">Hãy đăng nhập trước.</Link></p>;
}
