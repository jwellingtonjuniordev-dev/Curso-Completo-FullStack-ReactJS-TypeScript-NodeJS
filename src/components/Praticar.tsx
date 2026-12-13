import { useState } from 'react'
import { modulos } from '../data'
import FiltroModulo from './FiltroModulo'

const LETRAS = ['A', 'B', 'C', 'D']

export default function Praticar() {
  const [modId, setModId] = useState<number | 'todos'>(1)
  const [indice, setIndice] = useState(0)
  const [escolha, setEscolha] = useState<number | null>(null)
  const [dicas, setDicas] = useState(0)
  const [verificado, setVerificado] = useState(false)

  const m = modulos.find((x) => x.id === modId) ?? modulos[0]
  const ex = m.exercicios[indice]

  function reiniciar() {
    setEscolha(null)
    setDicas(0)
    setVerificado(false)
  }
  function mudarModulo(id: number | 'todos') {
    setModId(id)
    setIndice(0)
    reiniciar()
  }
  function seguinte() {
    setIndice((i) => (i + 1) % m.exercicios.length)
    reiniciar()
  }

  return (
    <div className="pilha">
      <FiltroModulo valor={modId} onChange={mudarModulo} />
      <section className="cartao">
        <p className="etiqueta">
          {m.icone} Módulo {m.id} · Exercício {indice + 1} de {m.exercicios.length}
        </p>
        <h2 className="pergunta">{ex.pergunta}</h2>
        <div className="opcoes">
          {ex.opcoes.map((o, i) => {
            let cls = 'opcao'
            if (escolha === i) cls += ' escolhida'
            if (verificado && i === ex.correta) cls += ' certa'
            if (verificado && escolha === i && i !== ex.correta) cls += ' errada'
            return (
              <button key={i} className={cls} disabled={verificado} onClick={() => setEscolha(i)}>
                <span className="letra">{LETRAS[i]}</span> {o}
              </button>
            )
          })}
        </div>

        {dicas > 0 && (
          <ul className="dicas">
            {ex.dicas.slice(0, dicas).map((d, i) => (
              <li key={i}>💡 Dica {i + 1}: {d}</li>
            ))}
          </ul>
        )}

        {verificado && (
          <p className={escolha === ex.correta ? 'feedback ok' : 'feedback mau'}>
            {escolha === ex.correta ? '✅ Certo! ' : `❌ A correta é ${LETRAS[ex.correta]}. `}
            {ex.explicacao}
          </p>
        )}

        <div className="controlos">
          {!verificado && dicas < ex.dicas.length && (
            <button onClick={() => setDicas((d) => d + 1)}>💡 Pedir dica</button>
          )}
          {!verificado ? (
            <button className="primario" disabled={escolha === null} onClick={() => setVerificado(true)}>
              Verificar
            </button>
          ) : (
            <button className="primario" onClick={seguinte}>
              Seguinte ▶
            </button>
          )}
        </div>
      </section>
      <p className="suave centro">
        Exercícios de treino. As avaliações oficiais das aulas são feitas na conversa com o professor.
      </p>
    </div>
  )
}
