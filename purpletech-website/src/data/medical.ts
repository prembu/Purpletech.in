import type { Solution } from './types'

export const medical: Solution = {
  slug: 'medical-college-digitalization',
  menu: 'Lectures, postings and hospital together',
  photo: 'surgery',
  hero: 'hospital',
  view: 'surgery',
  light: 'pulse',
  name: 'Medical College Digitalization',
  art: 'medical',
  summary: 'Academic records and clinical training in one place, from postings and logbooks to NMC records.',
  intro: 'A medical student learns in lecture halls and on wards. This solution keeps both sides together, so the college can show what each student studied, practised and was assessed on.',
  areas: [
    { name: 'Clinical training', summary: 'Plan postings and see what each student has done.', items: [['Clinical postings', 'Rotate batches through departments without overloading a ward.'], ['Skills logbooks', 'Students record procedures and faculty confirm them.'], ['Simulation and skills labs', 'Schedule simulation training for students and paramedical staff.'], ['Progress reviews', 'Bring attendance, skills and marks into one review.']] },
    { name: 'Admissions', summary: 'Run entrance, merit and counselling online.', items: [['Online registration', 'Collect applications and verify documents.'], ['Merit and seat allotment', 'Prepare merit lists and follow each seat.']] },
    { name: 'Academics and examinations', summary: 'Curriculum, attendance and assessment by professional year.', items: [['Curriculum planning', 'Lay out subjects, teaching hours and competencies.'], ['Attendance', 'Record by class or biometric device, with alerts for shortfalls.'], ['Theory and practical exams', 'Schedule exams, issue hall tickets and manage OSCE assessments.'], ['Results', 'Process marks, analyse performance and publish.']] },
    { name: 'Digital learning', summary: 'Medical content students can return to.', items: [['Recorded lectures and material', 'Share lectures, e-books and presentations by subject.'], ['Online classes', 'Teach remotely and set digital assignments.'], ['E-library', 'Open medical books and journals online.']] },
    { name: 'Administration and compliance', summary: 'Keep the evidence inspections ask for as work happens.', items: [['NMC records', 'Keep faculty, attendance and training records organised for review.'], ['Faculty and staff', 'Manage workload, attendance, leave and payroll.'], ['Fees and finance', 'Collect fees, plan budgets and report on spending.'], ['Stores and equipment', 'Track supplies, purchases and equipment maintenance.']] },
    { name: 'Attached hospital', summary: 'Connect the college to the hospital where students train.', items: [['Registration, OPD and IPD', 'Register patients, schedule visits and follow admissions.'], ['Electronic medical records', 'Keep history, diagnosis and prescriptions together.'], ['Doctor and nursing workbench', 'See patients, results and tasks on one screen.'], ['Laboratory and pharmacy', 'Follow tests, dispensing, stock and expiry dates.']] },
  ],
  example: {
    title: 'A student misses a week of ward posting',
    intro: 'The gap is seen while it can still be made up, not at the end of the year.',
    steps: [
      { who: 'Department', does: 'Attendance shows the missed days during the posting.' },
      { who: 'Dean’s office', does: 'Finds a later batch with room and extends the posting.' },
      { who: 'Student', does: 'Completes the remaining skills in the logbook.' },
      { who: 'Academic section', does: 'Closes the posting with the full record attached.' },
    ],
  },
  rollout: [
    { name: 'Map', text: 'We set out departments, postings and assessments as you run them now.' },
    { name: 'Start with one year', text: 'One batch uses postings, attendance and logbooks.' },
    { name: 'Add academics', text: 'Examinations, fees and faculty workload join.' },
    { name: 'Connect the hospital', text: 'Scheduling, pharmacy and patient records follow if you need them.' },
  ],
  faq: [
    ['Can we use it without the hospital system?', 'Yes. The college side works alone. The hospital can be connected later.'],
    ['Can departments define their own skills list?', 'Yes. Each department sets the skills and case types its students must record.'],
  ],
  related: ['medical-college-management', 'hospital-management-system', 'e-clinic'],
}
