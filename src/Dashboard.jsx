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
import { brl } from './utils'
import { importLocalData, readLocalBackup } from './storage'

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

  const [hasLocalData] = useState(() => readLocalBackup().hasData)
  const [importing, setImporting] = useState(false)
  const [importError, setImportError] = useState(null)
  const [importReport, setImportReport] = useState(null)

  const handleImportLocal = async () => {
    setImporting(true)
    setImportError(null)
    try {
      const report = await importLocalData()
      setImportReport(report)
    } catch (err) {
      console.error('Erro ao importar dados:', err)
      setImportError(err.message || 'Erro ao importar dados deste navegador.')
    } finally {
      setImporting(false)
    }
  }

  const loading = loadingFinance || loadingCards || loadingGoals
  const error = importError || financeError || cardsError || goalsError

  const monthName = MONTHS[cursor.m]
  const monthLabel = `${monthName} de ${cursor.y}`

  return (
    <div className="page-bg flex min-h-screen flex-col">
      <Header
        cursor={cursor} setCursor={setCursor} go={go} months={months}
        theme={theme} onToggleTheme={onToggleTheme} email={email} onSignOut={onSignOut}
        hasLocalData={hasLocalData} importing={importing} onImportLocal={handleImportLocal}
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

          {importReport && (
            <div className="rounded-xl border border-accent/40 bg-accent/10 p-4 text-sm">
              <p className="font-bold text-accent">Importação concluída!</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <div className="rounded-lg border border-line bg-surface p-3">
                  <p className="font-semibold">No navegador</p>
                  <p className="text-muted">
                    {importReport.local.cards} cartões • {importReport.local.months} meses
                  </p>
                  <p className="text-muted">
                    Fixos: {importReport.local.fixedCount} ({brl(importReport.local.fixedTotal)})
                  </p>
                  <p className="text-muted">
                    Lançamentos: {importReport.local.entriesCount} ({brl(importReport.local.entriesTotal)})
                  </p>
                </div>
                <div className="rounded-lg border border-line bg-surface p-3">
                  <p className="font-semibold">Na conta (Supabase)</p>
                  <p className="text-muted">
                    {importReport.remote.cards} cartões • {importReport.remote.months} meses
                  </p>
                  <p className="text-muted">
                    Fixos: {importReport.remote.fixedCount} ({brl(importReport.remote.fixedTotal)})
                  </p>
                  <p className="text-muted">
                    Lançamentos: {importReport.remote.entriesCount} ({brl(importReport.remote.entriesTotal)})
                  </p>
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => window.location.reload()}
                  className="rounded-full bg-accent px-4 py-1.5 text-xs font-semibold text-bg"
                >
                  Recarregar para ver os dados
                </button>
                <button
                  onClick={() => setImportReport(null)}
                  className="rounded-full border border-line bg-surface px-4 py-1.5 text-xs text-muted"
                >
                  Fechar
                </button>
              </div>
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
                addCardEntries={addCardEntries}
                cards={cards} addCard={addCard} editCard={editCard} removeCard={removeCard}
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
            </>
          )}
        </main>

        <SideSummary data={data} cards={cards} cursor={cursor} />
      </div>

      <Footer />
    </div>
  )
}