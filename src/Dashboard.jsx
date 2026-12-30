import Header from './components/Header'
import Summary from './components/Summary'
import CardsSection from './components/CardsSection'
import SplitSection from './components/SplitSection'
import FixedSection from './components/FixedSection'
import SideNav from './components/SideNav'
import SideSummary from './components/SideSummary'
import Footer from './components/Footer'
import useFinance from './hooks/useFinance'
import useCards from './hooks/useCards'
import { MONTHS } from './constants'

export default function Dashboard({ theme, onToggleTheme, email, onSignOut }) {
  const {
    months,
    loading: loadingFinance,
    error: financeError,
    cursor,
    setCursor,
    data,
    update,
    go,
  } = useFinance()
  const {
    cards,
    loading: loadingCards,
    error: cardsError,
    addCard,
    editCard,
    removeCard,
  } = useCards()

  const loading = loadingFinance || loadingCards
  const error = financeError || cardsError

  const monthName = MONTHS[cursor.m]
  const monthLabel = `${monthName} de ${cursor.y}`

  return (
    <div className="page-bg flex min-h-screen flex-col">
      <Header
        cursor={cursor} setCursor={setCursor} go={go} months={months}
        theme={theme} onToggleTheme={onToggleTheme} email={email} onSignOut={onSignOut}
      />

      <div className="mx-auto flex w-full max-w-[1500px] flex-1 justify-center gap-6 px-2 py-6 sm:px-4">
        <SideNav />

        <main className="min-w-0 max-w-4xl flex-1 space-y-8 rounded-3xl border border-line bg-bg p-4 shadow-2xl sm:p-6">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-[#E5484D]/40 bg-[#E5484D]/10 px-4 py-3 text-sm text-[#E5484D]"
            >
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-16 text-center text-sm text-muted">
              Carregando seus dados...
            </div>
          ) : (
            <>
              <Summary monthName={monthName} data={data} update={update} cards={cards} />
              <CardsSection
                monthLabel={monthLabel} entries={data.entries} update={update}
                cards={cards} addCard={addCard} editCard={editCard} removeCard={removeCard}
              />
              <div className="grid items-start gap-8 md:grid-cols-2">
                <SplitSection data={data} update={update} cards={cards} />
                <FixedSection fixed={data.fixed} update={update} />
              </div>
            </>
          )}
        </main>

        <SideSummary data={data} cards={cards} cursor={cursor} />
      </div>

      <Footer />
    </div>
  )
}