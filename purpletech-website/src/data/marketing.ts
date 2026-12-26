import type { Person, Scenario, Solution } from './types'

export const digitalMarketing: Solution = {
  slug: 'digital-marketing',
  menu: 'Campaigns that lead to a sale, with follow-up',
  photo: 'analytics', hero: 'analytics', view: 'chart', light: 'graph',
  name: 'Digital Marketing',
  summary: 'Search, social, email and advertising connected to your CRM, so every enquiry is followed up and every campaign can be judged.',
  intro: 'More visitors help only if somebody answers them. We bring people to you, and the system greets, sorts and passes them on before their interest cools down.',
  areas: [
    { name: 'Search', summary: 'Be found when people look for what you do.', items: [['Site health', 'Speed, structure and mobile pages that search engines can read.'], ['Useful pages', 'Content that answers what customers ask.'], ['Local search', 'Maps, opening hours and reviews for each branch.'], ['Search advertising', 'Ads for the words that lead to enquiries.']] },
    { name: 'Social media', summary: 'A plan, a calendar and somebody who replies.', items: [['Content calendar', 'Posts planned, approved and published on time.'], ['Replies', 'Messages from every channel in one inbox.'], ['Paid campaigns', 'Reach people by place, interest and role.'], ['Creators and partners', 'Work with voices your customers trust, and track the results.']] },
    { name: 'Email and WhatsApp', summary: 'The right message after the right action.', items: [['Welcome series', 'Introduce yourself over a few short messages.'], ['Reminders', 'Return to an unfinished form or basket.'], ['Consent', 'Contact only people who agreed, and let them leave easily.']] },
    { name: 'Landing pages', summary: 'One page, one goal.', items: [['Design and copy', 'Pages made for a single campaign.'], ['Testing', 'Show two versions and keep the better one.'], ['Forms', 'Ask for less, and fill in the rest later.']] },
    { name: 'Lead follow-up', summary: 'Marketing and sales look at the same person.', items: [['Lead scoring', 'Call the most interested person first.'], ['Handover to CRM', 'The salesperson sees every page and message before calling.'], ['Automatic nurturing', 'Stay in touch with people who are not ready yet.']] },
    { name: 'Reputation and reports', summary: 'Know what people say and what works.', items: [['Reviews', 'Ask happy customers, and hear about problems early.'], ['One report', 'Every channel, from first click to signed order.'], ['Plain advice', 'What to stop, what to continue and what to try next.']] },
  ],
  example: {
    title: 'An enquiry arrives on Saturday night',
    intro: 'By Monday the customer has answers, and sales knows whom to call first.',
    steps: [
      { who: 'Visitor', does: 'Reads two pages and asks for a brochure.' },
      { who: 'System', does: 'Sends it at once and notes which product was viewed.' },
      { who: 'Visitor', does: 'Opens it on Sunday and returns to compare two models.' },
      { who: 'Sales', does: 'Finds the person at the top of Monday’s list, with the whole story.' },
    ],
  },
  rollout: [
    { name: 'Look', text: 'We review your website, channels, competitors and current enquiries.' },
    { name: 'Plan', text: 'We agree on goals, audience, messages and how success is measured.' },
    { name: 'Connect', text: 'Forms, tracking and CRM are linked so that no enquiry is lost.' },
    { name: 'Run', text: 'Campaigns start small, and what works gets more.' },
    { name: 'Improve', text: 'You get a clear report and next steps every month.' },
  ],
  faq: [
    ['Can you guarantee first place on Google?', 'No, and nobody can. We work on the things that improve your position, and show you the change over time.'],
    ['Do we need your CRM?', 'No. We can connect the one you have. If you have none, our CRM is a good start.'],
    ['Who writes and designs the posts?', 'We can do all of it, or work with your team. Nothing is published without your approval.'],
  ],
  related: ['crm-software', 'cms-with-ai', 'e-company-system'],
}
export const digitalMarketingTry: Scenario = {
  title: 'Campaign desk', note: 'A sample furniture shop. Results depend on your market, so this sample shows the work and not a promise.',
  turns: [
    { name: 'Goal', owner: 'You', ask: 'What should the campaign bring?', text: 'You sell office furniture and have a new chair.', choices: [
      { label: 'Showroom visits', note: 'People who live nearby', then: 'The campaign ends in a booked visit, so that is what we count.', auto: ['Prepared a page with a booking calendar', 'Limited the ads to an hour’s drive'] },
      { label: 'Requests from companies', note: 'Orders of 20 chairs or more', then: 'The campaign ends in a request for a quote, so that is what we count.', auto: ['Prepared a page with a short form', 'Added a question about team size'] },
    ] },
    { name: 'Message', owner: 'Marketing', ask: 'Pick the first line', text: 'Both will be shown to a few people first.', choices: [
      { label: 'Sit better by Friday', note: 'Short and quick', then: 'It gets more clicks, and most visitors stay to read.', auto: ['Tested both lines on a small group', 'Moved on with the better one'] },
      { label: 'The chair your back will thank', note: 'Warm and friendly', then: 'Fewer clicks, but more people fill in the form. That counts for more.', auto: ['Tested both lines on a small group', 'Compared requests, not only clicks'] },
    ] },
    { name: 'Enquiry', owner: 'System', ask: 'Riya asks for details. What next?', text: 'It is 10:40 at night. She looked at three chairs and a delivery page.', choices: [
      { label: 'Call her now', note: 'Strike while it is hot', then: 'It is too late to call. Your rule allows calls between 9 and 7, so this waits until morning.', auto: [], stop: true },
      { label: 'Answer automatically', note: 'Brochure, delivery times and a link', then: 'Riya has her answer within a minute.', auto: ['Sent the brochure for the chairs she viewed', 'Added her to the CRM with her history', 'Put a call on tomorrow’s list'] },
    ] },
    { name: 'Follow up', owner: 'Sales', ask: 'It is morning. Whom do you call first?', text: 'Three new people are on the list.', choices: [
      { label: 'The latest one', note: 'Signed up a minute ago', then: 'He was only looking for a job page. Now try the list by interest.', auto: [], stop: true },
      { label: 'The most interested one', note: 'Riya, sorted by the system', then: 'She was comparing delivery times and is glad you called.', auto: ['Showed you the pages she read', 'Kept the other two in a gentle email series'] },
    ] },
  ],
  end: 'One campaign, one clear answer', endText: 'You know which message brought Riya, what she read and who called her. The next campaign starts from there.',
}
/** What a visitor did. Weights are for the sample only. */
export const interest = {
  signs: [['Read a product page', 1], ['Opened two emails', 1], ['Compared delivery options', 2], ['Downloaded the brochure', 2], ['Asked for a quote', 4]] as [string, number][],
  levels: [
    { from: 0, name: 'Just looking', text: 'No calls and no pressure. Useful posts and pages keep doing their work.', tells: ['Nobody'] },
    { from: 2, name: 'Curious', text: 'A short email series answers the usual questions, one at a time.', tells: ['Email series'] },
    { from: 4, name: 'Interested', text: 'The system suggests a visit or a demo and keeps the salesperson informed.', tells: ['Email series', 'Salesperson'] },
    { from: 7, name: 'Ready to talk', text: 'This person is now first on the call list, with the whole history on screen.', tells: ['Salesperson', 'Sales manager'] },
  ],
}
export const digitalMarketingPeople: Person[] = [
  { who: 'Owner', screen: 'This month', can: [['See where enquiries came from', 'Search brought most, social brought the largest order.'], ['Compare two campaigns', 'The second needed fewer clicks per request.'], ['Read the advice', 'Three suggestions are waiting for your yes.']] },
  { who: 'Marketing', screen: 'Calendar', can: [['Approve next week’s posts', 'Approved. They publish by themselves.'], ['Test a new headline', 'The test is running on a small group.'], ['Answer a comment', 'Replied from the shared inbox.']] },
  { who: 'Sales', screen: 'Call list', can: [['Open the first lead', 'You see what she read and asked.'], ['Log the call', 'Saved. The next step is on Thursday.'], ['Pass a lead back', 'Not ready yet. The email series continues.']] },
]
