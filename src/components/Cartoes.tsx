import { useEffect, useMemo, useState } from 'react'
import { modulos } from '../data'
import FiltroModulo from './FiltroModulo'

type Marca = 'sei' | 'rever'
const CHAVE = 'cartoes-progresso'

function carregar(): Record<string, Marca> {
  try {
    return JSON.parse(localStorage.getItem(CHAVE) ?? '{}')
  } catch {
    return {}
  }
}

export default function Cartoes() {
  const [filtro, setFiltro] = useState<number | 'todos'>('todos')
  const [indice, setIndice] = useState(0)
  const [virado, setVirado] = useState(false)
  const [marcas, setMarcas] = useState<Record<string, Marca>>(carregar)

  // Guarda o progresso no dispositivo sempre que muda.
  useEffect(() => {
    localStorage.setItem(CHAVE, JSON.stringify(marcas))
  }, [marcas])

  const lista = useMemo(
    () =>
      modulos
        .filter((m) => filtro === 'todos' || m.id === filtro)
        .flatMap((m) => m.cartoes.map((c, i) => ({ ...c, id: `${m.id}-${i}`, modulo: m }))),
    [filtro],
  )

  const c = lista[indice % lista.length]
  const sabidos = lista.filter((x) => marcas[x.id] === 'sei').length
  const pct = Math.round((sabidos / lista.length) * 100)

  function mudarFiltro(v: number | 'todos') {
    setFiltro(v)
    setIndice(0)
    setVirado(false)
  }
  function marcar(m: Marca) {
    setMarcas((prev) => ({ ...prev, [c.id]: m }))
    setVirado(false)
    setIndice((i) => (i + 1) % lista.length)
  }

  return (
    <div className="pilha">
      <FiltroModulo valor={filtro} onChange={mudarFiltro} permitirTodos />
      <div className="progresso-linha" aria-label={`${pct}% dominado`}>
        <div style={{ width: `${pct}%` }} />
      </div>
      <p className="suave centro">
        {sabidos} de {lista.length} cartões dominados · cartão {(indice % lista.length) + 1}
      </p>

      <button
        className={virado ? 'flashcard virado' : 'flashcard'}
        onClick={() => setVirado((v) => !v)}
        aria-label={virado ? 'Mostrar pergunta' : 'Mostrar resposta'}
      >
        <div className="face frente">
          <span className="etiqueta">
            {c.modulo.icone} M{c.modulo.id}
            {marcas[c.id] === 'sei' ? ' · ✅' : marcas[c.id] === 'rever' ? ' · 🔁' : ''}
          </span>
          <p>{c.frente}</p>
          <span className="suave">Toca para virar</span>
        </div>
        <div className="face verso">
          <p>{c.verso}</p>
        </div>
      </button>

      <div className="controlos">
        <button onClick={() => marcar('rever')}>🔁 Rever</button>
        <button className="primario" onClick={() => marcar('sei')}>
          ✅ Sei
        </button>
      </div>
      <button className="ligacao" onClick={() => setMarcas({})}>
        Repor progresso dos cartões
      </button>
    </div>
  )
}
