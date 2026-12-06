import { Appointment } from '../types';
import JSZip from 'jszip';

/**
 * Direct Google Calendar REST API Integration
 */

export interface GoogleCalendarEventItem {
  id?: string;
  summary?: string;
  description?: string;
  start?: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  end?: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
}

export interface CalendarListEntry {
  id: string;
  summary: string;
  primary?: boolean;
}

/**
 * Lists all calendars from the user's Google account (primary, secondary, notes, holidays)
 */
export const fetchGoogleCalendarList = async (
  accessToken: string
): Promise<CalendarListEntry[]> => {
  try {
    const response = await fetch(
      'https://www.googleapis.com/calendar/v3/users/me/calendarList',
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: 'application/json'
        }
      }
    );

    if (!response.ok) {
      return [{ id: 'primary', summary: 'Agenda Principal', primary: true }];
    }

    const data = await response.json();
    const items = data.items || [];
    if (items.length === 0) {
      return [{ id: 'primary', summary: 'Agenda Principal', primary: true }];
    }

    return items.map((item: any) => ({
      id: item.id,
      summary: item.summary || item.id,
      primary: Boolean(item.primary)
    }));
  } catch {
    return [{ id: 'primary', summary: 'Agenda Principal', primary: true }];
  }
};

/**
 * Fetches events directly from Google Calendar across ALL calendars and pages,
 * extracting full notes, descriptions, and all-day commemorations.
 */
export const fetchGoogleCalendarEvents = async (
  accessToken: string,
  timeMin?: string,
  timeMax?: string
): Promise<Partial<Appointment>[]> => {
  const currentYear = new Date().getFullYear();
  const effectiveTimeMin = timeMin || new Date(currentYear - 2, 0, 1).toISOString();
  const effectiveTimeMax = timeMax || new Date(currentYear + 5, 11, 31, 23, 59, 59).toISOString();

  // 1. Discover all user calendars
  const calendars = await fetchGoogleCalendarList(accessToken);
  const calendarIds = calendars.map((c) => c.id);

  // Always ensure 'primary' is queried
  if (!calendarIds.includes('primary')) {
    calendarIds.unshift('primary');
  }

  const allFetchedItems: { item: GoogleCalendarEventItem; calendarName: string }[] = [];

  // 2. Fetch events from each calendar with pagination
  for (const calId of calendarIds) {
    let pageToken: string | undefined = undefined;
    let pageCount = 0;
    const calObj = calendars.find((c) => c.id === calId);
    const calName = calObj ? calObj.summary : calId;

    do {
      pageCount++;
      const params = new URLSearchParams({
        singleEvents: 'true',
        orderBy: 'startTime',
        maxResults: '250',
        timeMin: effectiveTimeMin,
        timeMax: effectiveTimeMax,
        ...(pageToken ? { pageToken } : {})
      });

      try {
        const response = await fetch(
          `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calId)}/events?${params.toString()}`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              Accept: 'application/json'
            }
          }
        );

        if (!response.ok) {
          // If a secondary calendar fails, continue to others
          break;
        }

        const data = await response.json();
        const items: GoogleCalendarEventItem[] = data.items || [];
        for (const item of items) {
          allFetchedItems.push({ item, calendarName: calName });
        }

        pageToken = data.nextPageToken;
      } catch (err) {
        console.warn(`Erro ao buscar eventos do calendário ${calId}:`, err);
        break;
      }
    } while (pageToken && pageCount < 8);
  }

  // 3. Map into Appointments and Deduplicate
  const appointmentsMap = new Map<string, Partial<Appointment>>();

  for (const { item, calendarName } of allFetchedItems) {
    const rawTitle = item.summary?.trim() || item.description?.trim().slice(0, 50) || 'Anotação sem título';
    const notes = item.description?.trim() || '';

    let date = '';
    let time = '';

    if (item.start?.dateTime) {
      const dt = new Date(item.start.dateTime);
      const y = dt.getFullYear();
      const m = String(dt.getMonth() + 1).padStart(2, '0');
      const d = String(dt.getDate()).padStart(2, '0');
      date = `${y}-${m}-${d}`;
      time = `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`;
    } else if (item.start?.date) {
      date = item.start.date; // YYYY-MM-DD
      // User requested: imported events/notes get automatic 08:00 notification as agenda reminder mode
      time = '08:00';
    }

    if (!date) continue;

    const key = `${date}_${rawTitle.toLowerCase().trim()}`;
    const existing = appointmentsMap.get(key);

    const appt: Partial<Appointment> = {
      title: rawTitle,
      date,
      time: time || '08:00', // Auto 08:00 notification mode
      notes: notes || existing?.notes || (calendarName && calendarName !== 'primary' ? `Agenda: ${calendarName}` : ''),
      category: 'outro',
      status: 'pending',
      alarmEnabled: true, // Always enable alarm/notification for imported reminders
      persistentNotification: true
    };

    // If existing exists without notes and this one has notes, replace
    if (!existing || (!existing.notes && notes)) {
      appointmentsMap.set(key, appt);
    }
  }

  return Array.from(appointmentsMap.values());
};

