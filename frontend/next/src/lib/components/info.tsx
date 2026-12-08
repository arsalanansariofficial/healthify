import { SearchIcon } from 'lucide-react';

import {
  EmptyDescription,
  EmptyContent,
  EmptyHeader,
  EmptyTitle,
  Empty
} from '@/lib/components/ui/empty';
import {
  InputGroupAddon,
  InputGroupInput,
  InputGroup
} from '@/lib/components/ui/input-group';
import { Kbd } from '@/lib/components/ui/kbd';
import Router from '@/lib/components/router';
import { env } from '@/lib/config';

export default function Info(props: { message: string; title: string }) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>{props.title}</EmptyTitle>
        <EmptyDescription>{props.message}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <InputGroup className='sm:w-3/4'>
          <Router>
            <InputGroupInput
              placeholder='Try searching for pages...'
              name='search'
            />
          </Router>
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupAddon align='inline-end'>
            <Kbd>/</Kbd>
          </InputGroupAddon>
        </InputGroup>
        <EmptyDescription>
          Need help? <a href={env.MAIL_TO_LINK}>Contact support</a>
        </EmptyDescription>
      </EmptyContent>
    </Empty>
  );
}
