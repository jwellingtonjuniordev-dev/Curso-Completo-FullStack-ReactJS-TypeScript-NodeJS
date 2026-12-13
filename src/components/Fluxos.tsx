import { useEffect, useState } from 'react'
import { modulos } from '../data'
import FiltroModulo from './FiltroModulo'

export default function Fluxos() {
  const [modId, setModId] = useState<number | 'todos'>(1)
  const [passo, setPasso] = useState(0)
  const [aTocar, setATocar] = useState(true)

  const m = modulos.find((x) => x.id === modId) ?? modulos[0]
  const total = m.fluxo.passos.length

  // Avança automaticamente de passo em passo enquanto a animação estiver ligada.
  useEffect(() => {
    if (!aTocar) return
    const t = setInterval(() => setPasso((p) => (p + 1) % total), 1800)
    return () => clearInterval(t)
  }, [aTocar, total])

  function escolher(id: number | 'todos') {
    setModId(id)
    setPasso(0)
  }

  return (
    <div className="pilha">
      <FiltroModulo valor={modId} onChange={escolher} />
      <section className="cartao">
        <p className="etiqueta">
          {m.icone} Módulo {m.id}
        </p>
        <h2>{m.fluxo.titulo}</h2>
        <ol className="fluxo">
          {m.fluxo.passos.map((p, i) => (
            <li
              key={p.rotulo}
              className={i === passo ? 'no ativo' : i < passo ? 'no feito' : 'no'}
              onClick={() => {
                setPasso(i)
                setATocar(false)
              }}
            >
              <span className="no-num">{i + 1}</span>
              <div>
                <strong>{p.rotulo}</strong>
                {i === passo && <p>{p.detalhe}</p>}
              </div>
              {i < total - 1 && <span className={i < passo ? 'seta-fluxo viva' : 'seta-fluxo'} aria-hidden="true" />}
            </li>
          ))}
        </ol>
        <div className="controlos">
          <button aria-label="Passo anterior" onClick={() => { setATocar(false); setPasso((p) => (p - 1 + total) % total) }}>◀</button>
          <button onClick={() => setATocar((v) => !v)}>{aTocar ? '⏸ Pausa' : '⏵ Animar'}</button>
          <button aria-label="Passo seguinte" onClick={() => { setATocar(false); setPasso((p) => (p + 1) % total) }}>▶</button>
        </div>
      </section>
    </div>
  )
}
