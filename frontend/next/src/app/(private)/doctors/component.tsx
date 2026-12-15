'use client';

import type { Speciality, Prisma } from '@prisma/client';

import { type FormEvent, useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { getHours, parse } from 'date-fns';
import { useDebounce } from 'use-debounce';
import { useForm } from 'react-hook-form';
import { type User } from 'next-auth';
import Image from 'next/image';
import Link from 'next/link';

import {
  DialogDescription,
  DialogTrigger,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogClose,
  DialogTitle,
  Dialog
} from '@/lib/components/ui/dialog';
import {
  DrawerDescription,
  DrawerTrigger,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerClose,
  DrawerTitle,
  Drawer
} from '@/lib/components/ui/drawer';
import {
  FormMessage,
  FormControl,
  FormField,
  FormLabel,
  FormItem,
  Form
} from '@/lib/components/ui/form';
import {
  SelectContent,
  SelectTrigger,
  SelectValue,
  SelectItem,
  Select
} from '@/lib/components/ui/select';
import {
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
  Empty
} from '@/lib/components/ui/empty';
import { CardContent, Card } from '@/lib/components/ui/card';
import { updateSpeciality } from '@/private/doctors/page';
import { useIsMobile } from '@/lib/hooks/use-mobile';
import { Button } from '@/lib/components/ui/button';
import { Badge } from '@/lib/components/ui/badge';
import { Input } from '@/lib/components/ui/input';
import { Label } from '@/lib/components/ui/label';
import { formatTime, action } from '@/lib/utils';
import Footer from '@/lib/components/footer';
import { payload } from '@/lib/payload';
import { env } from '@/lib/config';

export default function Component(props: {
  doctors: Prisma.UserGetPayload<{
    include: { specialities: true; timings: true };
  }>[];
  specialities: Speciality[];
  query?: string;
  user: User;
}) {
  const [time, setTime] = useState<'morning' | 'evening' | string>(String());
  const [speciality, setSpeciality] = useState(String());
  const [experience, setExperience] = useState(String());
  const [gender, setGender] = useState(String());

  const [query, setQuery] = useState(props.query || String());
  const [debouncedQuery] = useDebounce(query, 300);

  const doctors = props.doctors.filter(doctor => {
    const doctorGender = doctor.gender?.toLowerCase() || String();
    const doctorExperience = doctor.experience?.toString() || String();

    const doctorSpecialities = doctor.specialities?.map(s =>
      s.name.toLowerCase()
    );

    const doctorTimings = doctor.timings?.map(t => ({
      hour: getHours(parse(t.time, 'HH:mm:ss', new Date())),
      formatted: formatTime(t.time).toLowerCase()
    }));

    if (
      props.query &&
      !(
        doctorTimings.some(t => t.formatted.includes(props.query!)) ||
        doctorSpecialities.some(spec => spec.includes(props.query!)) ||
        doctor.name?.toLowerCase().includes(props.query) ||
        doctorExperience.includes(props.query) ||
        doctorGender === props.query
      )
    )
      return false;

    if (gender && doctorGender !== gender.toLowerCase()) return false;
    if (experience && !doctorExperience.includes(experience)) return false;

    if (
      speciality &&
      !doctorSpecialities.some(spec => spec.includes(speciality.toLowerCase()))
    )
      return false;

    if (
      time &&
      !doctorTimings.some(({ hour }) => {
        if (time === 'morning') return hour >= 6 && hour < 12;
        if (time === 'evening') return hour >= 12 && hour < 20;
        return false;
      })
    )
      return false;

    return true;
  });

  const router = useRouter();

  function resetFilters() {
    router.push('/doctors');
  }

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.target as HTMLFormElement);

    setSpeciality(formData.get('speciality') as string);
    setExperience(formData.get('experience') as string);
    setGender(formData.get('gender') as string);
    setTime(formData.get('time') as string);
  }

  useEffect(() => {
    if (debouncedQuery) router.push(`/doctors?name=${debouncedQuery}`);
    else router.push('/doctors');
  }, [debouncedQuery, router]);

  return (
    <div className='flex h-full flex-col gap-8 lg:mx-auto lg:w-10/12'>
      <form className='grid grid-cols-[1fr_auto_auto] gap-2'>
        <Input
          onChange={e => setQuery(e.target.value.toLowerCase())}
          placeholder='Search doctor...'
          className='w-full capitalize'
          id='doctor-name'
          name='name'
          type='text'
        />
        <Dialog>
          <div>
            <DialogTrigger asChild>
              <Button className='block w-full'>Filter</Button>
            </DialogTrigger>
            <DialogContent className='sm:max-w-[425px]'>
              <DialogHeader>
                <DialogTitle>Apply Filters</DialogTitle>
                <DialogDescription>
                  Find doctors based on your preferences.
                </DialogDescription>
              </DialogHeader>
              <form
                onSubmit={applyFilters}
                className='space-y-4'
                id='filter-form'>
                <div className='space-y-2'>
                  <Label htmlFor='doctor-speciality'>Speciality</Label>
                  <Select name='speciality'>
                    <SelectTrigger
                      className='w-full [&_span[data-slot]]:block [&_span[data-slot]]:truncate'
                      id='doctor-speciality'>
                      <SelectValue placeholder='Select a speciality' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='physician'>Physician</SelectItem>
                      <SelectItem value='dentist'>Dentist</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='doctor-experience'>Experience</Label>
                  <Select name='experience'>
                    <SelectTrigger
                      className='w-full [&_span[data-slot]]:block [&_span[data-slot]]:truncate'
                      id='doctor-experience'>
                      <SelectValue placeholder='Select experience in years' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='1'>1 year</SelectItem>
                      <SelectItem value='2'>2 Years</SelectItem>
                      <SelectItem value='3'>3 Years</SelectItem>
                      <SelectItem value='4'>4 Years</SelectItem>
                      <SelectItem value='5'>5 Years</SelectItem>
                      <SelectItem value='Infinity'>
                        More than 5 Years
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='doctor-gender'>Gender</Label>
                  <Select name='gender'>
                    <SelectTrigger
                      className='w-full [&_span[data-slot]]:block [&_span[data-slot]]:truncate'
                      id='doctor-gender'>
                      <SelectValue placeholder='Select a gender' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='male'>Male</SelectItem>
                      <SelectItem value='female'>Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='doctor-time'>Time</Label>
                  <Select name='time'>
                    <SelectTrigger
                      className='w-full [&_span[data-slot]]:block [&_span[data-slot]]:truncate'
                      id='doctor-time'>
                      <SelectValue placeholder='Select a time' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='morning'>Morning</SelectItem>
                      <SelectItem value='evening'>Evening</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </form>
              <DialogFooter>
                <DialogClose asChild>
                  <Button onClick={resetFilters} variant='outline'>
                    Reset
                  </Button>
                </DialogClose>
                <Button form='filter-form' type='submit'>
                  Filter
                </Button>
              </DialogFooter>
            </DialogContent>
          </div>
        </Dialog>
        <Button onClick={resetFilters} variant='secondary'>
          Reset
        </Button>
      </form>
      {doctors.length === 0 && (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>No doctors found.</EmptyTitle>
            <EmptyDescription>
              Try searching for different name.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
      {doctors.length > 0 && (
        <ul className='grid grid-cols-[repeat(auto-fill,minmax(15em,1fr))] gap-4'>
          {doctors.map(doctor => (
            <li key={doctor.id}>
              <Card className='rounded-md py-3'>
                <CardContent className='space-y-3 px-3'>
                  <Link
                    className='relative block min-h-40 overflow-hidden rounded-md'
                    href={`/doctors/${doctor.id}`}>
                    <Image
                      src={
                        `${doctor.hasOAuth ? String() : `${env.BASE_URL}/api/upload/`}${doctor.image}` ||
                        '/user.jpeg'
                      }
                      sizes='(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw'
                      alt={doctor.name as string}
                      unoptimized
                      priority
                      fill
                    />
                  </Link>
                  <ul className='flex flex-wrap gap-2'>
                    {doctor.timings.map(t => (
                      <li key={t.id}>
                        <Badge
                          className='text-xs font-semibold capitalize'
                          variant='outline'>
                          {formatTime(t.time)}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                  <div className='flex items-start justify-between gap-2'>
                    <div className='space-y-3'>
                      <span className='block text-xs leading-none font-semibold capitalize'>
                        {doctor.gender}
                      </span>
                      <h2 className='font-serif text-sm leading-none font-semibold capitalize underline underline-offset-2'>
                        {doctor.name}
                      </h2>
                      <ul className='flex flex-wrap gap-2'>
                        {doctor.specialities.map(({ name }) => (
                          <li key={name}>
                            <Badge
                              className='text-xs font-semibold capitalize'
                              variant='outline'>
                              {name.toLowerCase()}
                            </Badge>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <Badge
                      className='text-xs font-semibold capitalize'
                      variant='secondary'>
                      {doctor.experience} Years
                    </Badge>
                  </div>
                  <Button className='mt-4 block w-full cursor-pointer' asChild>
                    <Link
                      href={`/doctors/appointments/${doctor.id}`}
                      className='text-center'>
                      Get Appointment
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
      <Footer />
    </div>
  );
}

export function TableCellViewer(props: { item: User }) {
  const isMobile = useIsMobile();

  const form = useForm({
    resolver: zodResolver(payload.name),
    defaultValues: { name: String() }
  });

  const router = useRouter();

  const handleSubmit = form.handleSubmit(async data => {
    await action({
      handler: async data =>
        await updateSpeciality({ id: props.item.id!, data }),
      loading: 'Updating...',
      data
    });

    router.refresh();
  });

  return (
    <Drawer direction={isMobile ? 'bottom' : 'right'}>
      <DrawerTrigger onClick={e => e.currentTarget.blur()} asChild>
        <Button className='text-foreground px-0' variant='link'>
          {props.item.id}
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader className='gap-1'>
          <DrawerTitle>Speciality</DrawerTitle>
          <DrawerDescription>
            You can change the name for the selected speciality
          </DrawerDescription>
        </DrawerHeader>
        <div className='flex flex-col gap-4 overflow-y-auto px-4 text-sm'>
          <Form {...form}>
            <form
              onSubmit={handleSubmit}
              className='space-y-2'
              id='speciality-form'>
              <FormField
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Speciality</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder='Physician'
                        className='capitalize'
                        type='name'
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
                control={form.control}
                name='name'
              />
            </form>
          </Form>
        </div>
        <DrawerFooter>
          <Button
            disabled={form.formState.isSubmitting}
            className='cursor-pointer'
            form='speciality-form'
            type='submit'>
            {form.formState.isSubmitting ? 'Saving...' : 'Save'}
          </Button>
          <DrawerClose asChild>
            <Button variant='outline'>Done</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
