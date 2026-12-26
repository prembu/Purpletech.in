import type { Solution } from './types'

export const university: Solution = {
  slug: 'university-digitalization',
  menu: 'From enquiry to degree in one system',
  photo: 'campus',
  hero: 'hall',
  view: 'lecture',
  light: 'links',
  name: 'University Digitalization',
  art: 'university',
  summary: 'One student record from first enquiry to degree, shared by admissions, the registrar, accounts, faculty and the exam cell.',
  intro:
    'Admissions, academics, fees, examinations and the library stop keeping separate files on the same student. Each office adds its part to one record, on one campus or many.',
  flow: {
    windowTitle: 'Student record',
    recordTitle: 'Neha Verma',
    recordId: 'Main campus',
    stages: [
      { name: 'Enquiry', owner: 'Admissions', adds: [['Interested in', 'BSc Computer Science']], log: 'Enquiry received from the admissions page' },
      { name: 'Admission', owner: 'Admissions', adds: [['Entrance rank', '212'], ['Seat', 'Accepted, round 1'], ['Documents', 'Verified']], log: 'Seat accepted during counselling' },
      { name: 'Registration', owner: 'Registrar', adds: [['Enrolment', '26-CS-0148'], ['Credits', '22 this semester']], log: 'Subjects registered and prerequisites checked' },
      { name: 'Fees', owner: 'Accounts', adds: [['Semester fee', 'Paid online'], ['Scholarship', 'Applied']], log: 'Receipt issued and hall ticket unlocked' },
      { name: 'Exams', owner: 'Exam cell', adds: [['Hall ticket', 'Issued'], ['Result', 'Published']], log: 'Result approved and published to the portal' },
      { name: 'Degree', owner: 'Registrar', adds: [['Degree audit', 'Complete'], ['Library dues', 'None']], log: 'All offices cleared the student to graduate' },
    ],
  },
  areas: [
    {
      name: 'Enquiries and admissions',
      summary: 'Follow every applicant by programme, from first question to a confirmed seat.',
      items: [
        ['Enquiry tracking', 'Record enquiries by programme and source, with follow-ups for counsellors.'],
        ['Online application', 'Applicants fill in one form, upload documents and see their status.'],
        ['Document verification', 'Route each document to the person who checks it and note what is missing.'],
        ['Offers and acceptance', 'Issue offers, record acceptances and keep the history if a choice changes.'],
      ],
    },
    {
      name: 'Entrance exams and counselling',
      summary: 'Run the entrance process online, from registration to seat allotment.',
      items: [
        ['Registration', 'Collect candidate details and exam choices online.'],
        ['Admit cards', 'Generate and release admit cards to eligible candidates.'],
        ['Merit lists', 'Prepare ranked lists using your categories and rules.'],
        ['Seat counselling', 'Allot seats round by round and update what is left.'],
      ],
    },
    {
      name: 'Registration and student records',
      summary: 'The registrar’s single source for who is enrolled, in what, and with which credits.',
      items: [
        ['Course registration', 'Check prerequisites, seats and subject combinations as students choose.'],
        ['Credit tracking', 'Follow credits earned, pending and transferred.'],
        ['Programme changes', 'Move a student to a new programme with fees and credits carried over.'],
        ['Certificates and transcripts', 'Take requests online and route them for approval.'],
      ],
    },
    {
      name: 'Student portal and mobile app',
      summary: 'Students handle everyday requests from a phone.',
      items: [
        ['Digital ID', 'Carry identification in the app.'],
        ['Timetable, fees and results', 'See classes, dues, hall tickets and marks in one place.'],
        ['Notifications', 'Receive notices and urgent campus messages.'],
        ['Grievances', 'Raise a complaint and follow what happens to it.'],
      ],
    },
    {
      name: 'Teaching and timetables',
      summary: 'Match rooms, lecturers and batches, and tell students when something moves.',
      items: [
        ['Programmes and courses', 'Maintain curricula, course structures and the academic calendar.'],
        ['Timetables', 'Plan classes and labs with room, lecturer and capacity checks.'],
        ['Attendance', 'Record attendance by class, biometric device or RFID, and see shortfalls early.'],
        ['Faculty assignments', 'Assign subjects and see each lecturer’s load.'],
        ['Lab allocation', 'Share labs between departments without clashes.'],
      ],
    },
    {
      name: 'Fees and scholarships',
      summary: 'Accounts and students look at the same balance.',
      items: [
        ['Fee plans', 'Set fees by programme, category and semester.'],
        ['Online collection', 'Take payments online and issue receipts.'],
        ['Scholarships', 'Route applications for approval and apply awards to the student’s account.'],
        ['Outstanding fees', 'See dues by programme or campus and send reminders.'],
      ],
    },
    {
      name: 'Examinations and results',
      summary: 'From question bank to published result, with approvals at each handover.',
      items: [
        ['Exam planning', 'Handle exam forms, centres and seating plans.'],
        ['Question banks', 'Build papers from a bank organised by subject and unit.'],
        ['Online and proctored exams', 'Hold exams in the lab or remotely.'],
        ['Evaluation and grading', 'Record marks and apply credit-based grading.'],
        ['Results and degrees', 'Review, approve and publish results, then prepare degree records.'],
      ],
    },
    {
      name: 'Digital learning',
      summary: 'Lectures, material and assignments that stay with the course.',
      items: [
        ['Virtual classrooms', 'Teach live online and keep the session available.'],
        ['Course material', 'Publish notes, video and presentations by unit.'],
        ['Assignments', 'Set, collect and mark work in one place.'],
        ['Progress tracking', 'See who is keeping up and who needs help.'],
      ],
    },
    {
      name: 'Library',
      summary: 'The library knows who is enrolled, and the registrar knows who has dues.',
      items: [
        ['Catalogue', 'Search printed and digital titles together.'],
        ['RFID and barcode circulation', 'Issue and return without paper registers.'],
        ['Fines', 'Calculate overdue fines automatically.'],
        ['Reservations', 'Queue requests for titles that are on loan.'],
      ],
    },
    {
      name: 'Research and PhD',
      summary: 'Follow scholars, projects and publications from registration onward.',
      items: [
        ['Scholar management', 'Track registration, supervisors and progress.'],
        ['Projects and grants', 'Keep budgets, milestones and reports with each project.'],
        ['Publications and patents', 'Build a searchable record of the university’s output.'],
        ['Ethics approvals', 'Route applications and keep the decisions on file.'],
      ],
    },
    {
      name: 'Placements and alumni',
      summary: 'Keep the relationship going after the final semester.',
      items: [
        ['Placement and internships', 'Keep student profiles, company visits, internships and offers together.'],
        ['Job portal', 'Let employers and students find each other.'],
        ['Alumni network', 'Carry the student record over after graduation and stay in touch.'],
      ],
    },
    {
      name: 'University offices and HR',
      summary: 'Files, approvals and staff matters move without paper.',
      items: [
        ['Vice Chancellor and Registrar offices', 'Route files, approvals and decisions with a clear trail.'],
        ['Employee records', 'Manage faculty and staff profiles, attendance, leave and payroll.'],
        ['Budgets', 'Allocate funds by department and follow spending.'],
        ['Stores and purchasing', 'Handle requests, vendors and stock for departments and labs.'],
      ],
    },
    {
      name: 'Affiliated colleges',
      summary: 'Work with affiliated colleges and departments in the same system.',
      items: [
        ['College and department records', 'Maintain courses, intake and faculty for each one.'],
        ['Affiliation', 'Keep applications, approvals and renewals together.'],
      ],
    },
    {
      name: 'Campus reporting',
      summary: 'Leadership sees every campus without asking each one for a spreadsheet.',
      items: [
        ['Enrolment and capacity', 'Compare applications, intake and seats by programme.'],
        ['Fee position', 'See collected and outstanding fees by campus.'],
        ['Compliance records', 'Keep the data regulators ask for ready to export.'],
        ['Multi-campus view', 'Compare campuses while each one keeps its own responsibilities.'],
      ],
    },
    {
      name: 'Command centre and AI',
      summary: 'Leadership asks a question and sees the answer from authorised data.',
      items: [
        ['University command centre', 'One dashboard for admissions, academics, exams, finance, research and placements.'],
        ['Early warnings', 'Spot students whose attendance or marks are slipping.'],
        ['AI assistants', 'Answer common questions for students, faculty and management, within each person’s access.'],
        ['Human oversight', 'Keep an audit trail and leave decisions with people.'],
      ],
    },
  ],
  example: {
    title: 'An applicant changes programme after paying',
    intro: 'It is a small request that usually touches three offices and several emails. Here it is one record moving forward.',
    steps: [
      { who: 'Admissions', does: 'Keeps the first enquiry, the revised offer and the new acceptance together.' },
      { who: 'Registrar', does: 'Checks the new programme’s requirements and the credits that carry over.' },
      { who: 'Accounts', does: 'Applies the deposit already paid and issues a revised statement.' },
      { who: 'Student', does: 'Sees the new programme, timetable and balance in the portal.' },
    ],
  },
  rollout: [
    { name: 'Assess', text: 'We review processes, data, network and classrooms, and agree what matters most.' },
    { name: 'Lay the foundation', text: 'Network, security, digital identity and clean master data come first.' },
    { name: 'Move administration', text: 'Admissions, student records, exams, finance and HR go live, office by office.' },
    { name: 'Extend learning', text: 'The LMS, e-library, digital content and smart classrooms join.' },
    { name: 'Connect the campus', text: 'Labs, auditoriums, CCTV and access control link to the same system.' },
    { name: 'Add intelligence', text: 'Dashboards, early warnings and AI assistants build on data you now trust.' },
  ],
  faq: [
    ['Do we have to replace everything at once?', 'No. The roadmap has separate phases, so you can plan the investment and see results before starting the next one.'],
    ['What happens to our old student records?', 'We clean and import digital records, remove duplicates and check them with your registrar. Paper records can be scanned and indexed through our data digitization service.'],
    ['Can each campus work in its own way?', 'Yes. Each campus manages its own programmes, staff and approvals, while the central office sees all of them.'],
    ['Where is it hosted?', 'In the cloud, on your own servers or a mix of both. We plan it around your policies, and one installation can serve several campuses.'],
    ['Can we keep some of our current systems?', 'Yes. It can connect to payment gateways, SMS and email, biometric devices, library systems and other software you want to keep.'],
    ['Can it follow our own exam and grading rules?', 'Yes. Grading schemes, credit rules and approval steps are set up to match your ordinances.'],
    ['Do you provide classroom and campus equipment too?', 'Yes. Smart classrooms, conference rooms, auditoriums, networking and CCTV can be planned as part of the same project.'],
  ],
  related: ['university-automation-software', 'college-institute-management', 'school-management-system'],
}

