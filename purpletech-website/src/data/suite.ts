import type { Pair, Solution, Step } from './types'

export const suite: Solution = {
  slug: 'e-business-suite',
  menu: 'CRM, ERP, stock and finance on autopilot',
  photo: 'warehouse',
  hero: 'towers',
  view: 'team',
  light: 'circuit',
  name: 'E-Business Suite',
  art: 'suite',
  summary: 'CRM and ERP in one web-based system. Sales, stock, finance and people work from the same customer, order and price.',
  intro:
    'Sales, operations, finance and HR share one set of records. When sales agrees a term, the warehouse ships to it and accounts invoices to it, and nobody types it twice.',
  flow: {
    windowTitle: 'Order desk',
    recordTitle: 'Meridian Interiors',
    recordId: 'Retail customer',
    stages: [
      { name: 'Enquiry', owner: 'Sales', adds: [['Customer', 'Meridian Interiors'], ['Source', 'Website form'], ['Needs', '120 office chairs']], log: 'Enquiry captured and assigned to Asha' },
      { name: 'Quote', owner: 'Sales', adds: [['Quote', 'Q-1187, revision 2'], ['Terms', '30 days']], log: 'Revision 2 approved by the sales manager' },
      { name: 'Order', owner: 'Sales', adds: [['Order', 'SO-2041'], ['Deliver to', '2 branches']], log: 'Quote accepted and turned into an order' },
      { name: 'Stock', owner: 'Warehouse', adds: [['Reserved', '90 in stock'], ['On purchase', '30, due Friday']], log: 'Shortfall sent to purchasing' },
      { name: 'Delivery', owner: 'Operations', adds: [['Shipment', 'Both branches signed']], log: 'Delivery confirmed at both branches' },
      { name: 'Invoice', owner: 'Finance', adds: [['Invoice', 'INV-0932'], ['Payment', 'Matched to bank']], log: 'Payment matched and order closed' },
    ],
  },
  areas: [
    {
      name: 'CRM and sales',
      summary: 'Every conversation, quote and order for a customer sits in one history.',
      items: [
        ['Prospects and customers', 'One profile per company, with contacts, terms and past activity.'],
        ['Opportunities and pipeline', 'See each deal, its stage and who owns the next step.'],
        ['Proposals and quotes', 'Prepare, revise and approve quotes without losing earlier versions.'],
        ['Sales orders', 'Turn an accepted quote into an order with the same items and terms.'],
        ['Contracts and subscriptions', 'Track start dates, renewals and recurring commitments.'],
        ['Help desk and tickets', 'Log support requests against the customer they came from.'],
        ['Knowledge base', 'Keep the answers your team gives often in one searchable place.'],
      ],
    },
    {
      name: 'Products, stock and fulfilment',
      summary: 'Know what you have, where it is and what has to be bought or made.',
      items: [
        ['Product and service catalogue', 'One list of what you sell, used by quotes, orders and the website.'],
        ['Stock and inventory', 'Live quantities across warehouses, shops and branches.'],
        ['Purchasing and replenishment', 'Handle purchase requests, vendors and supplier orders, with alerts when stock runs low.'],
        ['Barcode and QR codes', 'Scan goods in, out and between warehouses.'],
        ['Shipments', 'Plan part or full deliveries and record what was received.'],
        ['Manufacturing and production orders', 'Issue materials, follow production and book finished goods.'],
      ],
    },
    {
      name: 'Finance and billing',
      summary: 'Invoices come from confirmed deliveries, so accounts and operations agree.',
      items: [
        ['Billing and payments', 'Invoice from the order and see what is paid, due or overdue.'],
        ['Bank reconciliation', 'Match bank lines to invoices and flag what does not fit.'],
        ['Double-entry accounting', 'Post every transaction to the ledger with its source attached.'],
        ['Receivables and payables', 'Follow what customers owe you and what you owe suppliers.'],
        ['Tax and financial reports', 'Calculate tax and prepare statements from the same entries.'],
        ['Several currencies', 'Buy, sell and report in more than one currency.'],
      ],
    },
    {
      name: 'People and HR',
      summary: 'From hiring to payroll, with the right manager approving.',
      items: [
        ['Employee records', 'Roles, documents and reporting lines for every person.'],
        ['Attendance and leave', 'Record attendance, approve leave and see who is away.'],
        ['Payroll', 'Prepare pay from attendance, leave and approved claims.'],
        ['Performance', 'Keep goals and reviews with the employee record.'],
        ['Expense reports', 'Submit claims with receipts and route them for approval.'],
        ['Timesheets', 'Record hours against projects or service jobs.'],
        ['Recruitment', 'Follow candidates from application to joining.'],
        ['Membership management', 'Keep member records, categories and renewals.'],
      ],
    },
    {
      name: 'Projects and productivity',
      summary: 'Work promised to a customer is planned next to the order that created it.',
      items: [
        ['Projects and tasks', 'Break work into tasks with owners, dates and costs.'],
        ['Service interventions', 'Schedule site visits and record what was done.'],
        ['Agenda and calendars', 'Shared calendars for teams, visits and deadlines.'],
      ],
    },
    {
      name: 'Website, CMS and point of sale',
      summary: 'Your site and your counter sell from the same catalogue and stock.',
      items: [
        ['CMS and website tools', 'Edit pages and publish content without a developer.'],
        ['Point of sale', 'Take counter sales, payments and receipts, with stock updated.'],
      ],
    },
    {
      name: 'Marketing',
      summary: 'Campaigns use the customer list your sales team already maintains.',
      items: [
        ['Email campaigns', 'Send to chosen segments and pass replies to sales.'],
        ['Surveys', 'Collect feedback and keep it on the customer record.'],
      ],
    },
    {
      name: 'Assets and documents',
      summary: 'Know what the company owns and find the file that proves it.',
      items: [
        ['Asset register', 'Track equipment, where it is and who uses it.'],
        ['Maintenance and depreciation', 'Schedule servicing and follow value over an asset’s life.'],
        ['Document management', 'Store contracts, quotes and invoices with their versions.'],
      ],
    },
    {
      name: 'Reports and analytics',
      summary: 'Managers read live figures instead of waiting for month-end files.',
      items: [
        ['Dashboards', 'Set up a view for each role, from branch sales to cash position.'],
        ['Business reports', 'Report on sales, stock, overdue invoices and branch performance.'],
        ['Activity log', 'See who changed a record and when.'],
      ],
    },
    {
      name: 'Integrations and developer tools',
      summary: 'Keep the tools that work and connect them to the shared record.',
      items: [
        ['API access', 'Let authorised applications read and write records.'],
        ['External system connectivity', 'Link payment gateways, shipping providers, accounting tools and email.'],
        ['Data import and export', 'Bring in spreadsheets and take your data out when you need it.'],
        ['Module builder', 'Give developers a base for adding your own modules.'],
      ],
    },
  ],
  example: {
    title: 'From a campaign to a paid invoice',
    intro: 'A retailer runs a campaign, wins an order across several branches and closes it without re-entering a line.',
    steps: [
      { who: 'Marketing', does: 'Sends the campaign. Replies arrive in CRM with the campaign recorded as the source.' },
      { who: 'Sales', does: 'Issues one quote, revises it once and gets the discount approved.' },
      { who: 'Operations', does: 'Reserves stock branch by branch and buys only the shortfall.' },
      { who: 'Finance', does: 'Invoices the deliveries that were confirmed and matches the payment.' },
      { who: 'Management', does: 'Sees which campaign the revenue came from.' },
    ],
  },
  rollout: [
    { name: 'Map', text: 'We follow one real process with the people who do it, including the exceptions.' },
    { name: 'Agree', text: 'You decide roles, approval limits and which system owns each field.' },
    { name: 'Connect', text: 'We clean and import your data and link the tools you are keeping.' },
    { name: 'Pilot', text: 'One team runs real work in the suite and checks it against completed orders.' },
    { name: 'Roll out', text: 'Other branches and departments follow, one at a time, with training for each role.' },
  ],
  faq: [
    ['Can we start from spreadsheets?', 'Yes. We map your columns to the right fields, import them and test the result against orders you have already completed before anyone switches.'],
    ['Can we keep the tools we already use?', 'Yes. We review how each one connects and agree which system owns each piece of information, so two systems never disagree.'],
    ['Do we have to use AI?', 'No. The base suite has none. AI chat starts with Advanced, and automation of steps starts with Pro. You choose where a person must approve.'],
    ['Does it work across several companies or branches?', 'Yes. It handles several companies, branches and currencies, with roles and approval rules set by company and location. Pro Max Ultra adds approvals and controls that span several companies.'],
    ['What happens when a request is unclear?', 'It stops and waits for a person. Missing information, conflicts and uncertain matches go to a reviewer you name.'],
  ],
  related: ['crm-software', 'erp-software', 'cms-with-ai', 'e-company-system'],
}

