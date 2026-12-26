/** Sample data and rules for the hands-on parts of the Medical College page. Every name and number is invented. */
export const wards = [
  { name: 'General Medicine', ward: 'Ward 3', guide: 'Dr. Menon', taken: [10, 7, 9], skills: ['Take a case history', 'Join a ward round', 'Record vital signs', 'Present a case', 'Draft a discharge note'] },
  { name: 'Surgery', ward: 'Ward 5', guide: 'Dr. Kapoor', taken: [6, 10, 8], skills: ['Take a case history', 'Observe in theatre', 'Help with a dressing', 'Present a case', 'Draft an operation note'] },
  { name: 'Paediatrics', ward: 'Ward 2', guide: 'Dr. Fernandes', taken: [9, 5, 10], skills: ['Take a history from a parent', 'Join a ward round', 'Fill in a growth chart', 'Present a case', 'Draft a discharge note'] },
]
export const starts = ['4 January', '1 February', '1 March']
export const room = 10
export const rules = { days: 24, attend: 20, skills: 4, station: 5 }
export const stations = ['Talking with the patient', 'Examination', 'Written notes']

export const batches = ['Batch A', 'Batch B', 'Batch C', 'Batch D']
export const months = ['January', 'February', 'March', 'April']
export const departments = ['Medicine', 'Surgery', 'Children', 'Eye care']
/** The first draft, with clashes for the visitor to find. */
export const draft = [[0, 1, 2, 3], [0, 2, 1, 3], [2, 3, 0, 1], [3, 0, 1, 1]]

export const people: { who: string; screen: string; can: [string, string][] }[] = [
  { who: 'Student', screen: 'My posting', can: [['See this week’s ward and guide', 'Ward 3, with Dr. Menon, from Monday.'], ['Log a case or a skill', 'Logged. Your guide has been asked to confirm it.'], ['Open a recorded lecture', 'Opened. It remembers where you stopped.']] },
  { who: 'Teaching doctor', screen: 'To confirm', can: [['Confirm a student’s skills', 'Confirmed. The logbook is up to date.'], ['Mark a practical station', 'Marks sent to the exam cell.'], ['See who is falling behind', 'Two students. Their mentors know already.']] },
  { who: 'Dean’s office', screen: 'This month', can: [['Publish the posting rota', 'Published to four batches and four wards.'], ['Check faculty attendance', 'All departments are complete for today.'], ['Prepare the inspection file', 'Collected from records you already keep.']] },
  { who: 'Ward nurse', screen: 'Ward 3 today', can: [['See which students are here', 'Nine of ten have checked in.'], ['Admit a patient', 'Admitted. The bed list is updated.'], ['Hand over the shift', 'Notes passed to the evening team.']] },
  { who: 'Pharmacy', screen: 'Stock and orders', can: [['Dispense a prescription', 'Dispensed, and the stock went down by itself.'], ['Check what expires soon', 'Three items this month. They move to the front.'], ['Reorder what is running low', 'Order drafted for approval.']] },
]
