import { useState } from 'react'
import { modulos } from '../data'
import { baralhar } from '../lib/aleatorio'
import { marcarCartao, reporCartoes, useProgresso, type Marca } from '../lib/progresso'
import FiltroModulo from './FiltroModulo'

/** Cartões do filtro, por ordem aleatória. */
const sortear = (filtro: number | 'todos') =>
  baralhar(
    modulos
      .filter((m) => filtro === 'todos' || m.id === filtro)
      .flatMap((m) => m.cartoes.map((c, i) => ({ ...c, id: `${m.id}-${i}`, modulo: m }))),
  )

export default function Cartoes() {
  const [filtro, setFiltro] = useState<number | 'todos'>('todos')
  const [indice, setIndice] = useState(0)
  const [virado, setVirado] = useState(false)
  const [lista, setLista] = useState(() => sortear('todos'))
  // Progresso guardado no dispositivo e sincronizado entre dispositivos.
  const progresso = useProgresso()
  const marcas: Record<string, Marca | undefined> = Object.fromEntries(
    Object.entries(progresso.cartoes).map(([id, e]) => [id, e.v ?? undefined]),
  )

  const c = lista[indice % lista.length]
  const sabidos = lista.filter((x) => marcas[x.id] === 'sei').length
  const pct = Math.round((sabidos / lista.length) * 100)

  function mudarFiltro(v: number | 'todos') {
    setFiltro(v)
    setLista(sortear(v))
    setIndice(0)
    setVirado(false)
  }
  function marcar(m: Marca) {
    marcarCartao(c.id, m)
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
      <button
        className="ligacao"
        onClick={() => {
          setLista(sortear(filtro))
          setIndice(0)
          setVirado(false)
        }}
      >
        🔀 Baralhar outra vez
      </button>
      <button className="ligacao" onClick={reporCartoes}>
        Repor progresso dos cartões
      </button>
    </div>
  )
}
