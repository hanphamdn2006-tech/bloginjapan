'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from './supabase';
import { Check, ChevronDown, Languages, ArrowUp, Info } from 'lucide-react';
import { FaFacebook, FaInstagram, FaLinkedin, FaGithub } from 'react-icons/fa6';
import { useSettings, Social } from './data';
import { Menu, Search, User, Sun, Moon, LayoutGrid, CalendarDays, Flame, Tags, FileText, BarChart3, Settings, CircleUser, LogOut, Mail } from 'lucide-react';

// [Việt, English, 日本語]
const T = {
  blog: ['Trang chủ', 'Home', 'ホーム'], nav_blog: ['Nhật ký', 'Blog', 'ブログ'], report: ['Báo cáo', 'Report', 'レポート'],
  about: ['Giới thiệu', 'About', '私について'], cats: ['Danh mục', 'Categories', 'カテゴリー'], recent: ['Bài mới', 'Recent Posts', '新着'],
  popular: ['Xem nhiều', 'Popular Posts', '人気'], archive: ['Lưu trữ', 'Tags & Archive', 'アーカイブ'], more: ['Xem thêm', 'Learn more', '詳しく'],
  posts: ['Quản lý bài viết', 'Manage Posts', '記事管理'], profile: ['Hồ sơ', 'Profile', 'プロフィール'], contact: ['Liên hệ', 'Contact', 'お問い合わせ'],
  admin: ['Quản trị', 'Admin', '管理'], folders: ['Chủ đề & Thẻ', 'Categories & Tags', 'カテゴリーとタグ'],
  imp: ['Nhập file Word', 'Import Word', 'Word取込'], settings: ['Cài đặt', 'Settings', '設定'],
  stats: ['Thống kê', 'Analytics', '統計'], logout: ['Đăng xuất', 'Log out', 'ログアウト'],
  search: ['Tìm kiếm…', 'Search…', '検索…'], all: ['Tất cả', 'All', 'すべて'],
  nhatky: ['Nhật ký du học', 'Diary', '留学日記'], baocao: ['Báo cáo học tập', 'Reports', '学習報告'],
  week: ['Theo tuần', 'By week', '週別'], month: ['Theo tháng', 'By month', '月別'], year: ['Theo năm', 'By year', '年別'],
  title: ['Nhật ký du học Nhật Bản', 'My Study Abroad in Japan', '日本留学日記'],
  empty: ['Chưa có bài.', 'No posts yet.', '記事はありません。'], copy: ['Sao chép liên kết', 'Copy link', 'リンクをコピー'],
  footer_desc: [
  'Hãy mơ lớn hơn, khám phá nhiều hơn.',
  'Dream bigger, explore more.',
  '大きな夢を持ち、もっと探求しよう。'
],
footer_about: [
  'Chung',
  'Explore',
  'メニュー'
],
footer_follow: [
  'Theo dõi tôi!',
  'Follow me!',
  'フォローしてください！'
],
footer_phone: [
  'SĐT',
  'Phone',
  '電話番号'
],
footer_email: ['Email', 'Email', 'メール'],
contact_email: ['Email', 'Email', 'メール'],
contact_phone: ['SĐT', 'Phone', '電話番号'],
header_tagline: [
  'Mơ ước • Khám phá • Chia sẻ',
  'Dream • Explore • Share',
  '夢 • 探索 • 共有'
],
theme: ['Chuyển giao diện sáng/tối', 'Toggle light/dark mode', 'ライト・ダークモード切替'],
menu: ['Mở/đóng menu', 'Toggle menu', 'メニューを開閉'],
backtop: ['Lên đầu trang', 'Back to top', 'ページの先頭へ'],
loading: ['Đang tải...', 'Loading...', '読み込み中...'],
login_required: [
  'Hãy đăng nhập trước.',
  'Please log in first.',
  '先にログインしてください。'
],
footer_portfolio: [
  'Portfolio',
  'Portfolio',
  'ポートフォリオ'
],
footer_rights: [
  'Đã đăng ký bản quyền.',
  'All rights reserved.',
  '無断転載を禁じます。'
],
footer_tagline: [
  'Nhật ký cá nhân về du lịch, văn hóa và công nghệ.',
  'A personal journal of travel, culture, and technology.',
  '旅行、文化、テクノロジーについての個人ジャーナル。'
],
};
const Ctx = createContext(null);
export const useUI = () => useContext(Ctx);

