import Header from './components/Header'
import Summary from './components/Summary'
import CardsSection from './components/CardsSection'
import SplitSection from './components/SplitSection'
import FixedSection from './components/FixedSection'
import useFinance from './hooks/useFinance'
import useTheme from './hooks/useTheme'
import { MONTHS } from './constants'

export default function App() {
  const { months, cursor, setCursor, data, update, go } = useFinance()
  const { theme, toggle } = useTheme()

  const monthName = MONTHS[cursor.m]
  const monthLabel = `${monthName} de ${cursor.y}`

  return (
    <div className="min-h-screen">
      <Header
        cursor={cursor} setCursor={setCursor} go={go} months={months}
        theme={theme} onToggleTheme={toggle}
      />
      <main className="mx-auto max-w-4xl space-y-8 px-4 py-6">
        <Summary monthName={monthName} data={data} update={update} />
        <CardsSection monthLabel={monthLabel} entries={data.entries} update={update} />
        <div className="grid items-start gap-8 md:grid-cols-2">
          <SplitSection data={data} update={update} />
          <FixedSection fixed={data.fixed} update={update} />
        </div>
      </main>
    </div>
  )
}