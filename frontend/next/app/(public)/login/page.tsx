import Component from '~/app/(public)/login/component';

export default async function Page(props: {
  params: Promise<{ error?: string }>;
}) {
  return <Component error={(await props.params).error} />;
}
