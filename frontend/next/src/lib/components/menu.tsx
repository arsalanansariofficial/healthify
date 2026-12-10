import {
  faCalendarCheck,
  faStethoscope,
  faUserShield,
  faUserDoctor,
  faKey
} from '@fortawesome/free-solid-svg-icons';
import { faUsers } from '@fortawesome/free-solid-svg-icons/faUsers';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type User } from 'next-auth';
import Link from 'next/link';

import { Button } from '@/lib/components/ui/button';
import { hasPermission } from '@/lib/utils';

export const MENU = new Map([
  [
    { label: 'User & Access Management', permission: 'view:access-control' },
    [
      {
        permission: 'view:users',
        label: 'Users',
        icon: faUsers,
        url: '/users'
      },
      {
        permission: 'view:roles',
        icon: faUserShield,
        label: 'Roles',
        url: '/roles'
      },
      {
        permission: 'view:permissions',
        label: 'Permissions',
        url: '/permissions',
        icon: faKey
      }
    ]
  ],
  [
    { permission: 'view:healthcare', label: 'Healthcare' },
    [
      {
        permission: 'view:doctors',
        icon: faUserDoctor,
        label: 'Doctors',
        url: '/doctors'
      },
      {
        permission: 'view:specialities',
        label: 'Specialities',
        url: '/specialities',
        icon: faStethoscope
      }
    ]
  ],
  [
    { permission: 'view:appointments', label: 'Appointments' },
    [
      {
        permission: 'view:appointments',
        icon: faCalendarCheck,
        label: 'Appointments',
        url: '/appointments'
      }
    ]
  ]
]);

export default function Menu(props: { user: User }) {
  return (
    <ul className='space-y-4'>
      {Array.from(MENU.entries()).map(
        ([header, items]) =>
          hasPermission({
            roles: props.user.roles,
            name: header.permission
          }) && (
            <li className='space-y-2' key={header.label}>
              <h1 className='text-muted-foreground text-sm'>{header.label}</h1>
              <ul className='space-y-1 px-4'>
                {items.map(
                  item =>
                    hasPermission({
                      roles: props.user.roles,
                      name: item.permission
                    }) && (
                      <li key={item.label}>
                        <Button
                          className='block text-sm font-normal'
                          variant='ghost'
                          asChild>
                          <Link
                            className='flex items-center justify-start gap-4'
                            href={item.url}>
                            <FontAwesomeIcon icon={item.icon} />
                            <span>{item.label}</span>
                          </Link>
                        </Button>
                      </li>
                    )
                )}
              </ul>
            </li>
          )
      )}
    </ul>
  );
}
