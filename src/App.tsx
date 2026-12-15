import { useEffect, useState } from 'react'
import Progresso from './components/Progresso'
import Modulos from './components/Modulos'
import Fluxos from './components/Fluxos'
import Praticar from './components/Praticar'
import Cartoes from './components/Cartoes'
import Avaliacoes from './components/Avaliacoes'

type Separador = 'progresso' | 'modulos' | 'fluxos' | 'praticar' | 'avaliacoes' | 'cartoes'

const separadores: { id: Separador; rotulo: string; icone: string }[] = [
  { id: 'progresso', rotulo: 'Progresso', icone: '📈' },
  { id: 'modulos', rotulo: 'Módulos', icone: '📚' },
  { id: 'fluxos', rotulo: 'Fluxos', icone: '🔀' },
  { id: 'praticar', rotulo: 'Praticar', icone: '✍️' },
  { id: 'avaliacoes', rotulo: 'Avaliações', icone: '📝' },
  { id: 'cartoes', rotulo: 'Cartões', icone: '🃏' },
]

export default function App() {
  const [ativo, setAtivo] = useState<Separador>(() => {
    const doEndereco = window.location.hash.slice(1) as Separador
    if (separadores.some((s) => s.id === doEndereco)) return doEndereco
    return (localStorage.getItem('separador') as Separador | null) ?? 'progresso'
  })

  function mudar(id: Separador) {
    setAtivo(id)
    localStorage.setItem('separador', id)
    history.replaceState(null, '', `#${id}`)
    window.scrollTo({ top: 0 })
  }

  // Ligações internas (ex.: <a href="#avaliacoes">) mudam de separador.
  useEffect(() => {
    const aoMudar = () => {
      const id = window.location.hash.slice(1) as Separador
      if (separadores.some((s) => s.id === id)) mudar(id)
    }
    window.addEventListener('hashchange', aoMudar)
    return () => window.removeEventListener('hashchange', aoMudar)
  }, [])

  const atual = separadores.find((s) => s.id === ativo)!

  return (
    <div className="app">
      <header className="topo">
        <span className="topo-marca">Curso Fullstack</span>
        <h1>{atual.rotulo}</h1>
      </header>

      <main className="conteudo">
        {ativo === 'progresso' && <Progresso />}
        {ativo === 'modulos' && <Modulos />}
        {ativo === 'fluxos' && <Fluxos />}
        {ativo === 'praticar' && <Praticar />}
        {ativo === 'avaliacoes' && <Avaliacoes />}
        {ativo === 'cartoes' && <Cartoes />}
      </main>

      <nav className="barra" aria-label="Separadores">
        {separadores.map((s) => (
          <button
            key={s.id}
            className={s.id === ativo ? 'ativo' : ''}
            aria-current={s.id === ativo ? 'page' : undefined}
            onClick={() => mudar(s.id)}
          >
            <span aria-hidden="true">{s.icone}</span>
            {s.rotulo}
          </button>
        ))}
      </nav>
    </div>
  )
}
