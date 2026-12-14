import Sincronizar from './Sincronizar'
import { avaliacoesCorrigidas, estado, modulos, OBJETIVO, percentagemConcluida, todasAsAulas } from '../data'

function Anel({ valor }: { valor: number }) {
  const r = 52
  const c = 2 * Math.PI * r
  return (
    <svg className="anel" viewBox="0 0 120 120" role="img" aria-label={`${valor}% do curso concluído`}>
      <circle cx="60" cy="60" r={r} className="anel-fundo" />
      <circle
        cx="60"
        cy="60"
        r={r}
        className="anel-valor"
        strokeDasharray={c}
        strokeDashoffset={c - (c * valor) / 100}
      />
      <text x="60" y="58" textAnchor="middle" className="anel-num">
        {valor}%
      </text>
      <text x="60" y="76" textAnchor="middle" className="anel-legenda">
        concluído
      </text>
    </svg>
  )
}

export default function Progresso() {
  const pct = percentagemConcluida()
  const aulas = todasAsAulas()
  const feitas = aulas.filter((a) => a.estado === 'concluida').length
  const avs = avaliacoesCorrigidas()
  const media = avs.length ? Math.round(avs.reduce((s, a) => s + a.nota, 0) / avs.length) : null

  return (
    <div className="pilha">
      <section className="cartao destaque">
        <Anel valor={pct} />
        <div>
          <p className="etiqueta">Aula atual</p>
          <p className="grande">{estado.aulaAtual}</p>
          <p>
            {feitas} de {aulas.length} aulas concluídas
          </p>
          <p className="suave">{estado.nota}</p>
          <p className="suave">Atualizado em {estado.ultimaAtualizacao}</p>
        </div>
      </section>

      <section className="cartao">
        <h2>Avaliações vs objetivo ({OBJETIVO}%)</h2>
        {avs.length === 0 ? (
          <p className="suave">Ainda não há avaliações corrigidas. A primeira é a da Aula 1.1.</p>
        ) : (
          <>
            <p>
              Média: <strong>{media}%</strong>
            </p>
            <div className="barras">
              <div className="linha-objetivo" style={{ bottom: `${OBJETIVO}%` }}>
                <span>{OBJETIVO}%</span>
              </div>
              {avs.map((a, i) => (
                <div key={i} className="barra-col" title={`Aula ${a.aula}: ${a.nota}%`}>
                  <div
                    className={a.nota >= OBJETIVO ? 'barra-val ok' : 'barra-val baixo'}
                    style={{ height: `${a.nota}%` }}
                  />
                  <span>{a.aula}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      <section className="cartao">
        <h2>Mapa do curso</h2>
        <div className="legenda">
          <span><i className="ponto concluida" /> concluída</span>
          <span><i className="ponto em_curso" /> em curso</span>
          <span><i className="ponto por_iniciar" /> por iniciar</span>
        </div>
        <ol className="mapa">
          {modulos.map((m) => {
            const f = m.aulas.filter((a) => a.estado === 'concluida').length
            return (
              <li key={m.id}>
                <div className="mapa-topo">
                  <span>
                    {m.icone} <strong>M{m.id}</strong> {m.titulo}
                  </span>
                  <span className="suave">
                    {f}/{m.aulas.length}
                  </span>
                </div>
                <div className="pontos">
                  {m.aulas.map((a) => {
                    const ult = a.avaliacoes?.at(-1)?.nota
                    return (
                      <span
                        key={a.id}
                        className={`ponto ${a.estado}`}
                        title={`${a.id} ${a.titulo}${ult != null ? ` · ${ult}%` : ''}`}
                      >
                        {a.id.split('.')[1]}
                      </span>
                    )
                  })}
                </div>
              </li>
            )
          })}
        </ol>
      </section>

      <Sincronizar />
    </div>
  )
}
