/** Sample data for the order desk on the E-Business Suite page. */
export const limit = 10
export const stock = [
  { name: 'Office chair', one: 'chair', many: 'chairs', free: 90 },
  { name: 'Standing desk', one: 'desk', many: 'desks', free: 40 },
  { name: 'Meeting table', one: 'table', many: 'tables', free: 20 },
]
export const buyers = [
  { name: 'Meridian Interiors', by: 'Website form', says: 'We need 120 chairs and 20 desks for two branches.', qty: [120, 20, 0], doors: ['North branch', 'South branch'] },
  { name: 'Harbour Clinic', by: 'WhatsApp', says: 'New floor opening. 30 chairs and 10 tables, please.', qty: [30, 0, 10], doors: ['Reception', 'Second floor'] },
  { name: 'Lakeside School', by: 'Email', says: 'Can you send 60 desks and 60 chairs before term starts?', qty: [60, 60, 0], doors: ['Main building', 'Library wing'] },
]
export const bankLines = [
  { id: 'fee', text: 'Card terminal fee', note: 'Monthly charge', right: false, why: 'That is a bank fee, so the invoice stays open. Try another.' },
  { id: 'inv', text: 'INV-0932', note: 'Transfer received today', right: true, why: '' },
  { id: 'rent', text: 'Warehouse rent', note: 'Paid out on Monday', right: false, why: 'That money went out, so the invoice stays open. Try another.' },
]
