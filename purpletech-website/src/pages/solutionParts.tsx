import type { ReactNode } from 'react'
import { Custody } from '../components/Custody'
import { OrderDesk } from '../components/OrderDesk'
import { PeopleViews } from '../components/PeopleViews'
import { ProcessDesk } from '../components/ProcessDesk'
import { Signals } from '../components/Signals'
import { StudentJourney } from '../components/StudentJourney'
import { WardPosting } from '../components/WardPosting'
import { digitalMarketingPeople, digitalMarketingTry, interest } from '../data/marketing'
import { policePeople, policeTry } from '../data/police'
import type { Person, Scenario } from '../data/types'
import { people as campusPeople } from '../data/university'
import { people as medicalPeople } from '../data/ward-posting'
import { RotaPlanner } from './MedicalSections'
import { SuiteAutomation, SuiteControls, SuiteIndustries, SuiteOrderPath } from './SuiteSections'
import { CampusRooms, OfficeMatrix } from './UniversitySections'

/** An extra section: [id, link text, section]. */
type Extra = [string, string, ReactNode]
interface Parts {
  /** The first thing to try, right under the hero. */
  first: ReactNode
  before: Extra[]
  after: Extra[]
}
const views = (people: Person[]): Extra => ['people', 'People', <PeopleViews key="p" people={people} />]
const desk = (slug: string, scenario: Scenario, extra: Extra, people: Person[]): [string, Parts] => [slug, { first: <ProcessDesk scenario={scenario} about={slug} />, before: [extra], after: [views(people)] }]

/** What visitors can try on each solution page. */
export const parts: Record<string, Parts> = {
  'e-business-suite': {
    first: <OrderDesk />,
    before: [],
    after: [
      ['order-path', 'Order path', <SuiteOrderPath key="o" />],
      ['automation', 'Automation', <SuiteAutomation key="a" />],
      ['industries', 'Industries', <SuiteIndustries key="i" />],
      ['control', 'Control', <SuiteControls key="c" />],
    ],
  },
  'university-digitalization': {
    first: <StudentJourney />,
    before: [['offices', 'Offices', <OfficeMatrix key="m" />]],
    after: [views(campusPeople), ['campus', 'Campus', <CampusRooms key="r" />]],
  },
  'medical-college-digitalization': {
    first: <WardPosting />,
    before: [['rota', 'Plan postings', <RotaPlanner key="r" />]],
    after: [views(medicalPeople)],
  },
  ...Object.fromEntries([
    desk('digital-marketing', digitalMarketingTry, ['interest', 'Lead interest', <Signals key="s" id="interest" title="When should somebody call?" text="Tick what a visitor did and watch the interest grow." {...interest} />], digitalMarketingPeople),
    desk('police-automation', policeTry, ['evidence', 'Evidence', <Custody key="c" />], policePeople),
  ]),
}
