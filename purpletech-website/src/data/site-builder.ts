import type { Pair } from './types'

/** A change the visitor can ask the AI for in the sample website. */
export type Change = 'short' | 'dark' | 'hours' | 'form'
export const changes: [id: Change, ask: string][] = [
  ['short', 'Make the headline shorter'],
  ['dark', 'Use a dark look'],
  ['hours', 'Show our opening hours'],
  ['form', 'Add a form'],
]

export interface SampleSite {
  /** What the visitor runs. */
  kind: string
  name: string
  address: string
  photo: string
  menu: string[]
  title: string
  short: string
  text: string
  button: string
  cards: Pair[]
  hours: Pair[]
  form: { title: string; fields: string[]; button: string }
  /** A visitor's question, the assistant's answer and what reaches the team. */
  chat: { ask: string; answer: string; team: string }[]
}

/** Invented businesses for the try-it website. */
export const sampleSites: SampleSite[] = [
  {
    kind: 'A clinic', name: 'Neem Tree Clinic', address: 'neemtreeclinic.example', photo: 'clinic', menu: ['Doctors', 'Treatments', 'Visit us'],
    title: 'Good care for the whole family, close to home', short: 'Family care, close to home', text: 'Book a visit in a minute. Bring your questions, and we will take time for them.', button: 'Book a visit',
    cards: [['Children', 'Check-ups and vaccinations'], ['Skin', 'Advice and treatment'], ['Heart', 'Tests on the same day']],
    hours: [['Monday to Friday', '8 to 20'], ['Saturday', '9 to 14']],
    form: { title: 'Ask for a visit', fields: ['Your name', 'Phone', 'Reason'], button: 'Send' },
    chat: [
      { ask: 'My son has a fever. Is a doctor there today?', answer: 'Yes. Dr. Rao sees children today and has free times at 16:30 and 17:10. Shall I hold one? If he is hard to wake or struggles to breathe, please go to an emergency room now.', team: 'Visit held for 16:30, child, fever. The front desk confirms.' },
      { ask: 'Do you take my insurance?', answer: 'We work with many insurers. Tell me the name on your card and I will check our list. If it is not there, the front desk will call you.', team: 'Insurance question with a phone number, for the front desk.' },
    ],
  },
  {
    kind: 'A college', name: 'Hillside College', address: 'hillsidecollege.example', photo: 'campus', menu: ['Courses', 'Admissions', 'Campus life'],
    title: 'Study what you love, with teachers who know your name', short: 'Teachers who know your name', text: 'Science, commerce and arts on a green campus. Applications for the new year are open.', button: 'Apply now',
    cards: [['Science', 'Labs open until evening'], ['Commerce', 'Projects with local firms'], ['Arts', 'A stage of your own']],
    hours: [['Admissions office', '9 to 17'], ['Campus tours', 'Saturday at 11']],
    form: { title: 'Get the prospectus', fields: ['Your name', 'Email', 'Course'], button: 'Send it to me' },
    chat: [
      { ask: 'I have 72% in science. Can I get in?', answer: 'You meet the minimum for BSc Physics and BSc Mathematics. Final places depend on the merit list. Shall I start an application with your marks?', team: 'Application started: BSc Physics, 72%. Admissions follows up.' },
      { ask: 'Is there a hostel?', answer: 'Yes, there are separate hostels for women and men, five minutes from the classrooms. You can ask for a room in the application form.', team: 'Interested in the hostel. Added to the applicant’s file.' },
    ],
  },
  {
    kind: 'A shop', name: 'Teak & Thread', address: 'teakandthread.example', photo: 'counter', menu: ['Furniture', 'Fabrics', 'Stores'],
    title: 'Furniture made slowly, for homes that are lived in', short: 'Made slowly, for real homes', text: 'Solid wood, honest prices and delivery to your door. See the grain before you buy.', button: 'See the collection',
    cards: [['Tables', 'Seats four to ten'], ['Chairs', 'Six fabrics'], ['Shelves', 'Made to measure']],
    hours: [['Online shop', 'Always open'], ['Showroom', '10 to 19, closed on Tuesday']],
    form: { title: 'Ask for a fabric sample', fields: ['Your name', 'Address', 'Fabric'], button: 'Send samples' },
    chat: [
      { ask: 'Will a table for eight fit in a 3 metre room?', answer: 'Our table for eight is 2 metres long and 90 centimetres wide. In a 3 metre room, people can still pass if one side has a bench. Would you like to see both together?', team: 'Customer compares the table for eight with a bench. Room is 3 metres.' },
      { ask: 'Where is my order?', answer: 'Give me your order number and I will look. Orders leave our workshop on Tuesdays and Fridays, and you get a message with the delivery time.', team: 'Order status answered. Nothing to do.' },
    ],
  },
  {
    kind: 'A company', name: 'Northline Pumps', address: 'northlinepumps.example', photo: 'warehouse', menu: ['Pumps', 'Service', 'About'],
    title: 'Pumps that keep running, and people who come when they stop', short: 'Pumps that keep running', text: 'For factories, farms and cities. Spare parts on the shelf and engineers near you.', button: 'Ask for a quote',
    cards: [['Industry', 'From one pump to a full line'], ['Farms', 'Solar and electric'], ['Service', 'Repairs and spare parts']],
    hours: [['Sales', 'Monday to Friday, 9 to 18'], ['Service line', 'Every day']],
    form: { title: 'Ask for a quote', fields: ['Your name', 'Company', 'What should it pump?'], button: 'Send' },
    chat: [
      { ask: 'I need a pump for 20 metres and dirty water.', answer: 'For dirty water at 20 metres, look at the ND series. How many litres an hour do you need? With that I can prepare a request for a quote.', team: 'New lead: dirty water, 20 metres. Sales gets the full conversation.' },
      { ask: 'Our pump stopped. Can someone come today?', answer: 'I have marked this as urgent. Please send the number on the metal plate and your address, and an engineer will call you.', team: 'Urgent service case. The engineer on duty has been told.' },
    ],
  },
]
