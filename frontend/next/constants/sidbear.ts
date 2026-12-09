import {
  faCalendarCheck,
  faBuildingUser,
  faHouseMedical,
  faStethoscope,
  faUserDoctor,
  faUserShield,
  faTrademark,
  faHospital,
  faIndustry,
  faBarcode,
  faIdCard,
  faRepeat,
  faFlask,
  faPills,
  faUsers,
  faKey
} from '@fortawesome/free-solid-svg-icons';

export const SIDEBAR = new Map([
  [
    { permission: 'view:pharmacy', label: 'Pharmacy' },
    [
      {
        permission: 'view:pharma-brands',
        label: 'Pharma Brands',
        url: '/pharma-brands',
        icon: faTrademark
      },
      {
        permission: 'view:pharma-manufacturers',
        label: 'Pharma Manufacturers',
        url: '/pharma-manufacturers',
        icon: faIndustry
      },
      {
        permission: 'view:pharma-codes',
        label: 'Pharma Codes',
        url: '/pharma-codes',
        icon: faBarcode
      },
      {
        permission: 'view:pharma-salts',
        label: 'Pharma Salts',
        url: '/pharma-salts',
        icon: faFlask
      },
      {
        permission: 'view:medication-forms',
        label: 'Medication Forms',
        url: '/medication-forms',
        icon: faPills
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
        permission: 'view:hospitals',
        icon: faHouseMedical,
        label: 'Hospitals',
        url: '/hospitals'
      },
      {
        permission: 'view:departments',
        icon: faBuildingUser,
        label: 'Departments',
        url: '/departments'
      },
      {
        permission: 'view:specialities',
        label: 'Specialities',
        url: '/specialities',
        icon: faStethoscope
      },
      {
        permission: 'view:facilities',
        label: 'Facilities',
        url: '/facilities',
        icon: faHospital
      }
    ]
  ],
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
    { label: 'Memberships & Billing', permission: 'view:billing' },
    [
      {
        permission: 'view:memberships',
        label: 'Memberships',
        url: '/memberships',
        icon: faIdCard
      },
      {
        permission: 'view:subscriptions',
        label: 'Subscriptions',
        url: '/subscriptions',
        icon: faRepeat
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
