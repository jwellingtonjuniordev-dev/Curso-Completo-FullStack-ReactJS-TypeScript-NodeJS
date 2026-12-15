import { useState } from 'react'
import { OBJETIVO, provas, todasAsAulas, type Prova } from '../data'
import { correcaoDisponivel, entregar, textoParaProfessor } from '../lib/avaliacoes'
import { guardarRespostaProva, useProgresso, type EstadoProva } from '../lib/progresso'

const LETRAS = ['A', 'B', 'C', 'D']

const tituloAula = (id: string) => todasAsAulas().find((a) => a.id === id)?.titulo ?? ''

function situacao(p: EstadoProva | undefined, total: number) {
  if (p?.correcao) return { rotulo: `Corrigida · ${p.correcao.certas}/${p.correcao.total} (${p.correcao.nota}%)`, cls: p.correcao.nota >= OBJETIVO ? 'ok' : 'baixo' }
  if (p?.entregue) return { rotulo: 'Entregue · à espera de correção', cls: 'espera' }
  const feitas = p?.respostas.filter((r) => r !== null).length ?? 0
  if (feitas > 0) return { rotulo: `Em curso · ${feitas}/${total} respondidas`, cls: 'espera' }
  return { rotulo: 'Por responder', cls: 'nova' }
}

/** Separador "Avaliações": as avaliações oficiais das aulas, respondidas e corrigidas no site. */
export default function Avaliacoes() {
  const progresso = useProgresso()
  const [aberta, setAberta] = useState<string | null>(null)
  const ordenadas = [...provas].reverse() // mais recente primeiro

  const prova = provas.find((p) => p.id === aberta)
  if (prova) return <ProvaAberta prova={prova} estado={progresso.provas[prova.id]} onVoltar={() => setAberta(null)} />

  return (
    <div className="pilha">
      <section className="cartao">
        <h2>📝 Avaliações oficiais</h2>
        <p className="suave">
          5 perguntas por aula, sem dicas. Só a primeira entrega conta; depois disso vês a correção completa. Objetivo
          mínimo: {OBJETIVO}%.
        </p>
      </section>
      {ordenadas.length === 0 && (
        <section className="cartao centro">
          <p>Ainda não há avaliações publicadas.</p>
        </section>
      )}
      {ordenadas.map((p) => {
        const s = situacao(progresso.provas[p.id], p.perguntas.length)
        return (
          <button key={p.id} className="cartao prova-item" onClick={() => setAberta(p.id)}>
            <span className="etiqueta">
              Aula {p.aula} · Tentativa {p.tentativa}
            </span>
            <strong>{tituloAula(p.aula)}</strong>
            <span className={`estado-prova ${s.cls}`}>{s.rotulo}</span>
          </button>
        )
      })}
    </div>
  )
}

