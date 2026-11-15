import { env } from '@/lib/config';

type Props = { data: { token: string } };

export function VerifyEmail({ data }: Props) {
  return `<main>
      <p>
        Click <a href="${env.BASE_URL}/verify?token=${data.token}">here</a> to verify your email.
      </p>
    </>`;
}
