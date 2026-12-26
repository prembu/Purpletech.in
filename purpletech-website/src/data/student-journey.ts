/** Sample data and rules for the student journey on the University Digitalization page. */
export const programmes = [
  { name: 'BSc Computer Science', code: 'CS', first: 'Programming 1', main: 300, city: 600 },
  { name: 'BCom Accounting', code: 'CO', first: 'Accounting 1', main: 500, city: 850 },
  { name: 'BDes Product Design', code: 'DE', first: 'Drawing 1', main: 400, city: 700 },
]
export const papers = ['School certificate', 'Photo ID', 'Entrance score']
export const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
/** The first subject takes its name from the programme. `needs` is a subject from an earlier semester. */
export const subjects: { name: string; credits: number; day: number; time: string; needs?: string }[] = [
  { name: '', credits: 4, day: 0, time: '9:00' },
  { name: 'Mathematics 1', credits: 4, day: 1, time: '9:00' },
  { name: 'Statistics', credits: 4, day: 0, time: '9:00' },
  { name: 'Communication', credits: 3, day: 2, time: '11:00' },
  { name: 'Research project', credits: 4, day: 3, time: '14:00', needs: 'Statistics' },
  { name: 'Design studio', credits: 4, day: 3, time: '14:00' },
  { name: 'Environment', credits: 3, day: 4, time: '10:00' },
]
export const credits = { min: 14, max: 18 }
export const needed = { attendance: 75, marks: 40 }
export const grade = (m: number) => (m >= 90 ? 'A+' : m >= 80 ? 'A' : m >= 70 ? 'B+' : m >= 60 ? 'B' : m >= 50 ? 'C' : m >= 40 ? 'D' : 'F')