/** Which office touches the student record, and when. */
export const matrixStages = ['Apply', 'Join', 'Study', 'Exams', 'Graduate']
export const matrix: { office: string; cells: (string | null)[] }[] = [
  { office: 'Admissions', cells: ['Enquiry, entrance exam, offer', 'Document check', null, null, null] },
  { office: 'Registrar', cells: [null, 'Enrolment, credits', 'Programme changes', 'Eligibility', 'Degree audit, transcript'] },
  { office: 'Accounts', cells: ['Application fee', 'Fee plan, scholarship', 'Instalments, reminders', 'Exam fee', 'Final clearance'] },
  { office: 'Faculty', cells: [null, 'Batches, timetable', 'Classes, attendance, assignments', 'Marks', null] },
  { office: 'Exam cell', cells: [null, null, 'Question banks', 'Hall tickets, results', 'Final result'] },
  { office: 'Library', cells: [null, 'Membership', 'Loans, reservations', null, 'Dues cleared'] },
  { office: 'Placements', cells: [null, null, 'Student profile', null, 'Offers, alumni record'] },
]

/** What each person can do, and what the system answers. */
export const people: { who: string; screen: string; can: [string, string][] }[] = [
  { who: 'Students', screen: 'My semester', can: [['Register for subjects and see the timetable', 'Registered. Your timetable is ready.'], ['Pay fees and download receipts', 'Paid. The receipt is in your documents.'], ['Get hall tickets, results and transcripts', 'Your hall ticket is ready to download.']] },
  { who: 'Faculty', screen: 'My classes', can: [['Take attendance and share material', 'Attendance saved. Two students got a reminder.'], ['Set and mark assignments', 'Assignment sent to the whole class.'], ['Enter marks for approval', 'Marks sent to the exam cell.']] },
  { who: 'Registrar’s office', screen: 'Requests today', can: [['Confirm enrolment and credits', 'Confirmed. The student number is issued.'], ['Approve programme changes', 'Approved. Fees and credits moved over.'], ['Issue certificates after every office has cleared', 'All offices cleared. Certificate issued.']] },
  { who: 'Accounts', screen: 'Fees', can: [['Set fee plans and scholarships', 'Plan saved for the new intake.'], ['Track dues by programme and campus', 'Reminders sent to students with dues.'], ['Match online payments to students', 'Matched. No receipt was typed.']] },
  { who: 'Leadership', screen: 'Command centre', can: [['Open the command centre and compare enrolment with capacity', 'One programme has seats left.'], ['See fees, results and attendance by campus', 'All campuses are on one screen.'], ['Follow approvals that are waiting', 'A reminder went to the approver.']] },
]

export const campus: { name: string; photo: string; text: string }[] = [
  { name: 'Smart classrooms', photo: 'lecture', text: 'Displays, content and recording that connect to the course page.' },
  { name: 'Conference rooms', photo: 'meeting', text: 'Video meetings between campuses, departments and guest speakers.' },
  { name: 'Auditoriums', photo: 'campus', text: 'Sound, projection and streaming for convocations and events.' },
  { name: 'Smart labs and language labs', photo: 'laptop', text: 'Equipped spaces for practical and communication skills.' },
  { name: 'CCTV and access control', photo: 'hall', text: 'Coverage for gates, corridors and examination halls, with visitor records.' },
  { name: 'Network and data centre', photo: 'server', text: 'Campus network and Wi-Fi, servers, backup and recovery.' },
  { name: 'Cybersecurity', photo: 'chip', text: 'Single sign-on, multi-factor sign-in, firewalls and monitoring.' },
]
