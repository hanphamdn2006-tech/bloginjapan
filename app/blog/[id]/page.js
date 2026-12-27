'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { supabase, LOAI, ngay } from '../../../lib/supabase';

export default function Post() {
  const { id } = useParams();
  const [p, setP] = useState(undefined);
  useEffect(() => {
    supabase.from('posts').select('*').eq('id', id).maybeSingle().then(({ data }) => setP(data));
  }, [id]);
  if (p === undefined) return <p>Đang tải…</p>;
  if (!p) return <p>Không tìm thấy bài.</p>;
  return (<article>
    <small>{ngay(p.post_date)} · {LOAI[p.category]}</small>
    <h1>{p.title}</h1>
    <Markdown remarkPlugins={[remarkGfm]}>{p.content}</Markdown>
    <p>{(p.tags || []).map(x => <span className="pill" key={x}>#{x} </span>)}</p>
    <hr />
    <button onClick={() => navigator.clipboard.writeText(location.href)}>🔗 Sao chép liên kết</button>{' '}
    <a target="_blank" rel="noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(typeof location === 'undefined' ? '' : location.href)}`}>Facebook</a>
  </article>);
}
