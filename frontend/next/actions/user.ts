'use server';

import { AppointmentStatus } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import bcrypt from 'bcrypt-mini';
import z from 'zod';

import {
  doctorProfileSchema,
  userProfileSchema,
  appointmentSchema,
  loginSchema,
  emailSchema,
  userSchema,
  bioSchema
} from '@/lib/schemas';
import {
  ConfirmAppointment,
  CancelAppointment
} from '@/components/email/appointment/email';
import { removeDuplicateTimes, isPastByTime, catchErrors } from '@/lib/utils';
import { loginWithCredentials, generateToken } from '@/actions/auth';
import { unstable_update as update, auth } from '@/auth';
import { removeFile, saveFile } from '@/actions/file';
import { MESSAGES } from '@/constants/messages';
import { sendEmail } from '@/actions/email';
import { DOMAIN } from '@/constants/domain';
import { ROUTES } from '@/constants/routes';
import { ROLES } from '@/constants/roles';
import { DATES } from '@/lib/constants';
import prisma from '@/lib/prisma';

export async function updateDoctorProfile(
  doctorId: string,
  data: z.infer<typeof doctorProfileSchema>
) {
  try {
    const session = await auth();

    if (!session?.user)
      return { message: MESSAGES.AUTH.UNAUTHORIZED, success: false };

    const result = doctorProfileSchema.safeParse(data);

    if (!result.success)
      return { message: MESSAGES.SYSTEM.INVALID_INPUTS, success: false };

    const user = await prisma.user.findUnique({ where: { id: doctorId } });

    if (!user) return { message: MESSAGES.USER.NOT_FOUND, success: false };

    const emailExists = await prisma.user.findUnique({
      where: { email: result.data.email }
    });

    if (result.data.email !== user.email && emailExists)
      return { message: MESSAGES.USER.EMAIL_REGISTERED, success: false };

    const { cover, image } = result.data;
    let coverName = cover as string;
    let imageName = image as string;

    if (image instanceof File && image?.size && user.image)
      await removeFile(user.image);

    if (cover instanceof File && cover?.size && user.cover)
      await removeFile(user.cover);

    if (image instanceof File && image?.size) {
      imageName = image.name;
      await saveFile(image);
    }

    if (cover instanceof File && cover?.size) {
      coverName = cover.name;
      await saveFile(cover);
    }

    const updated = await prisma.user.update({
      data: {
        ...result.data,
        timings: {
          deleteMany: {},
          // eslint-disable-next-line perfectionist/sort-objects
          create: removeDuplicateTimes(result.data.timings).map(t => ({
            duration: t.duration,
            time: t.time,
            day: t.day
          }))
        },
        password: result.data.password
          ? bcrypt.hashSync(result.data.password, 10)
          : undefined,
        specialities: { set: result.data.specialities.map(s => ({ id: s })) },
        roles: { set: { name: ROLES.DOCTOR as string } },
        name: result.data.name,
        cover: coverName,
        image: imageName
      },
      where: { id: doctorId }
    });

    if (result.data.email !== user.email)
      return loginWithCredentials({
        password: result.data.password || String(),
        email: result.data.email
      });

    await update({ user: { ...session?.user, ...updated } });

    return { message: MESSAGES.USER.PROFILE_UPDATED, success: true };
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export async function updateAppointmentStatus(id: string, status: string) {
  try {
    const session = await auth();

    if (!session?.user?.id)
      return { message: MESSAGES.USER.NOT_FOUND, success: false };

    const appointment = await prisma.appointment.findUnique({
      select: { timeSlot: { select: { time: true } }, date: true },
      where: { id }
    });

    if (!appointment)
      return { message: MESSAGES.APPOINTMENT.NOT_FOUND, success: false };

    const isInFuture = isPastByTime(
      appointment?.date,
      appointment?.timeSlot.time,
      (DATES.EXPIRES_AT as number) * 1000
    );

    if (!isInFuture)
      return {
        message: MESSAGES.APPOINTMENT.ACTION_RESTRICTED,
        success: false
      };

    const updated = await prisma.appointment.update({
      include: { timeSlot: true, patient: true, doctor: true },
      data: { status: status as AppointmentStatus },
      where: { id }
    });

    const data = {
      data: {
        duration: updated.timeSlot.duration.toString(),
        patientName: updated.patient.name as string,
        doctorName: updated.doctor.name as string,
        date: updated.date.toString(),
        time: updated.timeSlot.time
      }
    };

    if (status === AppointmentStatus.confirmed)
      await Promise.all([
        sendEmail(
          updated.doctor.email as string,
          'Appointment Confirmed',
          ConfirmAppointment(data)
        ),
        sendEmail(
          updated.patient.email as string,
          'Appointment Confirmed',
          ConfirmAppointment(data)
        )
      ]);

    if (status === AppointmentStatus.cancelled)
      await Promise.all([
        sendEmail(
          updated.doctor.email as string,
          'Appointment Cancelled',
          CancelAppointment(data)
        ),
        sendEmail(
          updated.patient.email as string,
          'Appointment Cancelled',
          CancelAppointment(data)
        )
      ]);

    revalidatePath('/');
    return {
      message:
        status === AppointmentStatus.confirmed
          ? MESSAGES.APPOINTMENT.CONFIRMED
          : MESSAGES.APPOINTMENT.CANCELLED,
      success: true
    };
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export async function updateUserProfile(
  userId: string,
  data: z.infer<typeof userProfileSchema>
) {
  try {
    const session = await auth();

    if (!session?.user)
      return { message: MESSAGES.AUTH.UNAUTHORIZED, success: false };

    const result = userProfileSchema.safeParse(data);

    if (!result.success)
      return { message: MESSAGES.SYSTEM.INVALID_INPUTS, success: false };

    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) return { message: MESSAGES.USER.NOT_FOUND, success: false };

    const emailExists = await prisma.user.findUnique({
      where: { email: user.email }
    });

    if (result.data.email !== user.email && emailExists)
      return { message: MESSAGES.USER.EMAIL_REGISTERED, success: false };

    const { cover, image } = result.data;
    let coverName = cover as string;
    let imageName = image as string;

    if (image instanceof File && image?.size && user.image)
      await removeFile(user.image);

    if (cover instanceof File && cover?.size && user.cover)
      await removeFile(user.cover);

    if (image instanceof File && image.size) {
      imageName = image.name;
      await saveFile(image);
    }

    if (cover instanceof File && cover.size) {
      coverName = cover.name;
      await saveFile(cover);
    }

    const updated = await prisma.user.update({
      data: {
        ...result.data,
        password: result.data.password
          ? bcrypt.hashSync(result.data.password, 10)
          : undefined,
        roles: { set: { name: ROLES.USER as string } },
        cover: coverName,
        image: imageName
      },
      where: { id: userId }
    });

    if (result.data.email !== user.email)
      return loginWithCredentials({
        password: result.data.password || String(),
        email: result.data.email
      });

    await update({ user: { ...session?.user, ...updated } });

    return { message: MESSAGES.USER.PROFILE_UPDATED, success: true };
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export async function getAppointment(
  doctorId: string,
  data: z.infer<typeof appointmentSchema>
) {
  const result = appointmentSchema.safeParse(data);
  if (!result.success)
    return { message: MESSAGES.SYSTEM.INVALID_INPUTS, success: false };

  try {
    const session = await auth();

    if (!session?.user?.id)
      return { message: MESSAGES.USER.NOT_FOUND, success: false };

    const time = await prisma.timeSlot.findUnique({
      where: { id: result.data.time },
      select: { time: true }
    });

    if (
      !time ||
      !isPastByTime(
        result.data.date,
        time.time,
        (DATES.EXPIRES_AT as number) * 1000
      )
    )
      return {
        message: MESSAGES.APPOINTMENT.INVALID_TIME_SLOT,
        success: false
      };

    if (
      await prisma.appointment.findFirst({
        where: {
          timeSlotId: result.data.time,
          patientId: session.user.id,
          date: result.data.date,
          doctorId
        }
      })
    )
      return { message: MESSAGES.APPOINTMENT.EXISTS, success: false };

    await prisma.appointment.create({
      data: {
        timeSlotId: result.data.time,
        patientId: session.user.id,
        email: result.data.email,
        notes: result.data.notes,
        phone: result.data.phone,
        city: result.data.city,
        date: result.data.date,
        name: result.data.name,
        doctorId
      }
    });

    return { message: MESSAGES.APPOINTMENT.CREATED, success: true };
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export async function verifyToken(id: string) {
  try {
    const result = await prisma.$transaction(async transaction => {
      const token = await transaction.token.findUnique({ where: { id } });
      if (!token)
        return { message: MESSAGES.SYSTEM.INVALID_INPUTS, success: false };

      const hasExpired = new Date(token.expires) < new Date();
      if (hasExpired)
        return { message: MESSAGES.SYSTEM.INVALID_INPUTS, success: false };

      const user = await transaction.user.findUnique({
        where: { id: token.userId }
      });

      if (!user)
        return { message: MESSAGES.SYSTEM.INVALID_INPUTS, success: false };
      await transaction.user.update({
        data: { emailVerified: new Date() },
        where: { id: user.id }
      });

      await transaction.token.delete({ where: { id: token.id } });
      return { hasExpired, token, user };
    });

    if (!result?.token)
      return { message: MESSAGES.AUTH.TOKEN_NOT_FOUND, success: false };

    if (!result?.user)
      return { message: MESSAGES.USER.EMAIL_NOT_FOUND, success: false };

    if (result?.hasExpired)
      return { message: MESSAGES.AUTH.TOKEN_EXPIRED, success: false };

    return {
      message: MESSAGES.USER.EMAIL_VERIFIED,
      email: result.user.email,
      success: true
    };
  } catch (error) {
    return { email: undefined, ...catchErrors(error as Error) };
  }
}

export async function updateUser(id: string, data: z.infer<typeof userSchema>) {
  const result = userSchema.safeParse(data);
  if (!result.success)
    return { message: MESSAGES.SYSTEM.INVALID_INPUTS, success: false };

  try {
    const user = await prisma.$transaction(async transaction => {
      let existingUser = null;
      const { password, email } = result.data;
      const user = await transaction.user.findUnique({ where: { id } });

      if (email)
        existingUser = await transaction.user.findUnique({ where: { email } });

      if (email && email !== user?.email && existingUser)
        return { message: MESSAGES.SYSTEM.INVALID_INPUTS, success: false };

      return await prisma.user.update({
        data: {
          emailVerified:
            result.data.emailVerified === 'yes' ? new Date() : null,
          password: password ? bcrypt.hashSync(password, 10) : undefined,
          email: result.data.email,
          name: result.data.name
        },
        where: { id }
      });
    });

    if (!user)
      return { message: MESSAGES.USER.EMAIL_REGISTERED, success: false };

    revalidatePath(ROUTES.HOME);
    return { message: MESSAGES.USER.PROFILE_UPDATED, success: true };
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export async function updateBio(id: string, data: z.infer<typeof bioSchema>) {
  try {
    const result = bioSchema.safeParse(data);

    if (!result.success)
      return { message: MESSAGES.SYSTEM.INVALID_INPUTS, success: false };

    const user = await prisma.user.findUnique({
      select: { bio: true, id: true },
      where: { id }
    });

    if (!user) return { message: MESSAGES.AUTH.UNAUTHORIZED, success: false };

    const fileName = `${user.id}.md`;
    if (user.bio) await removeFile(user.bio);

    if (result.data.bio)
      await saveFile(
        new File([new Blob([result.data.bio], { type: 'text/md' })], fileName, {
          type: 'text/md'
        })
      );

    await prisma.user.update({ data: { bio: fileName }, where: { id } });

    return { message: MESSAGES.USER.PROFILE_UPDATED, success: true };
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export async function forgetPassword({ email }: z.infer<typeof emailSchema>) {
  const result = emailSchema.safeParse({ email });
  if (!result.success)
    return { message: MESSAGES.SYSTEM.INVALID_INPUTS, success: false };

  try {
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user)
      return { message: MESSAGES.USER.EMAIL_NOT_FOUND, success: false, email };

    const token = await generateToken(user.id as string);
    const emailSent = await sendEmail(
      email,
      'Reset Your Password',
      `<p>Click <a href="${DOMAIN.LOCAL}/create-password?token=${token.id}">here</a> to reset your password`
    );

    if (!emailSent)
      return { message: MESSAGES.USER.EMAIL_BOUNCED, success: false };
    return { message: MESSAGES.USER.CONFIRM_EMAIL, success: true, email };
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export async function verifyEmail(email: string) {
  try {
    const user = await prisma.$transaction(async transaction => {
      const user = await transaction.user.findUnique({ where: { email } });
      if (!user)
        return { message: MESSAGES.SYSTEM.INVALID_INPUTS, success: false };

      await transaction.user.update({
        data: { emailVerified: user.emailVerified ? null : new Date() },
        where: { email }
      });

      const token = await transaction.token.findUnique({
        where: { userId: user.id as string }
      });

      if (token) await transaction.token.delete({ where: { id: token.id } });
      return user;
    });

    if (!user) return { message: MESSAGES.USER.NOT_FOUND, success: false };
    revalidatePath(ROUTES.HOME);
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export async function deleteUsers(ids: string[]) {
  await prisma.$transaction(async transaction => {
    const users = await transaction.user.findMany({
      where: { id: { in: ids } }
    });

    await Promise.all([
      transaction.user.deleteMany({ where: { id: { in: ids } } }),
      ...users
        .filter(user => !user.hasOAuth && user.image)
        .map(user => removeFile(user?.image as string)),
      ...users
        .filter(user => user.cover)
        .map(user => removeFile(user?.cover as string))
    ]);
  });

  revalidatePath(ROUTES.HOME);
}

export async function updatePassword({
  password,
  email
}: z.infer<typeof loginSchema>) {
  const result = loginSchema.safeParse({ password, email });
  if (!result.success)
    return { message: MESSAGES.SYSTEM.INVALID_INPUTS, success: false };

  try {
    await prisma.user.update({
      data: { password: bcrypt.hashSync(password, 10) },
      where: { email }
    });
  } catch (error) {
    return catchErrors(error as Error);
  }

  return await loginWithCredentials({ password, email });
}

export async function deleteUser(id: string) {
  await prisma.$transaction(async transaction => {
    const user = await transaction.user.delete({ where: { id } });
    if (user && user.cover) await removeFile(user.cover);
    if (user && !user.hasOAuth && user.image) await removeFile(user.image);
  });

  revalidatePath(ROUTES.HOME);
}