function ProvaAberta({ prova, estado, onVoltar }: { prova: Prova; estado?: EstadoProva; onVoltar: () => void }) {
  const total = prova.perguntas.length
  const respostas = estado?.respostas.length === total ? estado.respostas : Array<number | null>(total).fill(null)
  const respondidas = respostas.filter((r) => r !== null).length
  const [confirmar, setConfirmar] = useState(false)
  const [aEnviar, setAEnviar] = useState(false)
  const [aviso, setAviso] = useState<string | null>(null)
  const [copiado, setCopiado] = useState(false)

  async function enviar() {
    setAEnviar(true)
    setAviso(null)
    const r = await entregar(prova.id)
    setAEnviar(false)
    setConfirmar(false)
    if (!r.ok) setAviso(r.motivo)
    window.scrollTo({ top: 0 })
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(textoParaProfessor(prova.aula, prova.tentativa, respostas, estado?.correcao))
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {
      /* sem permissão para copiar */
    }
  }

  const cabecalho = (
    <section className="cartao">
      <button className="ligacao voltar" onClick={onVoltar}>
        ◀ Todas as avaliações
      </button>
      <p className="etiqueta">
        Aula {prova.aula} · Tentativa {prova.tentativa} · apresentada em {prova.apresentada}
      </p>
      <h2>{tituloAula(prova.aula)}</h2>
    </section>
  )

  // -------------------------------------------------- Corrigida
  const c = estado?.correcao
  if (c) {
    const passou = c.nota >= OBJETIVO
    return (
      <div className="pilha">
        {cabecalho}
        <section className="cartao centro">
          <p className="etiqueta">Classificação</p>
          <p className="grande">
            {c.certas}/{c.total} — {c.nota}%
          </p>
          <p className={passou ? 'feedback ok' : 'feedback mau'}>
            {passou
              ? `✅ Atingiste o objetivo de ${OBJETIVO}%.${c.certas < c.total ? ' Revê na mesma os erros abaixo.' : ''}`
              : `Abaixo do objetivo de ${OBJETIVO}%. Antes de avançar há reforço e uma nova avaliação.`}
          </p>
          <p className="suave">
            Envia ao professor na conversa do curso, para ele registar a aula como concluída e preparar a seguinte.
          </p>
          <div className="controlos">
            <button className="primario" onClick={copiar}>
              {copiado ? '✅ Copiado' : '📋 Copiar resultado para o professor'}
            </button>
          </div>
        </section>
        {prova.perguntas.map((q, i) => {
          const r = c.respostas[i]
          const certa = c.corretas[i]
          const ex = c.explicacoes[i]
          return (
            <section key={i} className="cartao">
              <p className="etiqueta">
                {r === certa ? '✅' : '❌'} Pergunta {i + 1}
              </p>
              <h2 className="pergunta">{q.pergunta}</h2>
              <div className="opcoes">
                {q.opcoes.map((o, k) => {
                  let cls = 'opcao'
                  if (k === certa) cls += ' certa'
                  else if (k === r) cls += ' errada'
                  return (
                    <div key={k} className={cls}>
                      <span className="letra">{LETRAS[k]}</span> {o}
                      {k === r && <span className="tua">a tua</span>}
                    </div>
                  )
                })}
              </div>
              {ex && (
                <div className="explicacao">
                  <p>
                    <strong>Porquê:</strong> {ex.porque}
                  </p>
                  {ex.outras && (
                    <p>
                      <strong>As outras:</strong> {ex.outras}
                    </p>
                  )}
                  {r !== certa && ex.rever && (
                    <p>
                      <strong>A rever:</strong> {ex.rever}
                    </p>
                  )}
                </div>
              )}
            </section>
          )
        })}
        <section className="cartao centro">
          <button className="ligacao" onClick={onVoltar}>
            ◀ Todas as avaliações
          </button>
        </section>
      </div>
    )
  }

  // -------------------------------------------------- Entregue, sem correção
  if (estado?.entregue) {
    return (
      <div className="pilha">
        {cabecalho}
        <section className="cartao centro">
          <p className="grande">📨 Entregue</p>
          {aviso && <p className="feedback mau">{aviso}</p>}
          <p>
            As tuas respostas: <strong>{respostas.map((r, i) => `${i + 1}-${r === null ? '?' : LETRAS[r]}`).join(', ')}</strong>
          </p>
          <p className="suave">
            {correcaoDisponivel
              ? 'Assim que a correção estiver disponível, carrega em "Ver correção". Também podes enviar as respostas ao professor.'
              : 'Envia as respostas ao professor na conversa do curso para receberes a correção.'}
          </p>
          <div className="controlos">
            {correcaoDisponivel && (
              <button className="primario" disabled={aEnviar} onClick={enviar}>
                {aEnviar ? 'A pedir…' : '🔄 Ver correção'}
              </button>
            )}
            <button onClick={copiar}>{copiado ? '✅ Copiado' : '📋 Copiar respostas'}</button>
          </div>
        </section>
      </div>
    )
  }

  // -------------------------------------------------- Por responder / em curso
  return (
    <div className="pilha">
      {cabecalho}
      {prova.perguntas.map((q, i) => (
        <section key={i} className="cartao">
          <p className="etiqueta">
            Pergunta {i + 1} de {total}
          </p>
          <h2 className="pergunta">{q.pergunta}</h2>
          <div className="opcoes" role="radiogroup" aria-label={`Pergunta ${i + 1}`}>
            {q.opcoes.map((o, k) => (
              <button
                key={k}
                role="radio"
                aria-checked={respostas[i] === k}
                className={respostas[i] === k ? 'opcao escolhida' : 'opcao'}
                onClick={() => guardarRespostaProva(prova.id, total, i, k)}
              >
                <span className="letra">{LETRAS[k]}</span> {o}
              </button>
            ))}
          </div>
        </section>
      ))}

      <section className="cartao centro entregar">
        <p>
          Respondidas: <strong>{respondidas}/{total}</strong>
        </p>
        <p className="suave">As respostas ficam guardadas enquanto respondes. Podes mudar de ideias até entregar.</p>
        {!confirmar ? (
          <div className="controlos">
            <button className="primario" disabled={respondidas < total} onClick={() => setConfirmar(true)}>
              Entregar avaliação
            </button>
          </div>
        ) : (
          <>
            <p className="feedback mau">Depois de entregar já não podes mudar as respostas. Entregar agora?</p>
            <div className="controlos">
              <button onClick={() => setConfirmar(false)} disabled={aEnviar}>
                Rever respostas
              </button>
              <button className="primario" onClick={enviar} disabled={aEnviar}>
                {aEnviar ? 'A entregar…' : 'Sim, entregar'}
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  )
}
