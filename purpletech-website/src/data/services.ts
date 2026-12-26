import type { Pair } from './types'

export interface Service {
  slug: string
  name: string
  /** One line for the menu. */
  short: string
  /** Photograph on cards, and behind the top of the page unless `hero` is set. */
  photo: string
  hero?: string
  /** The first lines of the page. */
  text: string
  /** Heading and line above the parts the visitor can choose. */
  offer: Pair
  items: Pair[]
  /** How the work goes, from the first talk on. */
  steps: { who: string; does: string }[]
  faq: Pair[]
  /** Products that go well with it. */
  related: string[]
}

/** The order here is the order on the site. */
export const services: Service[] = [
  {
    slug: 'websites-with-ai', name: 'Websites with AI', short: 'Every kind, with an assistant built in', photo: 'laptop', hero: 'screens',
    text: 'A website that looks like your brand, answers visitors day and night, and hands every enquiry to your team while it is still warm.',
    offer: ['Every kind of website', 'Tap what you need. We will prepare the first talk around it.'],
    items: [
      ['Company website', 'A clear home for your brand, easy for your team to edit.'],
      ['Online shop', 'Products, payments, stock and orders in one flow.'],
      ['Booking website', 'Appointments, rooms, classes, tables and events.'],
      ['School and college website', 'Admissions, notices, results and online fees.'],
      ['Hospital and clinic website', 'Doctors, departments and online appointments.'],
      ['Marketplace', 'Many sellers, one catalogue, with payouts and reviews.'],
      ['Customer or staff portal', 'A private area behind a login, with its own records.'],
      ['Learning platform', 'Courses, live classes, tests and certificates.'],
      ['Property, travel or directory site', 'Search, filters, maps and enquiries.'],
      ['News, blog or landing page', 'Fast pages for stories and campaigns.'],
      ['3D and interactive website', 'Scenes that move with the visitor, like the one on our home page.'],
      ['New life for an old website', 'A fresh design, with your content and addresses carried over.'],
    ],
    steps: [
      { who: 'You', does: 'Tell us what the website should bring you: calls, orders, admissions or bookings.' },
      { who: 'We', does: 'Show you a first design with your own words and pictures, not sample text.' },
      { who: 'AI', does: 'Learns from your pages, prices and documents, and is tested with real questions.' },
      { who: 'You', does: 'Try it on your own phone and tell us what to change.' },
      { who: 'We', does: 'Put it online, show your team how to edit it, and stay reachable.' },
    ],
    faq: [
      ['Can the assistant say something wrong?', 'It answers from the content you approve. When it is not sure, it says so and passes the question to your team. You can read every conversation.'],
      ['Can we edit the website ourselves?', 'Yes. We build in a content management system, so your team can change texts, pictures and pages without a programmer.'],
      ['We already have a website. Do we have to start again?', 'Not always. We can add an assistant and better forms to many existing websites. If a new one makes more sense, we tell you why.'],
      ['Will old links and search results still work?', 'We list the old addresses before the move and send each one to its new page.'],
    ],
    related: ['cms-with-ai', 'crm-software', 'e-clinic'],
  },
  {
    slug: 'applications-with-ai', name: 'Applications with AI', short: 'Mobile, web and desktop, made to order', photo: 'phone',
    text: 'If you can describe it, we can build it: applications for customers, for teams in the field and for the work behind the counter, with AI where it saves time.',
    offer: ['What we build', 'Choose the parts that sound like your idea.'],
    items: [
      ['AI inside your app', 'Assistants, document reading, voice notes and smart search.'],
      ['Predictions', 'Demand, delays and unusual entries shown before they cost money.'],
      ['Mobile apps', 'iPhone and Android, separately or as one shared app.'],
      ['Web applications', 'Full systems that open in a browser, with nothing to install.'],
      ['Desktop software', 'Programs for counters, labs and offices, also offline.'],
      ['Custom CRM and ERP', 'Sales, stock, finance and HR shaped to your own steps.'],
      ['Delivery and field apps', 'Routes, visits, photos and signatures on the spot.'],
      ['Shop and restaurant apps', 'Billing, kitchen, loyalty and home delivery.'],
      ['Dashboards', 'Live figures for managers on any screen.'],
      ['Connections and APIs', 'Links between payments, maps, messages and older software.'],
    ],
    steps: [
      { who: 'You', does: 'Describe one working day and the step that costs the most time.' },
      { who: 'We', does: 'Draw the screens, so you can tap through the idea before it is built.' },
      { who: 'We', does: 'Build the smallest version that is useful, and put it in real hands.' },
      { who: 'Your team', does: 'Uses it at work and tells us what is missing.' },
      { who: 'We', does: 'Add the next part, and keep the application safe and up to date.' },
    ],
    faq: [
      ['We only have an idea. Is that enough?', 'Yes. We start with a conversation and simple drawings. You decide after you have seen them.'],
      ['iPhone or Android first?', 'Often both, from one shared code base. If your users mostly have one kind of phone, we can start there.'],
      ['Can it work without internet?', 'Yes. Field and counter applications can keep working offline and send their entries later.'],
    ],
    related: ['e-company-system', 'erp-software', 'crm-software'],
  },
  {
    slug: 'digital-marketing-with-cms', name: 'Digital marketing with CMS', short: 'Your own content system, and people who find you', photo: 'analytics',
    text: 'We will build a custom content management system for you, and run the marketing on top of it. Write once, publish everywhere, and follow up every enquiry.',
    offer: ['What it covers', 'Choose content, campaigns or both.'],
    items: [
      ['Custom content management system', 'Built around your pages, your team and your way of approving things.'],
      ['AI writing help', 'First drafts, shorter versions and translations for your team to approve.'],
      ['Media library', 'Pictures, videos and documents in one place, easy to find again.'],
      ['Approvals and history', 'Nothing goes out unread, and every version can be restored.'],
      ['Search engine optimization', 'Pages people find when they look for what you do.'],
      ['Search and social advertising', 'Campaigns for the words and people that lead to enquiries.'],
      ['Social media', 'A calendar, posts and replies on every channel.'],
      ['Email and WhatsApp', 'Useful messages to people who agreed to get them.'],
      ['Content and design', 'Texts, pictures and short videos for each campaign.'],
      ['Clear reports', 'What each campaign cost and what it brought in.'],
    ],
    steps: [
      { who: 'We', does: 'Look at your website, your channels and where enquiries get lost today.' },
      { who: 'We', does: 'Build your content system and bring your existing pages into it.' },
      { who: 'AI', does: 'Prepares a first draft for each channel from one text.' },
      { who: 'You', does: 'Read, change and approve. Then it goes out.' },
      { who: 'Your team', does: 'Finds every new enquiry in the CRM, with the page it came from.' },
    ],
    faq: [
      ['Why a custom system and not a ready-made one?', 'A ready-made system is fine for many websites, and we work with those too. A custom one pays off when you have your own approvals, several brands or data from other software.'],
      ['Do we have to write everything ourselves?', 'No. We can write and design for you, or work with your team. Nothing is published without your approval.'],
      ['Can you guarantee first place on Google?', 'No, and nobody can. We work on the things that improve your position, and show you the change over time.'],
    ],
    related: ['cms-with-ai', 'crm-software', 'e-company-system'],
  },
  {
    slug: 'process-automation', name: 'Process automation', short: 'Let repeat work run by itself', photo: 'robot',
    text: 'Show us work that your team repeats every day. We turn it into a process that runs by itself and asks a person only when a decision is needed.',
    offer: ['What we automate with', 'Choose what fits your work. Most processes use two or three of these together.'],
    items: [
      ['Workflow automation', 'Approvals, reminders, handovers and follow-ups that move without chasing.'],
      ['AI document reading', 'Bills, forms, certificates and contracts turned into clean entries.'],
      ['AI assistants and chatbots', 'Answers on your website, WhatsApp and inside your own systems.'],
      ['Data entry automation', 'Software that copies between systems that cannot talk to each other.'],
      ['Predictions and alerts', 'Early signs of low stock, late payments and unusual entries.'],
      ['Automatic reports', 'Figures from every branch collected, checked and explained.'],
    ],
    steps: [
      { who: 'You', does: 'Show us one process, with the real papers, sheets and messages.' },
      { who: 'We', does: 'Mark which steps can run alone and where a person has to decide.' },
      { who: 'We', does: 'Build it beside your current way of working, so nothing stops.' },
      { who: 'Your team', does: 'Compares both for a while and corrects the rules.' },
      { who: 'System', does: 'Takes over the routine and reports what it could not solve.' },
    ],
    faq: [
      ['Do we have to replace our software?', 'Usually not. We connect what you have. Where two systems cannot talk to each other, automation can carry the data between them.'],
      ['What happens when something unusual comes in?', 'It stops and asks. You set the limits, for example an amount above which a manager must agree.'],
      ['Which process should come first?', 'One that happens often, follows clear rules and annoys everybody. We help you choose.'],
    ],
    related: ['e-company-system', 'erp-software', 'crm-software'],
  },
  {
    slug: 'rollout-and-support', name: 'Rollout and support', short: 'Setup, data, training and help', photo: 'meeting',
    text: 'New software helps only when people use it. We set it up, move your data, train each role and stay with your team after launch.',
    offer: ['What we take care of', 'Choose where you would like help.'],
    items: [
      ['Implementation and setup', 'Roles, fields, permissions and approval limits.'],
      ['Data migration', 'Records cleaned, de-duplicated and checked before the switch.'],
      ['Integrations', 'Links to your sales channels, finance tools and content platforms.'],
      ['Training', 'Practice on real tasks for each role, in small groups.'],
      ['Help after launch', 'Somebody who answers when a user is stuck.'],
      ['Testing and maintenance', 'Regular checks, updates and improvements for new and older software.'],
    ],
    steps: [
      { who: 'We', does: 'List your users, your data and the systems that must stay connected.' },
      { who: 'We', does: 'Move a copy of your data first, and show you what needs cleaning.' },
      { who: 'One team', does: 'Starts early and works with the new system for real.' },
      { who: 'Everyone', does: 'Is trained on their own tasks, then switches over.' },
      { who: 'We', does: 'Stay close in the first weeks, then agree on regular care.' },
    ],
    faq: [
      ['Can you support software you did not build?', 'Often, yes. We look at the code and the setup first, and tell you honestly what we can take on.'],
      ['Will work stop during the switch?', 'We plan the move for a quiet time and keep the old system readable until you are sure.'],
      ['Who trains new employees later?', 'We leave short guides for each role, and can repeat the training when you need it.'],
    ],
    related: ['erp-software', 'hospital-management-system', 'university-automation-software'],
  },
]
export const servicePath = (s: Service) => `/services/${s.slug}`