/**
 * Pushes a single Appointment to Google Calendar
 */
export const pushAppointmentToGoogleCalendar = async (
  accessToken: string,
  appt: Appointment
): Promise<any> => {
  const dateStr = appt.date || new Date().toISOString().split('T')[0];
  const timeStr = appt.time || '09:00';
  
  const startDateTime = `${dateStr}T${timeStr}:00`;
  
  // Calculate end time (+1 hour)
  const [hh, mm] = timeStr.split(':');
  const endHour = String((parseInt(hh || '9', 10) + 1) % 24).padStart(2, '0');
  const endDateTime = `${dateStr}T${endHour}:${mm || '00'}:00`;

  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

  const body = {
    summary: appt.title || 'Compromisso Agenda Perpétua',
    description: `${appt.notes ? appt.notes + '\n\n' : ''}Categoria: ${appt.category.toUpperCase()}\nStatus: ${appt.status.toUpperCase()}\nCadastrado via Agenda Perpétua`,
    start: {
      dateTime: `${startDateTime}`,
      timeZone
    },
    end: {
      dateTime: `${endDateTime}`,
      timeZone
    }
  };

  const response = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    }
  );

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData?.error?.message || `Erro ao salvar evento na Google Agenda: ${response.status}`);
  }

  return response.json();
};

/**
 * Generates a direct Google Calendar Web link to create an event with 1 click
 */
