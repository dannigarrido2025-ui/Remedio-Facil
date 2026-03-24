import * as ics from 'ics';
import { Medicine, Profile } from '../context/AppContext';

export function generateMedicationCalendar(medicines: Medicine[], profile: Profile): string | null {
  if (!medicines.length) return null;

  const events: ics.EventAttributes[] = [];
  const now = new Date();
  const startYear = now.getFullYear();
  const startMonth = now.getMonth() + 1;
  const startDay = now.getDate();

  medicines.forEach(med => {
    med.times.forEach(time => {
      const [hours, minutes] = time.split(':').map(Number);
      
      const event: ics.EventAttributes = {
        start: [startYear, startMonth, startDay, hours, minutes],
        duration: { minutes: 15 },
        title: `Remédio: ${med.name} (${profile.name})`,
        description: `Dose: ${med.dose}\nPaciente: ${profile.name}\nLembrete automático do app Remédio Fácil.`,
        status: 'CONFIRMED',
        busyStatus: 'FREE',
        recurrenceRule: med.frequency === 'daily' ? 'FREQ=DAILY;INTERVAL=1' : 'FREQ=WEEKLY;INTERVAL=1',
        alarms: [
          {
            action: 'display',
            description: `Hora de tomar ${med.name}`,
            trigger: { minutes: 0, before: true }
          }
        ]
      };
      
      events.push(event);
    });
  });

  const { error, value } = ics.createEvents(events);
  
  if (error) {
    console.error('Error creating calendar events:', error);
    return null;
  }

  return value || null;
}

export function downloadCalendarFile(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}
