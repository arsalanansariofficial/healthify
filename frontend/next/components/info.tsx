import { SearchIcon } from 'lucide-react';

import {
  EmptyDescription,
  EmptyContent,
  EmptyHeader,
  EmptyTitle,
  Empty
} from '@/components/ui/empty';
import {
  InputGroupAddon,
  InputGroupInput,
  InputGroup
} from '@/components/ui/input-group';
import { Kbd } from '@/components/ui/kbd';
import Router from '@/components/router';
import { SOCIAL } from '@/lib/constants';

export default function Info(props: { message: string; title: string; }) {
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
          Need help? <a href={SOCIAL.EMAIL as string}>Contact support</a>
        </EmptyDescription>
      </EmptyContent>
    </Empty>
  );
}
