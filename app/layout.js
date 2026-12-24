import './globals.css';
import Shell from '../lib/ui';
const title = 'Nhật ký du học Nhật Bản';
const description = 'Blog nhật ký và báo cáo học tập';
export const metadata = { title, description, openGraph: { title, description, type: 'website' } };
export default function Layout({ children }) {
  return (<html lang="vi"><body><Shell>{children}</Shell></body></html>);
}
