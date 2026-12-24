'use client';
import { useState } from 'react';
import mammoth from 'mammoth';
import { supabase, LOAI } from './supabase';
import { sangMarkdown, doanNgay } from './word';

// Thu nhỏ ảnh (đồng thời bỏ thông tin vị trí GPS) rồi tải lên
async function taiAnh(image) {
  const goc = new Blob([await image.readAsArrayBuffer()], { type: image.contentType });
  const bmp = await createImageBitmap(goc);
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const cv = document.createElement('canvas');
  cv.width = bmp.width * k; cv.height = bmp.height * k;
  cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
  const nho = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.85));
  const path = `${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage.from('files').upload(path, nho);
  if (error) throw error;
  return { src: supabase.storage.from('files').getPublicUrl(path).data.publicUrl };
}

export default function ImportWord({ xong, thuMuc }) {
  const [ds, setDs] = useState([]);
  const [dang, setDang] = useState(false);
  const [moi, setMoi] = useState([]);

  const sua = (i, k, v) => setDs(old => old.map((x, j) => j === i ? { ...x, [k]: v } : x));

  function chon(e) {
    const files = [...e.target.files].filter(f => /\.docx$/i.test(f.name) && !f.name.startsWith('~$'));
    setDs(files.map(file => {
      const path = file.webkitRelativePath || file.name;
      return { file, path, title: file.name.replace(/\.docx$/i, ''), post_date: doanNgay(path),
        category: /báo cáo|bao ?cao|report|報告/i.test(path.normalize('NFC')) ? 'baocao' : 'nhatky', msg: '' };
    }).sort((a, b) => a.post_date.localeCompare(b.post_date)));
    e.target.value = '';
  }

  async function nhap() {
    const { data } = await supabase.auth.getSession();
    if (!data.session) return alert('Hãy đăng nhập ở trang Quản trị trước.');
    setDang(true);
    for (const [i, x] of ds.entries()) {
      if (x.msg.startsWith('✅')) continue;
      if (!x.post_date) { sua(i, 'msg', '⚠️ Chưa có ngày'); continue; }
      sua(i, 'msg', 'Đang xử lý…');
      try {
        // Thư mục trên blog = tên thư mục chứa file
        const ten = x.path.split('/').slice(-2, -1)[0]?.normalize('NFC');
        let folder_id = thuMuc || null;
        if (!thuMuc && ten) {
          const tm = await supabase.from('folders').upsert({ name: ten }, { onConflict: 'name' }).select('id').single();
          if (tm.error) throw tm.error;
          folder_id = tm.data.id;
        }
        const cu = await supabase.from('posts').select('id').eq('title', x.title).eq('post_date', x.post_date).limit(1);
        if (cu.error) throw cu.error;
        if (cu.data.length) { // bài đã nhập trước đó: chỉ xếp vào thư mục
          if (folder_id) await supabase.from('posts').update({ folder_id }).eq('id', cu.data[0].id);
          sua(i, 'msg', '✅ Đã có, đã xếp vào thư mục'); continue;
        }
        const html = await mammoth.convertToHtml({ arrayBuffer: await x.file.arrayBuffer() },
          { convertImage: mammoth.images.imgElement(taiAnh) });
        const { data: bai, error } = await supabase.from('posts').insert({ folder_id, title: x.title, post_date: x.post_date,
          category: x.category, content: sangMarkdown(html.value), published: false }).select('id').single();
        if (error) throw error;
        setMoi(o => [...o, bai.id]);
        const loiAnh = html.messages.some(m => m.type === 'error');
        sua(i, 'msg', loiAnh ? '✅ Đã lưu nháp (có ảnh bị lỗi, hãy kiểm tra)' : '✅ Đã lưu nháp');
      } catch (err) { sua(i, 'msg', '❌ ' + err.message); }
    }
    setDang(false);
    xong?.(); // cập nhật danh sách bài bên dưới
  }

  async function congKhai() {
    const { error } = await supabase.from('posts').update({ published: true }).in('id', moi);
    if (error) return alert(error.message);
    setMoi([]); xong?.(); alert('Đã công khai');
  }

  return (<>
    <h2>📄 Nhập file Word</h2>
    <p>Chọn cả thư mục: <input type="file" webkitdirectory="" onChange={chon} disabled={dang} /></p>
    <p>Hoặc chọn từng file: <input type="file" accept=".docx" multiple onChange={chon} disabled={dang} /></p>
    {ds.map((x, i) => (<div className="card" key={x.path}>
      <small>{x.path}</small>
      <input aria-label="Tiêu đề" value={x.title} onChange={e => sua(i, 'title', e.target.value)} />
      <input aria-label="Ngày" type="date" value={x.post_date} onChange={e => sua(i, 'post_date', e.target.value)} />
      <select aria-label="Loại" value={x.category} onChange={e => sua(i, 'category', e.target.value)}>
        {Object.entries(LOAI).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select> {x.msg}
    </div>))}
    {ds.length > 0 && <button onClick={nhap} disabled={dang}>Nhập {ds.length} file</button>}
    {moi.length > 0 && !dang && <button onClick={congKhai}>🌏 Công khai {moi.length} bài vừa nhập</button>}
  </>);
}