/** The full order path, and the point at which a person must step in. */
export const orderPath: { step: string; owner: string; result: string; person: string }[] = [
  { step: 'Capture the enquiry', owner: 'Sales', result: 'A lead with its source and need', person: 'Details are missing' },
  { step: 'Qualify', owner: 'Sales', result: 'An opportunity with an owner', person: 'The customer may already exist' },
  { step: 'Approve the proposal', owner: 'Sales manager', result: 'A signed-off quote', person: 'The discount passes a limit' },
  { step: 'Set commercial terms', owner: 'Finance', result: 'Credit and payment terms', person: 'The credit limit is exceeded' },
  { step: 'Apply group controls', owner: 'Head office', result: 'Clearance to trade', person: 'More than one company is involved' },
  { step: 'Release the sales order', owner: 'Sales', result: 'A confirmed order', person: 'The acceptance differs from the quote' },
  { step: 'Reserve or buy stock', owner: 'Warehouse', result: 'Reserved stock and purchase orders', person: 'A supplier cannot meet the date' },
  { step: 'Transfer between companies', owner: 'Operations', result: 'A matched internal transfer', person: 'Quantities do not agree' },
  { step: 'Schedule people', owner: 'Operations', result: 'Crews and dates', person: 'Two jobs need the same crew' },
  { step: 'Deliver and get acceptance', owner: 'Operations', result: 'Signed delivery', person: 'Goods are refused or damaged' },
  { step: 'Invoice', owner: 'Finance', result: 'An invoice for what was delivered', person: 'The customer disputes a line' },
  { step: 'Reconcile each company', owner: 'Finance', result: 'Payments matched to invoices', person: 'A payment has no match' },
  { step: 'Consolidate the group', owner: 'Group finance', result: 'One view of all companies', person: 'Internal balances differ' },
  { step: 'Close the loop', owner: 'Account manager', result: 'Feedback on the customer record', person: 'The customer is unhappy' },
]

