'use client';
import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { Guard } from '../../../lib/ui';

function Stats() {
  const [v, setV] = useState([]);
  useEffect(() => { supabase.from('visits').select('*').order('day', { ascending: false }).limit(1000).then(({ data }) => setV(data || [])); }, []);
  const gom = (k) => Object.entries(v.reduce((a, r) => ({ ...a, [r[k]]: (a[r[k]] || 0) + r.n }), {}));
  const Bang = ({ ten, rows }) => { const max = Math.max(1, ...rows.map(r => r[1])); return (<>
    <h2>{ten}</h2>
    {rows.map(([k, n]) => <div key={k}><small>{k}: {n}</small><div className="bar" style={{ width: `${n / max * 100}%` }} /></div>)}
  </>); };
  return (<>
    <h1>📊 Lượt xem trang: {v.reduce((a, r) => a + r.n, 0)}</h1>
    <Bang ten="14 ngày gần nhất" rows={gom('day').slice(0, 14)} />
    <Bang ten="Trang được xem nhiều" rows={gom('path').sort((a, b) => b[1] - a[1]).slice(0, 10)} />
  </>);
}
export default function Page() { return <Guard><Stats /></Guard>; }
