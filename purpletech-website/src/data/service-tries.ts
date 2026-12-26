import type { Scenario } from './types'

export const applicationTry: Scenario = {
  title: 'App planner', note: 'A sample to show how we think. Your application starts from your own day.',
  turns: [
    { name: 'Users', owner: 'You', ask: 'Who will hold it in their hand?', text: 'A water purifier company wants an app. It can only start with one group.', choices: [
      { label: 'Service engineers', note: '30 people, on the road all day', then: 'They lose the most time today, so they feel the difference first.', auto: ['Planned large buttons for one-handed use', 'Added offline use for basements'] },
      { label: 'Customers', note: 'They want to book a visit', then: 'Booking is easy to understand, and every request arrives complete.', auto: ['Planned booking without a password', 'Added photos of the machine to each request'] },
    ] },
    { name: 'First version', owner: 'Together', ask: 'What goes into the first version?', text: 'The wish list has 40 entries.', choices: [
      { label: 'All 40', note: 'So that nothing is missing', then: 'Then nobody uses it for a long time, and half the list turns out to be a guess. Start smaller.', auto: [], stop: true },
      { label: 'The five used every day', note: 'Visit, route, photo, parts and signature', then: 'It is useful from the first day. The other wishes wait until real users ask for them.', auto: ['Put the other 35 wishes on a list', 'Prepared screens to tap through'] },
    ] },
    { name: 'AI', owner: 'We', ask: 'Where does AI help?', text: 'Engineers type reports in the evening, tired and from memory.', choices: [
      { label: 'It writes the report', note: 'From a voice note and two photos', then: 'The engineer speaks for 20 seconds, reads the report and confirms it.', auto: ['Turned the voice note into a report', 'Matched the photo with the right spare part'] },
      { label: 'It plans the route', note: 'From addresses and working hours', then: 'Visits are sorted by place and urgency. The engineer can still change the order.', auto: ['Sorted today’s visits by distance', 'Told customers the expected time'] },
    ] },
    { name: 'Launch', owner: 'You', ask: 'How do you start?', text: 'The first version works in our tests.', choices: [
      { label: 'Everyone on Monday', note: 'All 30 at once', then: 'One surprise would stop all 30. Let a few people find it first.', auto: [], stop: true },
      { label: 'Three engineers for two weeks', note: 'Then the others', then: 'They find two things nobody thought of. Both are fixed before the others join.', auto: ['Collected their feedback inside the app', 'Kept the paper form as a safety net'] },
    ] },
  ],
  end: 'A small app that people use', endText: 'The next version is planned from what the engineers really do, not from the first wish list.',
}

export const rolloutTry: Scenario = {
  title: 'Switch-over plan', note: 'A sample trading company with three branches.',
  turns: [
    { name: 'Data', owner: 'We', ask: 'The old customer list has 9,000 entries. What next?', text: 'About 1,400 look like duplicates.', choices: [
      { label: 'Move everything as it is', note: 'Clean it up later', then: 'Then every salesperson finds the same customer twice on the first day. Clean first.', auto: [], stop: true },
      { label: 'Merge, then move', note: 'You confirm the doubtful ones', then: 'Clear duplicates merge by themselves. You look only at 60 doubtful pairs.', auto: ['Merged entries with the same tax number', 'Kept a full copy of the old list'] },
    ] },
    { name: 'Pilot', owner: 'One branch', ask: 'Which branch goes first?', text: 'One is large and busy, one is small and curious.', choices: [
      { label: 'The small, curious one', note: 'Eight people', then: 'They try everything and tell you what is unclear.', auto: ['Opened the new system for one branch', 'Kept its figures in step with the others'] },
      { label: 'The large one', note: 'Forty people', then: 'More risk, but every kind of case appears early. We send two trainers.', auto: ['Opened the new system for one branch', 'Put a help button on every screen'] },
    ] },
    { name: 'Training', owner: 'Each role', ask: 'How do people learn it?', text: 'The storekeeper and the accountant do very different work.', choices: [
      { label: 'One long session for all', note: 'Three hours, every feature', then: 'Most of it is about other people’s work, and forgotten by Friday.', auto: [], stop: true },
      { label: 'Short practice for each role', note: '40 minutes with real tasks', then: 'Everyone has done their own work in the new system once before it counts.', auto: ['Prepared practice data for each role', 'Left a one-page guide at each desk'] },
    ] },
    { name: 'Switch', owner: 'Everyone', ask: 'When do you switch?', text: 'Month end is in four days.', choices: [
      { label: 'After month end', note: 'On a quiet weekend', then: 'The books close in the old system, and the new month starts clean.', auto: ['Moved the last changes on Saturday', 'Compared totals in both systems', 'Kept the old system readable'] },
      { label: 'Tomorrow', note: 'The sooner the better', then: 'Accounts would have to close a month in two systems. Wait a few days.', auto: [], stop: true },
    ] },
  ],
  end: 'Monday is a normal day', endText: 'People know their screens, the figures match and somebody answers when a question comes up.',
}