export default function Shell({ children }) {
  const [lang, setLang] = useState(0);
  const [theme, setTheme] = useState('light');
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [user, setUser] = useState(undefined);
  const [loc, setLoc] = useState({ loai: '', tag: '', sort: 'recent' });
  const set = useSettings();
  const path = usePathname();
  const router = useRouter();

// Giới thiệu Sidebar theo ngôn ngữ
const sidebarBio = [
  set.sidebar_bio_vi,
  set.sidebar_bio_en,
  set.sidebar_bio_ja
][lang] || set.sidebar_bio_vi || '';
  const t = (k) => T[k][lang];
  const [timMo, setTimMo] = useState(false);
  const [nnMo, setNnMo] = useState(false);
  const [cuon, setCuon] = useState(false);
  useEffect(() => {
    const f = () => setCuon(window.scrollY > 300);
    window.addEventListener('scroll', f);
    return () => window.removeEventListener('scroll', f);
  }, []);

  useEffect(() => {
    try {
      setLang(Number(localStorage.getItem('lang')) || 0);
      setTheme(localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
    } catch {}
    setOpen(innerWidth > 800);
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user || null));
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    const el = document.documentElement;
    el.dataset.theme = theme;
    if (theme === 'light' && set.accent) el.style.setProperty('--accent', set.accent); else el.style.removeProperty('--accent');
  }, [theme, set.accent]);
  useEffect(() => {
    if (innerWidth <= 800) setOpen(false);
    if (user === null) supabase.rpc('hit', { p: path }).then(() => {});
  }, [path, user === null]);
  const luu = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

  // đổi bộ lọc rồi về trang chủ
  const xem = (v) => { setLoc(o => ({ ...o, ...v })); if (path !== '/blog') router.push('/blog'); };
  const Nut = ({ icon: I, k, on, onClick }) => <button className={on ? 'on' : ''} onClick={onClick}><I size={20} />{t(k)}</button>;
  const Muc = ({ icon: I, k, href }) => <Link className={path === href ? 'on' : ''} href={href}><I size={20} />{t(k)}</Link>;
  const tim = (<label className="tim"><Search size={18} /><input aria-label={t('search')} placeholder={t('search')} value={q}
    onChange={e => { setQ(e.target.value); if (path !== '/blog') router.push('/blog'); }} /></label>);
  const nav = [['blog', () => xem({ loai: '', tag: '', sort: 'recent' })], ['nav_blog', () => xem({ loai: 'nhatky' })], ['report', () => xem({ loai: 'baocao' })]];

  return (<Ctx.Provider value={{ lang, t, q, user, loc, setLoc, set }}>
    <div className="shell">
      {open && <aside>
        <div className="logo">{(set.owner || 'H')[0]}<span>🌸</span></div>
        <div className="the">
  <b>🌸 {user ? t('admin') : t('about')}</b>
  {set.avatar && <img className="avatar" src={set.avatar} alt={set.owner} />}
  <p>{sidebarBio}</p>
  <Link className="pill" href="/about">{t('more')} →</Link>
</div>
        {user ? <>
          <Muc icon={FileText} k="posts" href="/admin" /><Muc icon={Tags} k="folders" href="/admin/folders" />
          <Muc icon={BarChart3} k="stats" href="/admin/stats" /><Muc icon={Settings} k="settings" href="/admin/settings" />
          <Muc icon={CircleUser} k="profile" href="/about" /><Nut icon={LogOut} k="logout" onClick={() => supabase.auth.signOut()} />
        </> : <>
          <Muc icon={Info} k="about" href="/about" />
          <Muc icon={LayoutGrid} k="cats" href="/archive" />
          <Nut icon={CalendarDays} k="recent" onClick={() => xem({ sort: 'recent' })} />
          <Nut icon={Flame} k="popular" on={loc.sort === 'popular' && path === '/blog'} onClick={() => xem({ sort: 'popular' })} />
          <Muc icon={Tags} k="archive" href="/archive" />
          {tim}
          <div className="the">
  <b><Mail size={18} /> {t('contact')}</b>
  {set.email && (
    <a href={`mailto:${set.email}`}>{t('contact_email')}</a>
  )}
  {set.phone && (
    <a href={`tel:${set.phone}`}>{t('contact_phone')}</a>
  )}
  <Social s={set} />
</div>
        </>}
      </aside>}
      <div className="cot">
        <header className="top">
          <button
  className="vuong"
  aria-label={t('menu')}
  onClick={() => setOpen(!open)}
>
  <Menu />
</button>
          <div className="hieu">
  <b>{set.site || 'HanaJournal'}</b>
  <small>{t('header_tagline')}</small>
</div>
          <nav>
            {nav.map(([k, f]) => <button key={k} onClick={f}>{t(k)}</button>)}
            <Link href="/about">{t('about')}</Link><Link href="/contact">{t('contact')}</Link>
          </nav>
          <div className="tk">
            <button className="vuong" aria-label={t('search')} onClick={() => { if (timMo) setQ(''); setTimMo(!timMo); }}><Search /></button>
            {timMo && tim}
          </div>
          <button
  className="vuong"
  aria-label={t('theme')}
  onClick={() => {
    const v = theme === 'dark' ? 'light' : 'dark';
    setTheme(v);
    luu('theme', v);
  }}
>
  {theme === 'dark' ? <Sun /> : <Moon />}
</button>
          <Link className="vuong" aria-label={t('admin')} href="/admin"><User /></Link>
          <div className="nn">
          <button className="nn-nut" aria-expanded={nnMo} onClick={() => setNnMo(!nnMo)}><Languages size={20} />{['VI', 'EN', 'JA'][lang]}<ChevronDown size={16} /></button>
          {nnMo && <div className="nn-ds">
          {['Tiếng Việt', 'English', '日本語'].map((ten, i) =>
          <button key={ten} className={lang === i ? 'on' : ''} onClick={() => { setLang(i); luu('lang', i); setNnMo(false); }}>{ten}{lang === i && <Check size={18} />}</button>)}
          </div>}
          </div>
        </header>
        <main>{children}</main>

<footer>
  <div>
    <h3>🌸 {set.site || 'HanaJournal'}</h3>
    <p>
      {[
        set.slogan_vi,
        set.slogan_en,
        set.slogan_ja
      ][lang] || t('footer_desc')}
      <br />
      {t('footer_tagline')}
    </p>
  </div>

  <div>
    <b>{t('footer_about')}</b>
    {nav.map(([k, f]) => (
      <button key={k} onClick={f}>{t(k)}</button>
    ))}
    <Link href="/about">{t('about')}</Link>
    <Link href="/contact">{t('contact')}</Link>
  </div>

  <div>
    <b>{t('contact')}</b>

    {set.phone && (
      <span>{t('footer_phone')}: {set.phone}</span>
    )}

    {set.email && (
      <span>{t('footer_email')}: {set.email}</span>
    )}

    <span>
      {t('footer_portfolio')}: hanapham.id.vn
    </span>

    <span>{t('footer_follow')}</span>

    <p className="logos">
      {[['facebook', FaFacebook],
        ['instagram', FaInstagram],
        ['linkedin', FaLinkedin],
        ['github', FaGithub]
      ].map(([k, I]) =>
        set[k]?.startsWith('https://') && (
          <a
            key={k}
            aria-label={k}
            href={set[k]}
            target="_blank"
            rel="noreferrer"
          >
            <I size={26} />
          </a>
        )
      )}
    </p>
  </div>

  <p className="cr">
    © {new Date().getFullYear()} {set.site || 'HanaJournal'}.
    {' '}{t('footer_rights')}
  </p>
</footer>
      {cuon && (
  <button
    className="len"
    aria-label={t('backtop')}
    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
  >
    <ArrowUp />
  </button>
)}
      </div>
    </div>
  </Ctx.Provider>);
}

export function Guard({ children }) {
  const { user, t } = useUI();

  if (user === undefined) {
    return <p>{t('loading')}</p>;
  }

  return user
    ? children
    : <p><Link href="/admin">{t('login_required')}</Link></p>;
}
