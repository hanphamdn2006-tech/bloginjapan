'use client';
import { useEffect, useState } from 'react';
import { Plane, Landmark, Laptop, Coffee, Shapes, Hash } from 'lucide-react';
import { supabase } from './supabase';

export const TAGS = {
  travel: [Plane, ['Du lịch', 'Travel', '旅行']], culture: [Landmark, ['Văn hóa', 'Culture', '文化']],
  tech: [Laptop, ['Công nghệ', 'Technology', '技術']], lifestyle: [Coffee, ['Đời sống', 'Lifestyle', '暮らし']],
  other: [Shapes, ['Khác', 'Others', 'その他']],
};
// Chủ đề lấy từ cơ sở dữ liệu; TAGS là mặc định khi chưa tải xong
export function useTopics() {
  const [ds, setDs] = useState(TAGS);
  useEffect(() => { supabase.from('topics').select('*').then(({ data }) => { if (data?.length) setDs(Object.fromEntries(data.map(c => {
    const goc = TAGS[c.key];
    return [c.key, [goc?.[0] || Hash, goc && goc[1][0] === c.name ? goc[1] : [c.name, c.name, c.name]]];
  }))); }); }, []);
  return ds;
}
export function useSettings() {
  const [s, setS] = useState({});
  useEffect(() => { supabase.from('settings').select('*').maybeSingle().then(({ data }) => setS(data || {})); }, []);
  return s;
}
export const SOCIAL = [['github', 'GitHub'], ['facebook', 'Facebook'], ['linkedin', 'LinkedIn'], ['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['portfolio', 'Portfolio']];
export const Social = ({ s }) => <div className="social">{SOCIAL.filter(([k]) => s[k]?.startsWith('https://'))
  .map(([k, ten]) => <a key={k} href={s[k]} target="_blank" rel="noreferrer">{ten}</a>)}</div>;
