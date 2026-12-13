import { modulos } from '../data'

interface Props {
  valor: number | 'todos'
  onChange: (v: number | 'todos') => void
  permitirTodos?: boolean
}

/** Lista horizontal de "chips" para escolher um módulo. */
export default function FiltroModulo({ valor, onChange, permitirTodos = false }: Props) {
  return (
    <div className="chips" role="tablist" aria-label="Filtrar por módulo">
      {permitirTodos && (
        <button className={valor === 'todos' ? 'chip ativo' : 'chip'} onClick={() => onChange('todos')}>
          Todos
        </button>
      )}
      {modulos.map((m) => (
        <button
          key={m.id}
          className={valor === m.id ? 'chip ativo' : 'chip'}
          onClick={() => onChange(m.id)}
          title={m.titulo}
        >
          {m.icone} M{m.id}
        </button>
      ))}
    </div>
  )
}
