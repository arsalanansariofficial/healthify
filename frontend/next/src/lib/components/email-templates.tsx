import { formatTime, getDate } from '../utils';

type Template = {
  patientName: string;
  doctorName: string;
  duration: string;
  date: string;
  time: string;
};

export function confirmationTemplate(data: Template) {
  return `<main>
    <p>🎉 Greetings,</p>
    <p>
      We are pleased to confirm your appointment scheduled for <strong>${getDate(data.date, false, true)}</strong> at <strong>${formatTime(data.time)}</strong>. The appointment is set for a duration of <strong>${data.duration}</strong> hour(s) with <strong>Dr. ${data.doctorName}</strong> and patient <strong>${data.patientName}</strong>. Please ensure you arrive at least 15 minutes prior to your scheduled time to allow for registration and preparation. We look forward to seeing you.
    </p>
    <p>Sincerely,</p>
    <p>
      <strong>Healthify</strong>
    </p>
  </main>`;
}

export function cancellationTemplate(data: Template) {
  return `<main>
    <p>Dear <strong>${data.patientName}</strong>,</p>
    <p>
      This is to confirm that your appointment scheduled for <strong>${getDate(data.date, false, true)}</strong> at <strong>${formatTime(data.time)}</strong>. The appointment is set for a duration of <strong>${data.duration}</strong> hour(s) with <strong>Dr. ${data.doctorName}</strong> has been cancelled successfully.
    </p>
    <p>Sincerely,</p>
    <p>
      <strong>Healthify</strong>
    </p>
  </main>`;
}