export const generateGoogleCalendarUrl = (appt: Appointment): string => {
  const title = encodeURIComponent(appt.title || 'Compromisso');
  
  // Format Date and Time
  const dateStr = appt.date || new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  const cleanDate = dateStr.replace(/-/g, ''); // YYYYMMDD
  
  let startTime = '090000';
  let endTime = '100000';

  if (appt.time) {
    const timeParts = appt.time.split(':');
    if (timeParts.length === 2) {
      const hours = timeParts[0].padStart(2, '0');
      const mins = timeParts[1].padStart(2, '0');
      startTime = `${hours}${mins}00`;
      
      // Add 1 hour duration by default
      const endHour = String((parseInt(hours, 10) + 1) % 24).padStart(2, '0');
      endTime = `${endHour}${mins}00`;
    }
  }

  const datesParam = `${cleanDate}T${startTime}/${cleanDate}T${endTime}`;

  let detailsText = '';
  if (appt.notes && appt.notes.trim()) {
    detailsText += `Anotações: ${appt.notes}\n\n`;
  }
  detailsText += `Categoria: ${appt.category.toUpperCase()}\nStatus: ${appt.status.toUpperCase()}`;
  detailsText += `\nCadastrado via Agenda Perpétua`;

  const details = encodeURIComponent(detailsText);

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${datesParam}&details=${details}`;
};

/**
 * Generates and triggers download of an .ICS file compatible with Google Calendar, Apple Calendar, and Outlook
 */
export const exportAppointmentsToIcs = (appointments: Appointment[], filename = 'agenda_perpetua_google_calendar.ics') => {
  if (appointments.length === 0) return;

  let icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Agenda Perpetua//NONSGML v1.0//PT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Agenda Perpétua'
  ];

  appointments.forEach((appt) => {
    const dateStr = appt.date ? appt.date.replace(/-/g, '') : '20250101';
    let startTime = '090000';
    let endTime = '100000';

    if (appt.time) {
      const timeParts = appt.time.split(':');
      if (timeParts.length === 2) {
        const hours = timeParts[0].padStart(2, '0');
        const mins = timeParts[1].padStart(2, '0');
        startTime = `${hours}${mins}00`;
        const endHour = String((parseInt(hours, 10) + 1) % 24).padStart(2, '0');
        endTime = `${endHour}${mins}00`;
      }
    }

    const dtStart = `${dateStr}T${startTime}`;
    const dtEnd = `${dateStr}T${endTime}`;

    const summary = (appt.title || 'Compromisso').replace(/\n/g, ' ');
    const notesStr = appt.notes ? appt.notes.replace(/\n/g, '\\n') : '';
    const description = `Categoria: ${appt.category.toUpperCase()}\\nStatus: ${appt.status.toUpperCase()}${notesStr ? '\\nAnotação: ' + notesStr : ''}`;

    icsContent.push(
      'BEGIN:VEVENT',
      `UID:appt-${appt.id || Date.now()}@agendaperpetua.app`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      `SUMMARY:${summary}`,
      `DESCRIPTION:${description}`,
      'STATUS:CONFIRMED',
      'END:VEVENT'
    );
  });

  icsContent.push('END:VCALENDAR');

  const blob = new Blob([icsContent.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Unfolds RFC 5545 line continuations
 */
const unfoldIcs = (icsText: string): string => {
  return icsText.replace(/\r?\n[ \t]/g, '');
};

export const unescapeIcsText = (str: string): string => {
  return str
    .replace(/\\n/gi, '\n')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\')
    .trim();
};

/**
 * Strips HTML formatting that Google Calendar exports inside DESCRIPTION (<html-blob>, <br>, &nbsp;, etc.)
 */
export const cleanDescriptionText = (raw: string): string => {
  if (!raw) return '';
  let text = unescapeIcsText(raw);

  // Convert line breaks and paragraph ends
  text = text.replace(/<br\s*[\/]?>/gi, '\n');
  text = text.replace(/<\/p>/gi, '\n');
  text = text.replace(/<\/div>/gi, '\n');
  text = text.replace(/<\/li>/gi, '\n');

  // Strip remaining HTML tags
  text = text.replace(/<[^>]*>/g, '');

  // Decode common HTML entities
  text = text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');

  // Clean excessive consecutive blank lines
  return text.replace(/\n{3,}/g, '\n\n').trim();
};

/**
 * Parses an imported .ICS calendar file from Google Calendar to extract events with full notes and recurring rules (RRULE)
 */
export const parseIcsCalendar = (icsText: string): Partial<Appointment>[] => {
  const events: Partial<Appointment>[] = [];
  const cleanIcs = unfoldIcs(icsText);
  const vevents = cleanIcs.split('BEGIN:VEVENT');

  for (let i = 1; i < vevents.length; i++) {
    const chunk = vevents[i].split('END:VEVENT')[0];
    
    let title = '';
    let date = '';
    let time = '';
    let notes = '';
    let rrule = '';

    const lines = chunk.split(/\r?\n/);
    for (const line of lines) {
      if (line.startsWith('SUMMARY:')) {
        title = cleanDescriptionText(line.substring(8));
      } else if (line.startsWith('SUMMARY;')) {
        const colonIdx = line.indexOf(':');
        if (colonIdx !== -1) {
          title = cleanDescriptionText(line.substring(colonIdx + 1));
        }
      } else if (line.startsWith('DTSTART')) {
        const valueMatch = line.match(/:(\d{8})(T(\d{4,6})(Z)?)?/);
        if (valueMatch) {
          const rawDate = valueMatch[1]; // YYYYMMDD
          const yNum = parseInt(rawDate.substring(0, 4), 10);
          const mNum = parseInt(rawDate.substring(4, 6), 10);
          const dNum = parseInt(rawDate.substring(6, 8), 10);

          if (valueMatch[3]) {
            const rawTime = valueMatch[3]; // HHMMSS or HHMM
            const hhNum = parseInt(rawTime.substring(0, 2), 10);
            const mmNum = parseInt(rawTime.substring(2, 4), 10);
            const ssNum = rawTime.length >= 6 ? parseInt(rawTime.substring(4, 6), 10) : 0;

            if (valueMatch[4] === 'Z') {
              // Convert UTC timestamp accurately to local device date & time
              const localDt = new Date(Date.UTC(yNum, mNum - 1, dNum, hhNum, mmNum, ssNum));
              date = `${localDt.getFullYear()}-${String(localDt.getMonth() + 1).padStart(2, '0')}-${String(localDt.getDate()).padStart(2, '0')}`;
              time = `${String(localDt.getHours()).padStart(2, '0')}:${String(localDt.getMinutes()).padStart(2, '0')}`;
            } else {
              date = `${rawDate.substring(0, 4)}-${rawDate.substring(4, 6)}-${rawDate.substring(6, 8)}`;
              time = `${rawTime.substring(0, 2)}:${rawTime.substring(2, 4)}`;
            }
          } else {
            date = `${rawDate.substring(0, 4)}-${rawDate.substring(4, 6)}-${rawDate.substring(6, 8)}`;
          }
        }
      } else if (line.startsWith('DESCRIPTION:')) {
        notes = cleanDescriptionText(line.substring(12));
      } else if (line.startsWith('DESCRIPTION;')) {
        const colonIdx = line.indexOf(':');
        if (colonIdx !== -1) {
          notes = cleanDescriptionText(line.substring(colonIdx + 1));
        }
      } else if (line.startsWith('RRULE:')) {
        rrule = line.substring(6).toUpperCase();
      }
    }

    if (!title && notes) {
      const firstLine = notes.split('\n')[0];
      title = firstLine.length > 50 ? firstLine.slice(0, 50) + '...' : firstLine;
    }

    if (title && date) {
      const effectiveTime = time || '08:00';
      // 1. Always push the original event date
      events.push({
        title,
        date,
        time: effectiveTime,
        notes,
        category: 'outro',
        status: 'pending',
        alarmEnabled: true,
        persistentNotification: true
      });

      const currentYear = new Date().getFullYear();
      const maxProjectedYear = Math.max(2030, currentYear + 5);

      // 2. If recurring yearly (Birthdays, Annual Reminders, Holidays)
      if (rrule.includes('FREQ=YEARLY')) {
        const origYear = parseInt(date.substring(0, 4), 10);
        const monthDay = date.substring(4); // e.g. "-09-02"
        let untilYear = maxProjectedYear;
        const untilMatch = rrule.match(/UNTIL=(\d{4})/);
        if (untilMatch) {
          untilYear = Math.min(maxProjectedYear, parseInt(untilMatch[1], 10));
        }

        const startProjYear = Math.max(2024, origYear);
        for (let yr = startProjYear; yr <= untilYear; yr++) {
          if (yr !== origYear) {
            events.push({
              title,
              date: `${yr}${monthDay}`,
              time: effectiveTime,
              notes: notes ? `${notes} (Recorrência Anual)` : '(Recorrência Anual)',
              category: 'outro',
              status: 'pending',
              alarmEnabled: true,
              persistentNotification: true
            });
          }
        }
      }

      // 3. If recurring monthly
      if (rrule.includes('FREQ=MONTHLY')) {
        const dayNum = parseInt(date.substring(8), 10);
        const dayStr = String(dayNum).padStart(2, '0');
        const targetYears = [currentYear - 1, currentYear, currentYear + 1, currentYear + 2];
        for (const yr of targetYears) {
          for (let m = 1; m <= 12; m++) {
            const daysInTargetMonth = new Date(yr, m, 0).getDate();
            if (dayNum > daysInTargetMonth) continue;
            const mStr = String(m).padStart(2, '0');
            const targetDate = `${yr}-${mStr}-${dayStr}`;
            if (targetDate > date || targetDate !== date) {
              events.push({
                title,
                date: targetDate,
                time: effectiveTime,
                notes: notes ? `${notes} (Recorrência Mensal)` : '(Recorrência Mensal)',
                category: 'outro',
                status: 'pending',
                alarmEnabled: true,
                persistentNotification: true
              });
            }
          }
        }
      }
    }
  }

  // Deduplicate before returning
  const seenMap = new Map<string, Partial<Appointment>>();
  for (const ev of events) {
    const key = `${ev.date}_${(ev.title || '').trim().toLowerCase()}_${ev.time || ''}`;
    if (!seenMap.has(key) || (!seenMap.get(key)?.notes && ev.notes)) {
      seenMap.set(key, ev);
    }
  }

  return Array.from(seenMap.values());
};

/**
 * Universal calendar file reader:
 * Supports:
 * - Direct .ics / .ical files
 * - Google Calendar .zip export packages containing multiple calendar .ics files
 */
export const parseCalendarFile = async (file: File): Promise<{
  events: Partial<Appointment>[];
  calendarCount: number;
  calendarNames: string[];
}> => {
  const fileName = file.name.toLowerCase();

  // If user dropped the raw .zip generated by Google Calendar "Exportar"
  if (fileName.endsWith('.zip')) {
    const zip = await JSZip.loadAsync(file);
    const icsFiles = Object.keys(zip.files).filter(
      (path) => (path.endsWith('.ics') || path.endsWith('.ical')) && !path.startsWith('__MACOSX')
    );

    if (icsFiles.length === 0) {
      throw new Error('Nenhum arquivo de calendário (.ics) encontrado dentro do arquivo ZIP.');
    }

    const allEvents: Partial<Appointment>[] = [];
    const calendarNames: string[] = [];

    for (const icsPath of icsFiles) {
      const cleanName = icsPath.replace(/^.*[\\/]/, '').replace(/\.(ics|ical)$/i, '');
      calendarNames.push(cleanName);
      const text = await zip.files[icsPath].async('string');
      const parsed = parseIcsCalendar(text);
      allEvents.push(...parsed);
    }

    // Deduplicate across all sub-calendars
    const map = new Map<string, Partial<Appointment>>();
    for (const ev of allEvents) {
      const key = `${ev.date}_${(ev.title || '').trim().toLowerCase()}`;
      const existing = map.get(key);
      if (!existing) {
        map.set(key, ev);
      } else {
        if (!existing.notes && ev.notes) {
          existing.notes = ev.notes;
        } else if (ev.notes && !existing.notes?.includes(ev.notes)) {
          existing.notes = `${existing.notes}\n${ev.notes}`.trim();
        }
        if (!existing.time && ev.time) {
          existing.time = ev.time;
          existing.alarmEnabled = Boolean(ev.alarmEnabled);
        }
      }
    }

    return {
      events: Array.from(map.values()),
      calendarCount: icsFiles.length,
      calendarNames
    };
  }

  // Direct .ics or .ical file
  if (fileName.endsWith('.ics') || fileName.endsWith('.ical')) {
    const text = await file.text();
    const events = parseIcsCalendar(text);
    const cleanName = file.name.replace(/\.(ics|ical)$/i, '');
    return {
      events,
      calendarCount: 1,
      calendarNames: [cleanName]
    };
  }

  throw new Error('Formato não suportado. Por favor, envie um arquivo .ics ou o arquivo .zip exportado do Google Agenda.');
};
