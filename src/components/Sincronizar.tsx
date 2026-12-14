import { useState } from 'react'
import { codigoValido, criarCodigo, desligar, ligar, normalizarCodigo, sincronizar, syncDisponivel, useSync } from '../lib/sync'

const quando = (t: number | null) =>
  t ? new Date(t).toLocaleString('pt-PT', { dateStyle: 'short', timeStyle: 'short' }) : 'ainda não'

/** Painel "Sincronização entre dispositivos" (no separador Progresso). */
export default function Sincronizar() {
  const { estado, codigo } = useSync()
  const [entrada, setEntrada] = useState('')
  const [copiado, setCopiado] = useState(false)
  const [mostrar, setMostrar] = useState(false)

  if (!syncDisponivel) {
    return (
      <section className="cartao">
        <h2>🔄 Sincronização entre dispositivos</h2>
        <p className="suave">
          Ainda não está ativa neste site. O progresso dos cartões, exercícios e avaliações de treino fica guardado só
          neste dispositivo.
        </p>
      </section>
    )
  }

  if (!codigo) {
    const valido = codigoValido(normalizarCodigo(entrada))
    return (
      <section className="cartao sync">
        <h2>🔄 Sincronização entre dispositivos</h2>
        <p className="suave">
          Liga os teus dispositivos com um código secreto para teres o mesmo progresso (cartões, exercícios, revisões e
          avaliações de treino) no telemóvel e no computador.
        </p>
        <div className="controlos">
          <button className="primario" onClick={criarCodigo}>
            Criar código (primeiro dispositivo)
          </button>
        </div>
        <form
          className="sync-form"
          onSubmit={(e) => {
            e.preventDefault()
            if (valido) ligar(normalizarCodigo(entrada))
          }}
        >
          <label htmlFor="sync-codigo" className="suave">
            Já tens um código noutro dispositivo? Escreve-o aqui:
          </label>
          <div className="sync-linha">
            <input
              id="sync-codigo"
              value={entrada}
              onChange={(e) => setEntrada(normalizarCodigo(e.target.value))}
              placeholder="XXXXX-XXXXX-XXXXX-XXXXX"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={23}
            />
            <button type="submit" disabled={!valido}>
              Ligar
            </button>
          </div>
        </form>
      </section>
    )
  }

  const ligacao = `${window.location.origin}${window.location.pathname}#sync=${codigo}`
  async function copiar() {
    try {
      await navigator.clipboard.writeText(ligacao)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {
      setMostrar(true)
    }
  }

  const ultima = 'ultima' in estado ? estado.ultima : null

  return (
    <section className="cartao sync">
      <h2>🔄 Sincronização entre dispositivos</h2>
      <p className={`sync-estado ${estado.fase}`}>
        {estado.fase === 'a-sincronizar' && '⏳ A sincronizar…'}
        {estado.fase === 'parado' && `✅ Sincronizado · última vez: ${quando(ultima)}`}
        {estado.fase === 'erro' && `⚠️ ${estado.mensagem}`}
      </p>
      <p className="suave">
        Para ligar outro dispositivo, abre lá a ligação abaixo ou escreve o código no separador Progresso. Guarda-o
        como uma palavra-passe: quem o tiver vê e altera o teu progresso.
      </p>
      <p className="sync-codigo">
        {mostrar ? codigo : '•••••-•••••-•••••-•••••'}{' '}
        <button className="ligacao" onClick={() => setMostrar((m) => !m)}>
          {mostrar ? 'esconder' : 'mostrar'}
        </button>
      </p>
      <div className="controlos">
        <button onClick={copiar}>{copiado ? '✅ Copiada' : '🔗 Copiar ligação'}</button>
        <button className="primario" disabled={estado.fase === 'a-sincronizar'} onClick={() => void sincronizar()}>
          Sincronizar agora
        </button>
      </div>
      <button
        className="ligacao"
        onClick={() => {
          if (window.confirm('Deixar de sincronizar este dispositivo? O progresso fica guardado aqui.')) desligar()
        }}
      >
        Desligar este dispositivo
      </button>
    </section>
  )
}