export const editions: { name: string; lead: string; adds: string; decides: string }[] = [
  { name: 'Base', lead: 'Your team runs every step', adds: 'All core CRM and ERP modules', decides: 'People take every decision' },
  { name: 'Advanced', lead: 'Ask the system questions', adds: 'AI chat about orders and balances, and customer history summaries', decides: 'People take every decision' },
  { name: 'Pro', lead: 'Selected steps run themselves', adds: 'Rules, reminders, task routing and follow-up replies in context', decides: 'People approve important steps' },
  { name: 'Pro Max', lead: 'Whole workflows run with AI', adds: 'AI checks requests against your rules and moves matching work forward', decides: 'People handle exceptions and sign-offs' },
  { name: 'Pro Max Ultra', lead: 'Several companies, one set of controls', adds: 'Approvals across companies, and AI tailored to your policies and reporting', decides: 'People review cross-company exceptions' },
]

/** One sample request, handled at each level. Each step: who does it, and what. */
export const request = 'A customer writes: “Where is my order, and can I add 20 chairs?”'
export const handled: ['person' | 'system', string][][] = [
  [['person', 'Looks up the order'], ['person', 'Writes the reply'], ['person', 'Changes the order'], ['person', 'Approves the change']],
  [['system', 'AI finds the order and sums up the history'], ['person', 'Writes the reply'], ['person', 'Changes the order'], ['person', 'Approves the change']],
  [['system', 'AI finds the order and sums up the history'], ['system', 'Drafts the reply in context'], ['system', 'Sends the change to the right person'], ['person', 'Approves the change']],
  [['system', 'AI finds the order and sums up the history'], ['system', 'Checks the change against your rules'], ['system', 'Updates the order and replies'], ['person', 'Steps in only when a rule is broken']],
  [['system', 'AI finds the order in any of your companies'], ['system', 'Checks the rules of each company involved'], ['system', 'Updates the order and replies'], ['person', 'Reviews only what crosses companies']],
]

export const industries: { name: string; photo: string; items: string }[] = [
  { name: 'Manufacturing', photo: 'robot', items: 'Bills of material, production planning, batch and quality records, supplier coordination' },
  { name: 'Retail and wholesale', photo: 'phone', items: 'Point of sale, replenishment, branch accounts, customer loyalty' },
  { name: 'Distribution and logistics', photo: 'warehouse', items: 'Warehouses, stock movements, deliveries, supplier payments' },
  { name: 'Real estate', photo: 'meeting', items: 'Viewings and offers, property ledgers, contractor billing, unit handover' },
  { name: 'Financial services', photo: 'city', items: 'Client reviews, reconciliation, branch audit reports, document review' },
  { name: 'Credit cooperatives', photo: 'paper', items: 'Member accounts, loan administration, collections register, branch summaries' },
  { name: 'Hospitals and clinics', photo: 'hospital', items: 'Scheduling, pharmacy and supplies, equipment register, visit accounts' },
]

/** What each sample role can open. */
export const branches = ['North branch', 'South branch', 'City branch']
export const roles: { name: string; sees: number[]; text: string }[] = [
  { name: 'Branch manager', sees: [0], text: 'Sees the orders, stock and staff of one branch.' },
  { name: 'Regional manager', sees: [0, 1], text: 'Sees the branches in the region.' },
  { name: 'Head office', sees: [0, 1, 2], text: 'Sees the whole group.' },
]

export const controls: Pair[] = [
  ['Roles by company and location', 'A branch manager sees the branch. Head office sees the group.'],
  ['Limits on transactions', 'Discounts, purchases and payments above a limit you set wait for approval.'],
  ['Changes with a name on them', 'Quotes and documents keep their owner, revisions and approvals.'],
  ['Authorised connections only', 'Other software reads and writes records only when you allow it.'],
]
export type { Step }
