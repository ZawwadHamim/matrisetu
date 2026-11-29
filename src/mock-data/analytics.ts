// Illustrative series for charts. Fictional — not measured outcomes.
export const MONTHLY = [
  { month: 'Jun', completed: 71, missed: 17, rescheduled: 8, followupRate: 58, responseDays: 4.6 },
  { month: 'Jul', completed: 79, missed: 16, rescheduled: 9, followupRate: 62, responseDays: 4.1 },
  { month: 'Aug', completed: 88, missed: 15, rescheduled: 9, followupRate: 66, responseDays: 3.8 },
  { month: 'Sep', completed: 95, missed: 14, rescheduled: 10, followupRate: 71, responseDays: 3.2 },
  { month: 'Oct', completed: 102, missed: 13, rescheduled: 9, followupRate: 74, responseDays: 2.9 },
  { month: 'Nov', completed: 110, missed: 12, rescheduled: 9, followupRate: 78, responseDays: 2.5 },
].map((m) => ({ ...m, scheduled: m.completed + m.missed + m.rescheduled }))

export const WEEKLY_ATTENDANCE = [
  { week: '26 Oct', completed: 22, missed: 4 },
  { week: '2 Nov', completed: 25, missed: 3 },
  { week: '9 Nov', completed: 24, missed: 4 },
  { week: '16 Nov', completed: 28, missed: 2 },
  { week: '23 Nov', completed: 27, missed: 3 },
  { week: '30 Nov', completed: 12, missed: 1 },
]
