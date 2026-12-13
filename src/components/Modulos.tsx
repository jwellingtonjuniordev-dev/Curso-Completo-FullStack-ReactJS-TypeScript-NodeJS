import { useState } from 'react'
import { modulos } from '../data'

export default function Modulos() {
  const [aberto, setAberto] = useState<number | null>(1)

  return (
    <div className="pilha">
      {modulos.map((m) => {
        const expandido = aberto === m.id
        return (
          <article key={m.id} className="cartao">
            <button
              className="acordeao"
              aria-expanded={expandido}
              onClick={() => setAberto(expandido ? null : m.id)}
            >
              <span className="icone-mod" aria-hidden="true">{m.icone}</span>
              <span>
                <span className="etiqueta">Módulo {m.id}</span>
                <strong>{m.titulo}</strong>
              </span>
              <span className="seta" aria-hidden="true">{expandido ? '−' : '+'}</span>
            </button>
            {expandido && (
              <div className="detalhe">
                <h3>Resumo</h3>
                <p>{m.resumo}</p>
                <h3>Porque é importante</h3>
                <p>{m.importancia}</p>
                <h3>Analogia</h3>
                <p className="analogia">{m.analogia}</p>
                <h3>Conceitos-chave</h3>
                <dl className="conceitos">
                  {m.conceitos.map((c) => (
                    <div key={c.termo}>
                      <dt>{c.termo}</dt>
                      <dd>{c.definicao}</dd>
                    </div>
                  ))}
                </dl>
                <h3>Aulas</h3>
                <ul className="aulas">
                  {m.aulas.map((a) => (
                    <li key={a.id}>
                      <i className={`ponto ${a.estado}`} /> <strong>{a.id}</strong> {a.titulo}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </article>
        )
      })}
    </div>
  )
}
