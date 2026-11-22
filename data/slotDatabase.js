
export const slotDatabase = {
  // Monday
  A11: { day: 'Monday', startTime: '08:30', endTime: '10:00' },
  B11: { day: 'Monday', startTime: '10:05', endTime: '11:35' },
  C11: { day: 'Monday', startTime: '11:40', endTime: '13:10' },
  A21: { day: 'Monday', startTime: '13:15', endTime: '14:45' },
  A14: { day: 'Monday', startTime: '14:50', endTime: '16:20' },
  B21: { day: 'Monday', startTime: '16:25', endTime: '17:55' },
  C21: { day: 'Monday', startTime: '18:00', endTime: '19:30' },

  // Tuesday
  D11: { day: 'Tuesday', startTime: '08:30', endTime: '10:00' },
  E11: { day: 'Tuesday', startTime: '10:05', endTime: '11:35' },
  F11: { day: 'Tuesday', startTime: '11:40', endTime: '13:10' },
  D21: { day: 'Tuesday', startTime: '13:15', endTime: '14:45' },
  E14: { day: 'Tuesday', startTime: '14:50', endTime: '16:20' },
  E21: { day: 'Tuesday', startTime: '16:25', endTime: '17:55' },
  F21: { day: 'Tuesday', startTime: '18:00', endTime: '19:30' },

  // Wednesday
  A12: { day: 'Wednesday', startTime: '08:30', endTime: '10:00' },
  B12: { day: 'Wednesday', startTime: '10:05', endTime: '11:35' },
  C12: { day: 'Wednesday', startTime: '11:40', endTime: '13:10' },
  A22: { day: 'Wednesday', startTime: '13:15', endTime: '14:45' },
  B14: { day: 'Wednesday', startTime: '14:50', endTime: '16:20' },
  B22: { day: 'Wednesday', startTime: '16:25', endTime: '17:55' },
  A24: { day: 'Wednesday', startTime: '18:00', endTime: '19:30' },

  // Thursday
  D12: { day: 'Thursday', startTime: '08:30', endTime: '10:00' },
  E12: { day: 'Thursday', startTime: '10:05', endTime: '11:35' },
  F12: { day: 'Thursday', startTime: '11:40', endTime: '13:10' },
  D22: { day: 'Thursday', startTime: '13:15', endTime: '14:45' },
  F14: { day: 'Thursday', startTime: '14:50', endTime: '16:20' },
  E22: { day: 'Thursday', startTime: '16:25', endTime: '17:55' },
  F22: { day: 'Thursday', startTime: '18:00', endTime: '19:30' },

  // Friday
  A13: { day: 'Friday', startTime: '08:30', endTime: '10:00' },
  B13: { day: 'Friday', startTime: '10:05', endTime: '11:35' },
  C13: { day: 'Friday', startTime: '11:40', endTime: '13:10' },
  A23: { day: 'Friday', startTime: '13:15', endTime: '14:45' },
  C14: { day: 'Friday', startTime: '14:50', endTime: '16:20' },
  B23: { day: 'Friday', startTime: '16:25', endTime: '17:55' },
  B24: { day: 'Friday', startTime: '18:00', endTime: '19:30' },

  // Saturday
  D13: { day: 'Saturday', startTime: '08:30', endTime: '10:00' },
  E13: { day: 'Saturday', startTime: '10:05', endTime: '11:35' },
  F13: { day: 'Saturday', startTime: '11:40', endTime: '13:10' },
  D23: { day: 'Saturday', startTime: '13:15', endTime: '14:45' },
  D14: { day: 'Saturday', startTime: '14:50', endTime: '16:20' },
  D24: { day: 'Saturday', startTime: '16:25', endTime: '17:55' },
  E23: { day: 'Saturday', startTime: '18:00', endTime: '19:30' },
}

// Accepts: A11, A12, A13
// Also: A11 A12 A13, A11A12A13, A11+A12+A13
export function parseSlotInput(input) {
  const normalized = input.toUpperCase().trim()

  if (!normalized) {
    return { slots: [], invalid: [], duplicates: [] }
  }

  const compact = normalized.replace(/[\s,+]/g, '')

  if (!/^(?:[A-Z]\d{2})+$/.test(compact)) {
    return {
      slots: [],
      invalid: [normalized],
      duplicates: [],
    }
  }

  const slots = compact.match(/[A-Z]\d{2}/g) || []
  const invalid = slots.filter(slot => !slotDatabase[slot])
  const duplicates = slots.filter(
    (slot, index) => slots.indexOf(slot) !== index
  )

  return {
    slots,
    invalid,
    duplicates,
  }
}
