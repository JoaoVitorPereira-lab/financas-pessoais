import { useState } from 'react'
import Header from './components/Header'
import Summary from './components/Summary'
import CardsSection from './components/CardsSection'
import SplitSection from './components/SplitSection'
import FixedSection from './components/FixedSection'
import ChartsSection from './components/ChartsSection'
import GoalsSection from './components/GoalsSection'
import SideNav from './components/SideNav'
import SideSummary from './components/SideSummary'
import Footer from './components/Footer'
import useFinance from './hooks/useFinance'
import useCards from './hooks/useCards'
import useGoals from './hooks/useGoals'
import { MONTHS } from './constants'
import { exportMonthCsv, exportYearCsv } from './exportCsv'

export default function Dashboard({ theme, onToggleTheme, email, onSignOut }) {
  const {
    months,
    loading: loadingFinance,
    error: financeError,
    cursor,
    setCursor,
    data,
    update,
    addCardEntries,
    importCardEntries,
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
  const {
    goals,
    loading: loadingGoals,
    error: goalsError,
    addGoal,
    editGoal,
    removeGoal,
  } = useGoals()

  const [exportMsg, setExportMsg] = useState('')

  const handleExportMonth = () => {
    exportMonthCsv(cursor, data, cards)
    setExportMsg(`Exportado: ${MONTHS[cursor.m]} de ${cursor.y}`)
    setTimeout(() => setExportMsg(''), 3000)
  }

  const handleExportYear = () => {
    const ok = exportYearCsv(cursor.y, months, cards)
    setExportMsg(
      ok ? `Exportado: ano de ${cursor.y}` : `Nenhum dado salvo em ${cursor.y} para exportar.`
    )
    setTimeout(() => setExportMsg(''), 3000)
  }

  const loading = loadingFinance || loadingCards || loadingGoals
  const error = financeError || cardsError || goalsError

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
                monthLabel={monthLabel}
                entries={data.entries}
                update={update}
                addCardEntries={addCardEntries}
                importCardEntries={importCardEntries}
                cards={cards}
                addCard={addCard}
                editCard={editCard}
                removeCard={removeCard}
              />
              <div className="grid items-start gap-8 md:grid-cols-2">
                <SplitSection data={data} update={update} cards={cards} />
                <FixedSection fixed={data.fixed} update={update} />
              </div>
              <ChartsSection
                data={data}
                cards={cards}
                months={months}
                cursor={cursor}
                setCursor={setCursor}
              />
              <GoalsSection
                goals={goals}
                months={months}
                year={cursor.y}
                addGoal={addGoal}
                editGoal={editGoal}
                removeGoal={removeGoal}
              />

              <section id="exportar" className="scroll-mt-32 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface p-4 sm:p-5">
                <div className="min-w-0">
                  <h2 className="text-base font-bold">Exportar planilha (CSV/Excel)</h2>
                  <p className="text-xs text-muted">
                    {exportMsg || 'Baixe os lançamentos formatados para abrir direto no Excel.'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleExportMonth}
                    className="rounded-lg border border-line bg-bg px-3 py-2 text-sm font-semibold hover:border-accent hover:text-accent"
                  >
                    Exportar mês
                  </button>
                  <button
                    type="button"
                    onClick={handleExportYear}
                    className="rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-bg"
                  >
                    Exportar {cursor.y}
                  </button>
                </div>
              </section>
            </>
          )}
        </main>

        <SideSummary data={data} cards={cards} cursor={cursor} />
      </div>

      <Footer />
    </div>
  )
}