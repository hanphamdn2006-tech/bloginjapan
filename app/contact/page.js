
'use client';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useUI } from '../../lib/ui';
import {
  FaFacebook,
  FaInstagram,
  FaLinkedin,
  FaGithub,
  FaTiktok
} from 'react-icons/fa6';
import { Mail, Globe } from 'lucide-react';

export default function Contact() {
  const { t } = useUI();
  const [s, setS] = useState({});

  useEffect(() => {
    supabase.from('settings').select('*').maybeSingle()
      .then(({ data }) => setS(data || {}));
  }, []);

  const socials = [
    { name: 'Facebook', url: s.facebook, Icon: FaFacebook },
    { name: 'Instagram', url: s.instagram, Icon: FaInstagram },
    { name: 'LinkedIn', url: s.linkedin, Icon: FaLinkedin },
    { name: 'GitHub', url: s.github, Icon: FaGithub },
    { name: 'TikTok', url: s.tiktok, Icon: FaTiktok },
  ];

  return (
    <article className="contact-page">
      <h1>{t('contact')}</h1>

      <p>{s.owner}</p>

      <div className="contact-list">
        {s.email && (
          <p>
            <Mail size={20} />
            <a href={`mailto:${s.email}`}>{s.email}</a>
          </p>
        )}

        <p>
          <Globe size={20} />
          <span>Portfolio: hanapham.id.vn</span>
        </p>

        {socials.map(({ name, url, Icon }) =>
          url?.startsWith('https://') && (
            <p key={name}>
              <Icon size={20} />
              <a href={url} target="_blank" rel="noreferrer">
                {name}
              </a>
            </p>
          )
        )}
      </div>
    </article>
  );
}
