import { faLinkedin } from '@fortawesome/free-brands-svg-icons/faLinkedin';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons/faWhatsapp';
import { faEnvelope } from '@fortawesome/free-solid-svg-icons/faEnvelope';
import { faGithub } from '@fortawesome/free-brands-svg-icons/faGithub';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Link from 'next/link';

import { env } from '@/lib/config';

export default function Footer() {
  return (
    <footer className='sticky mx-auto mt-auto max-w-fit space-y-2 font-semibold'>
      <p className='text-muted-foreground space-x-1 text-center text-xs leading-5 capitalize'>
        <span>Created By</span>
        <Link
          className='text-muted-foreground hover:text-foreground'
          href={env.WEBSITE}>
          Arsalan Ansari
        </Link>
      </p>
      <ul className='mx-auto flex max-w-fit gap-2'>
        <li>
          <a
            className='text-muted-foreground hover:text-foreground grid'
            href={env.MAIL_TO_LINK}
            target='_blank'
            title='Email'>
            <FontAwesomeIcon icon={faEnvelope} size='sm' />
          </a>
        </li>
        <li>
          <a
            className='text-muted-foreground hover:text-foreground grid'
            href={env.GITHUB}
            target='_blank'
            title='GitHub'>
            <FontAwesomeIcon icon={faGithub} size='sm' />
          </a>
        </li>
        <li>
          <a
            className='text-muted-foreground hover:text-foreground grid'
            href={env.LINKED_IN}
            title='LinkedIn'
            target='_blank'>
            <FontAwesomeIcon icon={faLinkedin} size='sm' />
          </a>
        </li>
        <li>
          <a
            className='text-muted-foreground hover:text-foreground grid'
            href={env.WHATS_APP}
            title='WhatsApp'
            target='_blank'>
            <FontAwesomeIcon icon={faWhatsapp} size='sm' />
          </a>
        </li>
      </ul>
    </footer>
  );
}
