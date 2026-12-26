export type Pair = [string, string]

export interface FlowStage {
  name: string
  owner: string
  /** Fields this team adds to the shared record. */
  adds: Pair[]
  log: string
}
export interface Flow {
  windowTitle: string
  recordTitle: string
  recordId: string
  stages: FlowStage[]
}
export interface ModuleArea {
  name: string
  summary: string
  items: Pair[]
}
export interface Step {
  name: string
  text: string
}
export interface WorkedExample {
  title: string
  intro: string
  steps: { who: string; does: string }[]
}
export interface Solution {
  slug: string
  /** One line for the menu. */
  menu: string
  /** Photograph on cards and at the end of the page. */
  photo: string
  /** Photograph behind the top of the page. */
  hero: string
  /** Photograph behind the introduction. */
  view: string
  /** The moving light drawn over the hero photograph. */
  light: Light
  name: string
  /** Still of its world in the home page flight, for the solutions that have one. */
  art?: string
  summary: string
  intro: string
  /** The record shown as cards in the 3D journey. */
  flow?: Flow
  areas: ModuleArea[]
  example: WorkedExample
  rollout: Step[]
  faq: Pair[]
  related: string[]
}
export type Light = 'circuit' | 'links' | 'pulse' | 'graph' | 'patrol'

/** One thing the visitor can decide in a sample process. */
export interface Choice {
  label: string
  note: string
  /** What the visitor sees after choosing it. */
  then: string
  /** What the system does by itself as a result. */
  auto: string[]
  /** The rules do not allow it: say why and let the visitor choose again. */
  stop?: boolean
}
export interface Turn {
  name: string
  owner: string
  ask: string
  text: string
  choices: Choice[]
}
export interface Scenario {
  title: string
  note: string
  turns: Turn[]
  end: string
  endText: string
}
export interface Person {
  who: string
  screen: string
  /** A task, and what the screen says once it is done. */
  can: Pair[]
}
/** A role, how the work goes without the system, and how it goes with it. */
export type Role = [who: string, today: string, after: string]
export interface Product {
  slug: string
  category: CategoryId
  photo: string
  name: string
  short: string
  overview: string
  covers: Pair[]
  suits: string
  roles: Role[]
  /** One job from start to finish. */
  job: { title: string; steps: { who: string; does: string }[] }
  faq: Pair[]
  solution: string
}
export type CategoryId = 'education' | 'health' | 'corporate'
