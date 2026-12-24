import { createClient } from '@supabase/supabase-js';
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'chua-cau-hinh'
);
export const LOAI = { nhatky: 'Nhật ký du học', baocao: 'Báo cáo học tập' };
export const ngay = (d) => new Date(d).toLocaleDateString('vi-VN', { timeZone: 'UTC' });
