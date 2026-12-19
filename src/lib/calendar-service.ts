import { Platform } from 'react-native';
import * as Calendar from 'expo-calendar';

export interface CalendarTripPayload {
  title: string;
  startDate: Date;
  endDate: Date;
  location?: string;
  notes?: string;
}

export interface CalendarSaveResult {
  saved: boolean;
  message: string;
}

async function resolveWritableCalendarId(): Promise<string | null> {
  if (Platform.OS === 'ios') {
    const def = await Calendar.getDefaultCalendarAsync();
    if (def?.id) return def.id;
  }

  const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
  const primary =
    calendars.find((c) => c.allowsModifications && c.isPrimary) ??
    calendars.find((c) => c.allowsModifications);
  return primary?.id ?? null;
}

export async function addTripToCalendar(
  trip: CalendarTripPayload
): Promise<CalendarSaveResult> {
  if (Platform.OS === 'web') {
    return { saved: false, message: 'Calendar sync is only available on mobile devices.' };
  }

  try {
    const perm = await Calendar.requestCalendarPermissionsAsync();
    if (perm.status !== 'granted') {
      return { saved: false, message: 'Calendar permission was not granted.' };
    }

    const calendarId = await resolveWritableCalendarId();
    if (!calendarId) {
      return { saved: false, message: 'No writable calendar found on this device.' };
    }

    await Calendar.createEventAsync(calendarId, {
      title: trip.title,
      startDate: trip.startDate,
      endDate: trip.endDate,
      location: trip.location,
      notes: trip.notes,
      alarms: [{ relativeOffset: -60 }],
    });

    return { saved: true, message: 'Trip saved to your calendar with a 1-hour reminder.' };
  } catch {
    return { saved: false, message: 'Could not save event to calendar.' };
  }
}
