import { addDays } from 'date-fns';
import path from 'path';
import z from 'zod';

export const envSchema = z.object({
  DATABASE_URL: z.union([
    z
      .string('DATABASE_URL should be a valid string.')
      .nonempty('DATABASE_URL should not be empty.')
      .trim()
      .default('file:healthify')
      .meta({
        description: 'File path for SQLITE, defaults to file:healthify.'
      }),
    z
      .url('DATABASE_URL should be a valid url.')
      .nonempty('DATABASE_URL should not be empty.')
      .trim()
      .default('mysql://user:passwrod@localhost:3306/healthify')
      .meta({
        description:
          'Database server url for db other than SQLITE, defaults to mysql://user:passwrod@localhost:3306/healthify.'
      })
  ]),
  GITHUB_CLIENT_SECRET: z
    .string('GITHUB_CLIENT_SECRET should be valid string.')
    .nonempty('GITHUB_CLIENT_SECRET should not be empty.')
    .trim()
    .default('example_secret_1234567890abcdef')
    .meta({
      description:
        'OAuth application password to verify with the GitHub provider, defaults to example_secret_1234567890abcdef.'
    }),
  SMTP_URL: z
    .url('SMTP_URL should be a valid url.')
    .nonempty('SMTP_URL should not be empty.')
    .trim()
    .default('smtps://username@gmail.com:password@smtp.gmail.com:465')
    .meta({
      description:
        'Password for SMTP server, ex: smtps://username@domain.com:password@smtp.example.com:465.'
    }),
  UPLOAD_DIR: z
    .string('UPLOAD_DIR should be a valid string.')
    .nonempty('UPLOAD_DIR should not be empty.')
    .trim()
    .default(path.join(process.cwd(), 'public'))
    .meta({
      description:
        'Directory to which all images, files, documents etc. should be uploaded, defaults to public.'
    }),
  GITHUB_CLIENT_ID: z
    .string('GITHUB_CLIENT_ID should be a valid string.')
    .nonempty('GITHUB_CLIENT_ID should not be empty.')
    .trim()
    .default('example123456789')
    .meta({
      description:
        'OAuth application name to verify with the GitHub provider, defaults to example123456789.'
    }),
  RESOURCE_URL: z
    .url('RESOURCE_URL should be a valid url.')
    .nonempty('RESOURCE_URL should not be empty.')
    .trim()
    .default('https://arsalanansariofficial.github.io')
    .meta({
      description:
        'Resource URL, defaults to https://arsalanansariofficial.github.io.'
    }),
  MAIL_TO_LINK: z
    .url()
    .default(
      'mailto:theansaricompany@gmail.com?subject=Mail%20To%20Arsalan%20Ansari'
    )
    .meta({
      description:
        'Author email, defaults to mailto:theansaricompany@gmail.com?subject=Mail%20To%20Arsalan%20Ansari'
    }),
  NEXT_AUTH_SECRET: z
    .string('NEXT_AUTH_SECRET should be a valid string.')
    .default('f43927cda9b585aec8e843080eaa2f45')
    .meta({
      description:
        'A secret key to work with Next Auth, defaults to f43927cda9b585aec8e843080eaa2f45.'
    }),
  GITHUB: z
    .url()
    .default('https://github.com/arsalanansariofficial/arsalanansariofficial')
    .meta({
      description:
        'Author GitHub profile, defaults to https://github.com/arsalanansariofficial/arsalanansariofficial.'
    }),
  WEBSITE: z
    .url()
    .default('https://arsalanansariofficial.github.io/arsalanansariofficial')
    .meta({
      description:
        'Author website, defaults to https://arsalanansariofficial.github.io/arsalanansariofficial'
    }),
  NODE_ENV: z
    .enum(
      ['development', 'production', 'test'],
      'NODE_ENV should be a valid string.'
    )
    .default('production')
    .meta({
      description: 'Server running environment, defaults to development.'
    }),
  LINKED_IN: z
    .url()
    .default('https://www.linkedin.com/in/arsalanansariofficial')
    .meta({
      description:
        'Author LinkedIn profile, defaults to https://www.linkedin.com/in/arsalanansariofficial.'
    }),
  MIN_THRESHOLD: z
    .date()
    .default(new Date())
    .meta({
      description:
        'Date before which the appointment can not be edited, defaults to now.'
    }),
  MAX_THRESHOLD: z
    .date()
    .default(addDays(Date.now(), 15))
    .meta({
      description: 'Date until the appointment can be edited, defaults to now.'
    }),
  SESSION_EXPIRES_AT: z
    .number()
    .default(3_600)
    .meta({
      description:
        'Time until the user session is valid, defaults to 60 minutes.'
    }),
  WHATS_APP: z
    .string()
    .default('https://wa.link/dnq2t8')
    .meta({
      description: 'Author WhatsApp profile, defaults to https://wa.link/dnq2t8'
    }),
  MAX_FILE_SIZE: z
    .string()
    .default('http://localhost:3000')
    .meta({
      description: 'App domain name, defaults to http://localhost:3000.'
    }),
  BASE_URL: z
    .string()
    .default('http://localhost:3000')
    .meta({
      description: 'App domain name, defaults to http://localhost:3000.'
    })
});

export const env = envSchema.parse(process.env);
