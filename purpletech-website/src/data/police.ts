import type { Person, Scenario, Solution } from './types'

export const police: Solution = {
  slug: 'police-automation',
  menu: 'From the complaint to the court file',
  photo: 'patrol', hero: 'patrol', view: 'justice', light: 'patrol',
  name: 'Police Automation',
  summary: 'Complaints, FIRs, investigation, evidence, duty and stores in one system for stations, districts and headquarters.',
  intro: 'An officer should spend the evening on the case and not on the register. Each entry is made once, at the station or in the field, and follows the case to court.',
  areas: [
    { name: 'Complaints and FIR', summary: 'A clear path from the front desk.', items: [['Complaint register', 'Record complaints at the desk, by phone or online.'], ['FIR', 'Prepare the report from the complaint, without typing it again.'], ['Updates to the complainant', 'A message at each important step.'], ['References and grievances', 'Letters and requests with an owner and a date.']] },
    { name: 'Investigation', summary: 'The case diary, complete and in order.', items: [['Case diary', 'Dated entries from the station or the field.'], ['Record search', 'Look across people, vehicles and earlier cases.'], ['Tasks and deadlines', 'See what is due before the date passes.'], ['Court file', 'Collect documents and move the file to court.']] },
    { name: 'Evidence room', summary: 'Know where every item is, and who had it.', items: [['Seized property', 'Register each item with a photograph and a barcode.'], ['Chain of custody', 'Each handover needs a name, a time and a reason.'], ['Court and laboratory', 'Track items that leave and remind when they are due back.']] },
    { name: 'Duty and people', summary: 'Fair rosters and complete service records.', items: [['Duty roster', 'Plan shifts, patrols and special duty.'], ['Transfers and postings', 'Requests, orders and joining dates.'], ['Service records', 'Leave, training and attendance.']] },
    { name: 'Stores and vehicles', summary: 'Ready when they are needed.', items: [['Arms and ammunition', 'Issue, return and inspection, with a second signature.'], ['Vehicles', 'Fuel, service, drivers and trips.'], ['Stock and buildings', 'Uniforms, equipment, repairs and works.'], ['Budget', 'Requests, approvals and spending.']] },
    { name: 'Command view', summary: 'See patterns without calling every station.', items: [['Crime map', 'Where and when incidents happen.'], ['Patrols', 'Routes covered, and gaps.'], ['Statistics', 'Monthly returns prepared from the daily work.']] },
  ],
  example: {
    title: 'A stolen motorcycle is found in another district',
    intro: 'Two stations work on one case without posting a letter.',
    steps: [
      { who: 'Desk officer', does: 'Records the complaint and prepares the FIR from it.' },
      { who: 'Patrol', does: 'Checks a number plate on the road and gets a match.' },
      { who: 'Evidence room', does: 'Registers the motorcycle with a photograph and a barcode.' },
      { who: 'Owner', does: 'Gets a message and knows which papers to bring.' },
    ],
  },
  rollout: [
    { name: 'Study', text: 'We follow real registers and approvals at one station.' },
    { name: 'Pilot', text: 'One station uses complaints, FIR and evidence first.' },
    { name: 'Extend', text: 'District by district, with duty, stores and command views.' },
    { name: 'Connect', text: 'Links to CCTNS and other systems, where they are approved.' },
    { name: 'Support', text: 'Training for each rank, and help around the clock when agreed.' },
  ],
  faq: [
    ['Where is the data kept?', 'In your own data centre or in an approved cloud. The department decides.'],
    ['Does it work without a connection?', 'Yes. Officers in the field can make entries offline. They are sent when the connection returns.'],
    ['Who can see a case?', 'Access follows rank, station and duty. Every view and change is recorded.'],
  ],
  related: ['e-company-system', 'erp-software'],
}
export const policeTry: Scenario = {
  title: 'Police station', note: 'A sample case with invented people. Procedures and forms follow your own laws and orders.',
  turns: [
    { name: 'Complaint', owner: 'Front desk', ask: 'A shopkeeper reports a break-in', text: 'He is upset and tells the story quickly.', choices: [
      { label: 'Record it now', note: 'Type or dictate', then: 'The complaint has a number, and he has a receipt on his phone.', auto: ['Filled in place, date and time', 'Sent the receipt'] },
      { label: 'Ask him to return tomorrow', note: 'The desk is busy', then: 'The complaint has to be recorded today. The queue shows a free officer at desk 2.', auto: [], stop: true },
    ] },
    { name: 'FIR', owner: 'Duty officer', ask: 'Prepare the FIR', text: 'The facts from the complaint are already in place.', choices: [
      { label: 'Check and sign', note: 'Read it aloud to him first', then: 'Registered. He has his copy.', auto: ['Numbered the FIR', 'Opened the case diary', 'Told the station head'] },
      { label: 'Add a missing detail', note: 'A witness across the street', then: 'Added before signing, and registered.', auto: ['Numbered the FIR', 'Opened the case diary', 'Put the witness on the task list'] },
    ] },
    { name: 'Investigate', owner: 'Investigating officer', ask: 'You are at the shop', text: 'The connection is poor. You find a crowbar behind the counter.', choices: [
      { label: 'Put it in the car', note: 'Register it later', then: 'Not without a record. Photograph and label it here, so that it counts in court.', auto: [], stop: true },
      { label: 'Photograph and label it', note: 'Works offline', then: 'The item has a barcode and a place in the case.', auto: ['Saved the entry on the phone', 'Sent it when the connection returned', 'Reserved a shelf in the evidence room'] },
    ] },
    { name: 'Update', owner: 'System', ask: 'What does the shopkeeper hear?', text: 'A suspect has been identified, and the investigation continues.', choices: [
      { label: 'The case is progressing', note: 'A short, safe message', then: 'He knows that somebody is working on it.', auto: ['Left out names and details', 'Added the message to the diary'] },
      { label: 'The suspect’s name', note: 'He would like to know', then: 'Names stay in the case file. The message goes out without them.', auto: [], stop: true },
    ] },
  ],
  end: 'One case, entered once', endText: 'The complaint became the FIR, the FIR opened the diary, and the evidence is already linked to it.',
}
/** Where the sample item can go, who signs and what the rules say. */
export const custody: { to: string; by: string; reason: string; from: string[]; no: string }[] = [
  { to: 'Evidence room', by: 'Keeper of the evidence room', reason: 'Sealed and stored on shelf C-14', from: ['Scene', 'Laboratory', 'Court'], no: 'It is already on its shelf.' },
  { to: 'Laboratory', by: 'Forensic laboratory', reason: 'Sent for examination, due back in 10 days', from: ['Evidence room'], no: 'An item can go to the laboratory only from the evidence room, so that the seal is checked first.' },
  { to: 'Court', by: 'Court clerk', reason: 'Shown at the hearing', from: ['Evidence room'], no: 'An item can go to court only from the evidence room, so that the seal is checked first.' },
]
export const policePeople: Person[] = [
  { who: 'Officers', screen: 'My cases', can: [['Add a diary entry', 'Saved with time and place.'], ['Search a number plate', 'One match in another district.'], ['See today’s duty', 'Patrol, 6 pm to midnight.']] },
  { who: 'Station head', screen: 'The station', can: [['Give a case to an officer', 'Assigned, with the first tasks.'], ['Approve the roster', 'Published to 34 phones.'], ['See what is due', 'Two reports are due this week.']] },
  { who: 'Headquarters', screen: 'Command view', can: [['Open the crime map', 'Evening thefts rose near the market.'], ['Check vehicles', 'Three are due for service.'], ['Prepare monthly figures', 'Ready, from the daily entries.']] },
  { who: 'Complainant', screen: 'My case', can: [['Check the status', 'The investigation is in progress.'], ['Send a document', 'Added to your case.'], ['Ask for a call', 'The officer will call today.']] },
]
