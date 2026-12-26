import type { Pair } from './types'

/** Who does a step once the process is automated. */
export type Doer = 'ai' | 'system' | 'person'
export interface AutoStep {
  by: Doer
  does: string
  result: string
  /** For a person: the button that lets the process continue. */
  ask?: string
}
export interface Process {
  id: string
  name: string
  start: string
  byHand: string[]
  steps: AutoStep[]
  done: string
}

/** Sample processes for the "watch it run" section. */
export const processes: Process[] = [
  {
    id: 'invoice', name: 'Supplier invoices', start: 'An invoice arrives by email',
    byHand: ['Open the email and print the bill', 'Type it into the accounts software', 'Find the purchase order and compare', 'Walk it to a manager for a signature', 'Set a reminder to pay'],
    steps: [
      { by: 'ai', does: 'Reads the invoice', result: 'Supplier, date, items and tax picked out' },
      { by: 'system', does: 'Matches the purchase order', result: 'Quantities agree with the goods received' },
      { by: 'person', does: 'Gives the go-ahead', result: 'Approved by the finance manager', ask: 'Approve the invoice' },
      { by: 'system', does: 'Posts to accounts', result: 'Entry made and payment scheduled' },
      { by: 'system', does: 'Tells the supplier', result: 'Payment date sent by email' },
    ],
    done: 'The invoice is booked. One person made one decision.',
  },
  {
    id: 'orders', name: 'Customer orders', start: 'An order comes in on WhatsApp',
    byHand: ['Read the chat and write the order down', 'Call the warehouse about stock', 'Type the order into a sheet', 'Ask who can deliver it', 'Make the invoice later'],
    steps: [
      { by: 'ai', does: 'Understands the message', result: 'Customer, products and quantities found' },
      { by: 'system', does: 'Checks and reserves stock', result: 'All items held at the nearest branch' },
      { by: 'person', does: 'Confirms the order', result: 'Confirmed by the sales team', ask: 'Confirm the order' },
      { by: 'system', does: 'Plans the delivery', result: 'Picking list and driver assigned' },
      { by: 'system', does: 'Sends the invoice', result: 'Invoice and tracking link sent to the customer' },
    ],
    done: 'The order is on its way, and nobody typed it twice.',
  },
  {
    id: 'admissions', name: 'Student admissions', start: 'A student applies online',
    byHand: ['Download the form and the certificates', 'Check each mark sheet by eye', 'Build the merit list in a sheet', 'Call applicants one by one', 'Enter the student again for fees and ID'],
    steps: [
      { by: 'ai', does: 'Reads the certificates', result: 'Marks and names compared with the form' },
      { by: 'system', does: 'Checks eligibility', result: 'Placed on the merit list' },
      { by: 'person', does: 'Offers the seat', result: 'Offer made by the admissions office', ask: 'Offer the seat' },
      { by: 'system', does: 'Collects the fee', result: 'Payment link sent and receipt issued' },
      { by: 'system', does: 'Opens the student record', result: 'ID card, timetable and library access ready' },
    ],
    done: 'The student is enrolled in every office at once.',
  },
  {
    id: 'people', name: 'Leave and HR', start: 'An employee asks for leave',
    byHand: ['Write an email to the manager', 'Look up the balance in a sheet', 'Ask who else is away', 'Update the calendar', 'Tell payroll at month end'],
    steps: [
      { by: 'system', does: 'Checks the balance', result: 'Enough days left' },
      { by: 'ai', does: 'Looks for clashes', result: 'One teammate away, cover suggested' },
      { by: 'person', does: 'Decides', result: 'Approved by the manager', ask: 'Approve the leave' },
      { by: 'system', does: 'Updates the calendar', result: 'Team and shift plan informed' },
      { by: 'system', does: 'Updates payroll', result: 'Attendance ready for month end' },
    ],
    done: 'Leave, cover and payroll are all settled in one go.',
  },
  {
    id: 'support', name: 'Customer support', start: 'A customer writes in at night',
    byHand: ['Wait until the office opens', 'Read every message to sort it', 'Search old emails for history', 'Forward it to the right team', 'Remember to follow up'],
    steps: [
      { by: 'ai', does: 'Answers straight away', result: 'Order status shared from your own data' },
      { by: 'ai', does: 'Sorts what is left', result: 'Marked as a warranty question' },
      { by: 'system', does: 'Opens a ticket', result: 'Sent to service with the full history' },
      { by: 'person', does: 'Handles the special case', result: 'Replacement agreed by the service team', ask: 'Agree the replacement' },
      { by: 'system', does: 'Follows up', result: 'Customer updated and ticket closed' },
    ],
    done: 'The customer had an answer at night. Your team handled the part that needed them.',
  },
  {
    id: 'reports', name: 'Daily reports', start: 'The working day ends',
    byHand: ['Collect sheets from every branch', 'Fix the columns that do not match', 'Copy the numbers into slides', 'Look for what changed', 'Send it around by email'],
    steps: [
      { by: 'system', does: 'Collects the figures', result: 'Every branch and system included' },
      { by: 'system', does: 'Checks them', result: 'Missing entries requested automatically' },
      { by: 'ai', does: 'Explains what changed', result: 'Slow stock and late payments pointed out' },
      { by: 'person', does: 'Adds a note', result: 'Reviewed by the operations head', ask: 'Send the report' },
      { by: 'system', does: 'Shares the report', result: 'On every manager’s phone' },
    ],
    done: 'Everyone starts tomorrow with the same numbers.',
  },
]

/** The scroll story: each photograph opens into the next. */
export const story: { photo: string; name: string; text: string }[] = [
  { photo: 'message', name: 'It starts with a request', text: 'A form, an email, a photo of a bill or a WhatsApp message. It can arrive any way you like.' },
  { photo: 'chip', name: 'AI reads it', text: 'Names, dates, amounts and items are picked out. When something is unclear, it asks.' },
  { photo: 'team', name: 'The right person decides', text: 'Rules send each case where it belongs. Routine work passes, and the rest waits for one tap.' },
  { photo: 'server', name: 'Your systems update themselves', text: 'Stock, accounts, CRM and reports all receive the same entry. Nobody copies anything.' },
  { photo: 'earth', name: 'Your business keeps moving', text: 'Orders, reminders and reports go out on time, also when the office is closed.' },
]

/** What can be automated, by department. */
export const departments: Pair[] = [
  ['Sales', 'Leads, quotes, follow-ups and orders'],
  ['Accounts', 'Bills, matching, payments and reminders'],
  ['Operations', 'Stock, purchasing, dispatch and maintenance'],
  ['HR', 'Hiring, onboarding, leave and payroll inputs'],
  ['Customer care', 'Replies, tickets, returns and feedback'],
  ['Campus', 'Admissions, fees, exams and certificates'],
  ['Hospital', 'Appointments, records, lab results and billing'],
  ['Management', 'Approvals, alerts and daily reports'],
]
