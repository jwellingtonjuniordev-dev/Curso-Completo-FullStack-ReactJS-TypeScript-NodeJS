// =====================================================================
// FONTE ÚNICA DE DADOS DO SITE
// Alimentada pelos documentos de acompanhamento em /docs (01 a 08).
// Regras: nunca publicar soluções de avaliações pendentes nem dados
// sensíveis (IPs reais, credenciais, chaves). O repositório é público.
// =====================================================================

export const OBJETIVO = 80 // nota mínima (%) para avançar

export type EstadoAula = 'concluida' | 'em_curso' | 'por_iniciar'

export interface Avaliacao {
  /** Classificação em %, ou null enquanto não estiver corrigida. */
  nota: number | null
  certas?: number
  total?: number
  data?: string
  tentativa?: number
}

export interface Aula {
  id: string
  titulo: string
  duracao: number // minutos
  estado: EstadoAula
  avaliacoes?: Avaliacao[]
}

export interface Conceito {
  termo: string
  definicao: string
}

export interface PassoFluxo {
  rotulo: string
  detalhe: string
}

export interface Exercicio {
  pergunta: string
  opcoes: [string, string, string, string]
  correta: 0 | 1 | 2 | 3
  dicas: string[] // dicas progressivas, da mais vaga à mais concreta
  explicacao: string
}

export interface Cartao {
  frente: string
  verso: string
}

export interface Modulo {
  id: number
  titulo: string
  icone: string
  resumo: string
  importancia: string
  analogia: string
  conceitos: Conceito[]
  aulas: Aula[]
  fluxo: { titulo: string; passos: PassoFluxo[] }
  exercicios: Exercicio[]
  cartoes: Cartao[]
}

/** Pergunta de uma avaliação oficial. A opção correta NÃO fica aqui (repositório público). */
export interface PerguntaProva {
  pergunta: string
  opcoes: [string, string, string, string]
}

/**
 * Avaliação oficial de uma aula: exatamente 5 perguntas A–D.
 * As soluções e explicações ficam só no Supabase (tabela fullstack_avaliacoes_chave)
 * e só são devolvidas ao site depois de a avaliação ser entregue.
 */
export interface Prova {
  /** Ex.: '1.1-T1' (aula 1.1, tentativa 1). Nunca reutilizar um id. */
  id: string
  aula: string
  tentativa: number
  apresentada: string
  perguntas: PerguntaProva[]
}

export const estado = {
  aluno: 'José Wellington Júnior',
  aulaAtual: '1.1',
  ultimaAtualizacao: '2026-12-13',
  nota: 'Aula 1.1 apresentada. Avaliação por responder no separador Avaliações.',
}

export const provas: Prova[] = [
  {
    id: '1.1-T1',
    aula: '1.1',
    tentativa: 1,
    apresentada: '2026-12-13',
    perguntas: [
      {
        pergunta: 'Quando escreves https://example.com no navegador e carregas Enter, quem inicia a comunicação?',
        opcoes: ['O navegador (cliente)', 'O servidor', 'O router da tua operadora', 'A base de dados do site'],
      },
      {
        pergunta: 'Que método HTTP é usado para pedir (ler) uma página?',
        opcoes: ['POST', 'DELETE', 'GET', 'PUT'],
      },
      {
        pergunta: 'Um site responde com o código 500. Isto indica que:',
        opcoes: [
          'a página não existe',
          'precisas de iniciar sessão',
          'o pedido foi bem-sucedido',
          'ocorreu um erro no servidor',
        ],
      },
      {
        pergunta: 'Qual é a principal vantagem do HTTPS em relação ao HTTP?',
        opcoes: [
          'As páginas ficam mais bonitas',
          'Os dados viajam cifrados entre o navegador e o servidor',
          'Deixa de ser preciso um servidor',
          'Deixa de ser preciso o DNS',
        ],
      },
      {
        pergunta: 'O cabeçalho de resposta Content-Type: application/json indica que:',
        opcoes: [
          'a página tem um erro',
          'o endereço do servidor é JSON',
          'o corpo da resposta está no formato JSON',
          'o pedido usou o método POST',
        ],
      },
    ],
  },
]

const a = (id: string, titulo: string, duracao = 45, estado: EstadoAula = 'por_iniciar'): Aula => ({
  id,
  titulo,
  duracao,
  estado,
})

export const modulos: Modulo[] = [
  // ------------------------------------------------------------------ 1
  {
    id: 1,
    titulo: 'Fundamentos e ambiente',
    icone: '🌐',
    resumo:
      'Como funciona a web (cliente, servidor, HTTP, DNS) e a preparação do ambiente de trabalho: VS Code, Node.js, npm, terminal e DevTools.',
    importancia:
      'Tudo o que vais construir assenta neste modelo. Saber o que acontece entre o clique e a página carregada é o que te permite depurar problemas reais.',
    analogia:
      'A web é um restaurante: o navegador é o cliente que faz o pedido, o servidor é a cozinha, o HTTP é a linguagem do empregado de mesa e o DNS é a lista que diz em que morada fica o restaurante.',
    conceitos: [
      { termo: 'Cliente', definicao: 'Programa que faz pedidos (ex.: o navegador).' },
      { termo: 'Servidor', definicao: 'Computador/programa que recebe pedidos e devolve respostas.' },
      { termo: 'HTTP', definicao: 'Protocolo de pedido/resposta usado na web (métodos, códigos de estado, cabeçalhos).' },
      { termo: 'DNS', definicao: 'Sistema que traduz nomes (exemplo.pt) em endereços IP.' },
      { termo: 'Node.js', definicao: 'Ambiente que executa JavaScript fora do navegador.' },
      { termo: 'Terminal', definicao: 'Interface de texto para dar comandos ao sistema (PowerShell, Git Bash).' },
    ],
    aulas: [
      a('1.1', 'Como funciona a web: cliente, servidor e HTTP', 50, 'em_curso'),
      a('1.2', 'URLs, DNS e o ciclo completo de um pedido'),
      a('1.3', 'Instalar e configurar o VS Code'),
      a('1.4', 'Node.js, npm e o terminal (PowerShell e Git Bash)'),
      a('1.5', 'DevTools do navegador: Elements, Console e Network'),
    ],
    fluxo: {
      titulo: 'O ciclo de um pedido HTTP',
      passos: [
        { rotulo: 'Escreves o URL', detalhe: 'https://exemplo.pt/produtos no navegador (cliente).' },
        { rotulo: 'DNS', detalhe: 'O nome exemplo.pt é traduzido num endereço IP.' },
        { rotulo: 'Ligação', detalhe: 'O navegador liga-se ao servidor (TCP + TLS para HTTPS).' },
        { rotulo: 'Pedido HTTP', detalhe: 'GET /produtos com cabeçalhos (Accept, User-Agent…).' },
        { rotulo: 'Servidor processa', detalhe: 'Lê ficheiros ou consulta a base de dados.' },
        { rotulo: 'Resposta', detalhe: 'Código 200 OK + HTML/JSON. O navegador desenha a página.' },
      ],
    },
    exercicios: [
      {
        pergunta: 'Numa aplicação web, qual é normalmente o papel do navegador?',
        opcoes: ['Servidor', 'Cliente', 'Base de dados', 'Router'],
        correta: 1,
        dicas: ['Pensa em quem inicia a conversa.', 'Quem faz pedidos é o cliente; quem responde é o servidor.'],
        explicacao: 'O navegador é o cliente: envia pedidos HTTP e mostra as respostas.',
      },
      {
        pergunta: 'Que código de estado HTTP significa "recurso não encontrado"?',
        opcoes: ['200', '301', '404', '500'],
        correta: 2,
        dicas: ['Os códigos 4xx são erros do lado do cliente.', 'É o erro mais famoso da web.'],
        explicacao: '404 Not Found. 200 é sucesso, 301 redirecionamento, 500 erro do servidor.',
      },
      {
        pergunta: 'Para que serve o Node.js?',
        opcoes: [
          'Desenhar interfaces gráficas',
          'Executar JavaScript fora do navegador',
          'Guardar dados em tabelas',
          'Substituir o HTML',
        ],
        correta: 1,
        dicas: ['O JavaScript nasceu dentro do navegador.', 'O Node.js leva o JavaScript para o servidor e para o terminal.'],
        explicacao: 'O Node.js é um ambiente de execução de JavaScript fora do navegador (servidores, ferramentas, scripts).',
      },
    ],
    cartoes: [
      { frente: 'O que é HTTP?', verso: 'Protocolo de pedido/resposta entre cliente e servidor na web.' },
      { frente: 'O que faz o DNS?', verso: 'Traduz nomes de domínio em endereços IP.' },
      { frente: 'Código 500?', verso: 'Erro interno do servidor.' },
      { frente: 'Diferença entre HTTP e HTTPS?', verso: 'HTTPS é HTTP cifrado com TLS: ninguém no caminho lê ou altera os dados.' },
      { frente: 'O que é o npm?', verso: 'Gestor de pacotes do Node.js: instala e gere bibliotecas.' },
    ],
  },
  // ------------------------------------------------------------------ 2
  {
    id: 2,
    titulo: 'Git e GitHub',
    icone: '🌿',
    resumo: 'Controlo de versões com Git (commits, branches, merge, rebase) e colaboração no GitHub (remotos, pull requests, revisão de código).',
    importancia: 'Nenhuma equipa profissional trabalha sem Git. É também a base do deploy automático que vais usar na Vercel.',
    analogia: 'O Git é uma máquina fotográfica do teu projeto: cada commit é uma fotografia com legenda, e cada branch é um universo paralelo onde experimentas sem estragar o original.',
    conceitos: [
      { termo: 'Repositório', definicao: 'Pasta do projeto com todo o histórico de versões.' },
      { termo: 'Commit', definicao: 'Fotografia do estado dos ficheiros, com mensagem e autor.' },
      { termo: 'Branch', definicao: 'Linha de desenvolvimento independente.' },
      { termo: 'Merge', definicao: 'Junta o trabalho de duas branches.' },
      { termo: 'Remoto', definicao: 'Cópia do repositório noutro servidor (ex.: GitHub).' },
      { termo: 'Pull request', definicao: 'Pedido para juntar uma branch, com revisão e discussão.' },
    ],
    aulas: [
      a('2.1', 'Porquê controlo de versões e instalação do Git'),
      a('2.2', 'Staging, commits e histórico'),
      a('2.3', 'Branches e merge'),
      a('2.4', 'GitHub: remotos, push, pull e clone'),
      a('2.5', 'Pull requests e fluxo de equipa'),
      a('2.6', 'Rebase e resolução de conflitos'),
    ],
    fluxo: {
      titulo: 'Do ficheiro alterado ao GitHub',
      passos: [
        { rotulo: 'Editar', detalhe: 'Alteras ficheiros na pasta de trabalho.' },
        { rotulo: 'git add', detalhe: 'Escolhes as alterações para a área de staging.' },
        { rotulo: 'git commit', detalhe: 'Guardas uma fotografia com mensagem no histórico local.' },
        { rotulo: 'git push', detalhe: 'Envias os commits para o remoto (GitHub).' },
        { rotulo: 'Pull request', detalhe: 'Pedes revisão para juntar a tua branch à main.' },
        { rotulo: 'Merge', detalhe: 'A main recebe o trabalho e o deploy automático arranca.' },
      ],
    },
    exercicios: [
      {
        pergunta: 'Que comando coloca alterações na área de staging?',
        opcoes: ['git commit', 'git push', 'git add', 'git init'],
        correta: 2,
        dicas: ['É o passo antes do commit.', 'Em inglês, "adicionar".'],
        explicacao: 'git add prepara as alterações; git commit grava-as; git push envia-as.',
      },
      {
        pergunta: 'Para que serve uma branch?',
        opcoes: [
          'Apagar histórico',
          'Desenvolver em paralelo sem afetar a linha principal',
          'Ligar à base de dados',
          'Comprimir ficheiros',
        ],
        correta: 1,
        dicas: ['Pensa em "ramo" de uma árvore.', 'Permite experimentar com segurança.'],
        explicacao: 'Uma branch isola trabalho; depois junta-se com merge ou rebase.',
      },
      {
        pergunta: 'O que faz git pull?',
        opcoes: [
          'Envia commits para o remoto',
          'Traz e junta alterações do remoto',
          'Cria um repositório',
          'Desfaz o último commit',
        ],
        correta: 1,
        dicas: ['"Pull" = puxar.', 'É o oposto do push.'],
        explicacao: 'git pull = git fetch (trazer) + git merge (juntar).',
      },
    ],
    cartoes: [
      { frente: 'git status', verso: 'Mostra o estado dos ficheiros (alterados, em staging, por seguir).' },
      { frente: 'git log --oneline', verso: 'Histórico de commits, um por linha.' },
      { frente: 'git switch -c nome', verso: 'Cria uma branch nova e muda para ela.' },
      { frente: 'Conflito de merge', verso: 'Duas branches alteraram as mesmas linhas; tens de escolher manualmente.' },
      { frente: 'Merge vs rebase', verso: 'Merge cria um commit de junção; rebase reescreve os commits por cima da outra branch (histórico linear).' },
    ],
  },
  // ------------------------------------------------------------------ 3
  {
    id: 3,
    titulo: 'HTML e CSS modernos',
    icone: '🎨',
    resumo: 'Estrutura semântica com HTML, estilo com CSS (cascata, box model), layouts com Flexbox e Grid, abordagem mobile first e acessibilidade.',
    importancia: 'Mesmo em React, o resultado final é HTML e CSS. Uma boa base evita layouts partidos e sites inacessíveis.',
    analogia: 'O HTML é o esqueleto da casa, o CSS é a decoração e a disposição dos móveis. Flexbox arruma numa fila; Grid arruma numa planta com linhas e colunas.',
    conceitos: [
      { termo: 'Semântica', definicao: 'Usar a etiqueta certa para o significado (header, nav, main, button…).' },
      { termo: 'Box model', definicao: 'Conteúdo + padding + border + margin.' },
      { termo: 'Flexbox', definicao: 'Layout numa dimensão (linha ou coluna).' },
      { termo: 'Grid', definicao: 'Layout em duas dimensões (linhas e colunas).' },
      { termo: 'Media query', definicao: 'Regra CSS aplicada só a certos tamanhos de ecrã.' },
      { termo: 'Acessibilidade', definicao: 'Garantir que todas as pessoas, incluindo com deficiência, usam o site.' },
    ],
    aulas: [
      a('3.1', 'HTML semântico'),
      a('3.2', 'CSS: seletores, cascata e box model'),
      a('3.3', 'Flexbox'),
      a('3.4', 'CSS Grid'),
      a('3.5', 'Mobile first e design responsivo'),
      a('3.6', 'Acessibilidade na prática'),
    ],
    fluxo: {
      titulo: 'Como o navegador desenha a página',
      passos: [
        { rotulo: 'HTML', detalhe: 'O navegador lê o HTML e constrói o DOM (árvore de elementos).' },
        { rotulo: 'CSS', detalhe: 'Lê o CSS e constrói o CSSOM (regras de estilo).' },
        { rotulo: 'Render tree', detalhe: 'Junta DOM + CSSOM: só o que é visível.' },
        { rotulo: 'Layout', detalhe: 'Calcula posição e tamanho de cada caixa.' },
        { rotulo: 'Paint', detalhe: 'Pinta píxeis no ecrã.' },
      ],
    },
    exercicios: [
      {
        pergunta: 'Qual é a etiqueta mais adequada para o conteúdo principal de uma página?',
        opcoes: ['<div>', '<main>', '<span>', '<section id="main">'],
        correta: 1,
        dicas: ['Existe uma etiqueta semântica com esse nome.', 'Em inglês, "principal".'],
        explicacao: '<main> indica o conteúdo principal e ajuda leitores de ecrã.',
      },
      {
        pergunta: 'Para alinhar itens numa única linha horizontal, o mais simples é:',
        opcoes: ['display: grid com 12 colunas', 'display: flex', 'position: absolute', 'float: left'],
        correta: 1,
        dicas: ['Uma dimensão apenas.', 'É o layout "flexível".'],
        explicacao: 'Flexbox é ideal para uma dimensão; Grid para duas.',
      },
      {
        pergunta: 'O que significa "mobile first"?',
        opcoes: [
          'Fazer só a versão móvel',
          'Escrever primeiro o CSS para ecrãs pequenos e alargar com media queries',
          'Usar apenas apps nativas',
          'Esconder conteúdo no telemóvel',
        ],
        correta: 1,
        dicas: ['O estilo base serve o ecrã mais pequeno.', 'Usa min-width nas media queries.'],
        explicacao: 'Começa-se pelo ecrã pequeno e acrescentam-se regras para ecrãs maiores.',
      },
    ],
    cartoes: [
      { frente: 'padding vs margin', verso: 'Padding é espaço dentro da borda; margin é espaço fora.' },
      { frente: 'justify-content (flex)', verso: 'Alinha no eixo principal.' },
      { frente: 'align-items (flex)', verso: 'Alinha no eixo cruzado.' },
      { frente: 'grid-template-columns: repeat(3, 1fr)', verso: 'Três colunas com a mesma largura.' },
      { frente: 'Atributo alt', verso: 'Texto alternativo de uma imagem, lido por leitores de ecrã.' },
    ],
  },
  // ------------------------------------------------------------------ 4
  {
    id: 4,
    titulo: 'JavaScript essencial',
    icone: '⚡',
    resumo: 'Tipos, variáveis, funções, arrays e objetos, manipulação do DOM, eventos, assincronia (Promises, async/await) e pedidos com fetch.',
    importancia: 'React, Node e TypeScript são todos JavaScript. Dominar a linguagem é o que separa quem copia código de quem o percebe.',
    analogia: 'Uma Promise é a senha de uma pastelaria: não tens o bolo já, mas tens a garantia de que vais ser chamado quando estiver pronto (ou avisado se acabou).',
    conceitos: [
      { termo: 'let / const', definicao: 'Declaração de variáveis; const não pode ser reatribuída.' },
      { termo: 'Função', definicao: 'Bloco de código reutilizável que recebe parâmetros e devolve um valor.' },
      { termo: 'Array', definicao: 'Lista ordenada de valores (map, filter, reduce).' },
      { termo: 'Objeto', definicao: 'Conjunto de pares chave: valor.' },
      { termo: 'DOM', definicao: 'Representação da página em objetos que o JS pode alterar.' },
      { termo: 'Promise', definicao: 'Valor que chega no futuro; usa-se com then ou await.' },
    ],
    aulas: [
      a('4.1', 'Variáveis, tipos e operadores'),
      a('4.2', 'Condições e ciclos'),
      a('4.3', 'Funções, âmbito e arrow functions'),
      a('4.4', 'Arrays e objetos (map, filter, reduce, desestruturação)'),
      a('4.5', 'DOM e eventos'),
      a('4.6', 'Assincronia: Promises e async/await'),
      a('4.7', 'fetch e JSON'),
    ],
    fluxo: {
      titulo: 'O event loop do JavaScript',
      passos: [
        { rotulo: 'Call stack', detalhe: 'O código síncrono corre linha a linha.' },
        { rotulo: 'Tarefa assíncrona', detalhe: 'fetch/setTimeout são entregues ao navegador.' },
        { rotulo: 'Espera', detalhe: 'O programa continua; não bloqueia.' },
        { rotulo: 'Fila', detalhe: 'Quando termina, o callback entra na fila (micro ou macrotarefas).' },
        { rotulo: 'Event loop', detalhe: 'Com a stack vazia, tira o próximo da fila e executa-o.' },
      ],
    },
    exercicios: [
      {
        pergunta: 'Qual o resultado de [1, 2, 3].map(n => n * 2)?',
        opcoes: ['[1, 2, 3]', '[2, 4, 6]', '6', '12'],
        correta: 1,
        dicas: ['map devolve um array novo do mesmo tamanho.', 'Cada elemento é multiplicado por 2.'],
        explicacao: 'map transforma cada elemento: [2, 4, 6].',
      },
      {
        pergunta: 'Qual a diferença entre const e let?',
        opcoes: [
          'const não pode ser reatribuída',
          'let é mais rápido',
          'const só aceita números',
          'Não há diferença',
        ],
        correta: 0,
        dicas: ['"const" vem de constante.', 'Tem a ver com voltar a atribuir com =.'],
        explicacao: 'const impede reatribuição (mas um objeto const pode ter propriedades alteradas).',
      },
      {
        pergunta: 'O que faz await dentro de uma função async?',
        opcoes: [
          'Bloqueia o navegador inteiro',
          'Espera pelo resultado de uma Promise sem bloquear o resto do programa',
          'Converte texto em número',
          'Repete a função',
        ],
        correta: 1,
        dicas: ['Só funciona com Promises.', 'Pausa só aquela função.'],
        explicacao: 'await suspende a função até a Promise resolver; o event loop continua livre.',
      },
    ],
    cartoes: [
      { frente: '=== vs ==', verso: '=== compara valor e tipo; == converte tipos antes (evitar).' },
      { frente: 'filter', verso: 'Devolve um array só com os elementos que passam no teste.' },
      { frente: 'Desestruturação', verso: 'const { nome } = pessoa extrai propriedades para variáveis.' },
      { frente: 'JSON', verso: 'Formato de texto para trocar dados: JSON.parse / JSON.stringify.' },
      { frente: 'addEventListener', verso: 'Regista uma função para correr quando um evento acontece (ex.: click).' },
    ],
  },
  // ------------------------------------------------------------------ 5
  {
    id: 5,
    titulo: 'TypeScript',
    icone: '🔷',
    resumo: 'JavaScript com tipos: tipos básicos, uniões, interfaces, genéricos, narrowing e configuração do tsconfig.',
    importancia: 'Apanha erros antes de correres o código, melhora o autocompletar e é o padrão na maioria das empresas que usam React e Node.',
    analogia: 'O TypeScript é o corretor ortográfico do teu código: não muda o que escreves, mas sublinha a vermelho o que não faz sentido antes de enviares.',
    conceitos: [
      { termo: 'Tipo', definicao: 'Descrição da forma de um valor (string, number, boolean…).' },
      { termo: 'Interface', definicao: 'Contrato que descreve a forma de um objeto.' },
      { termo: 'União', definicao: 'Valor que pode ser de um tipo ou outro: string | number.' },
      { termo: 'Genérico', definicao: 'Tipo parametrizado: Array<T>, Promise<T>.' },
      { termo: 'Narrowing', definicao: 'Estreitar um tipo com verificações (typeof, in…).' },
      { termo: 'tsconfig.json', definicao: 'Ficheiro de configuração do compilador.' },
    ],
    aulas: [
      a('5.1', 'Porquê TypeScript e o compilador tsc'),
      a('5.2', 'Tipos básicos, uniões e literais'),
      a('5.3', 'Interfaces e type aliases'),
      a('5.4', 'Genéricos'),
      a('5.5', 'Narrowing e type guards'),
      a('5.6', 'tsconfig e TS num projeto real'),
    ],
    fluxo: {
      titulo: 'Do .ts ao navegador',
      passos: [
        { rotulo: 'Escreves .ts', detalhe: 'Código com anotações de tipos.' },
        { rotulo: 'Verificação', detalhe: 'O tsc analisa e aponta erros de tipos.' },
        { rotulo: 'Remoção dos tipos', detalhe: 'Os tipos desaparecem; fica JavaScript.' },
        { rotulo: 'Bundler', detalhe: 'O Vite junta e otimiza os ficheiros.' },
        { rotulo: 'Navegador', detalhe: 'Executa JavaScript normal.' },
      ],
    },
    exercicios: [
      {
        pergunta: 'Os tipos do TypeScript existem quando o código corre no navegador?',
        opcoes: ['Sim, sempre', 'Não, são removidos na compilação', 'Só em modo estrito', 'Só no Chrome'],
        correta: 1,
        dicas: ['O navegador só percebe JavaScript.', 'Pensa no passo de compilação.'],
        explicacao: 'Os tipos servem apenas em tempo de desenvolvimento e compilação.',
      },
      {
        pergunta: 'Como se escreve um tipo que aceita "pendente" ou "pago"?',
        opcoes: ['string[]', '"pendente" | "pago"', 'enum string', 'any'],
        correta: 1,
        dicas: ['É uma união de literais.', 'Usa a barra vertical.'],
        explicacao: "type Estado = 'pendente' | 'pago' restringe os valores possíveis.",
      },
      {
        pergunta: 'Para que serve um genérico como function primeiro<T>(lista: T[]): T?',
        opcoes: [
          'Desativar tipos',
          'Manter a ligação entre o tipo de entrada e o de saída',
          'Converter para string',
          'Criar uma classe',
        ],
        correta: 1,
        dicas: ['T é uma variável de tipo.', 'Se entra number[], sai number.'],
        explicacao: 'Genéricos tornam funções reutilizáveis mantendo os tipos precisos.',
      },
    ],
    cartoes: [
      { frente: 'any vs unknown', verso: 'any desliga a verificação; unknown obriga a verificar antes de usar.' },
      { frente: 'Propriedade opcional', verso: 'nome?: string — pode não existir.' },
      { frente: 'type vs interface', verso: 'Ambos descrevem objetos; interface pode ser estendida/fundida, type aceita uniões.' },
      { frente: 'Partial<T>', verso: 'Torna todas as propriedades de T opcionais.' },
      { frente: 'strict: true', verso: 'Ativa as verificações mais rigorosas no tsconfig.' },
    ],
  },
  // ------------------------------------------------------------------ 6
  {
    id: 6,
    titulo: 'React com TypeScript (Vite)',
    icone: '⚛️',
    resumo: 'Criar projetos com Vite, componentes e JSX, props tipadas, estado, efeitos, formulários e navegação com React Router.',
    importancia: 'React é a biblioteca de interfaces mais usada no mercado. Este módulo é a base de qualquer frontend moderno.',
    analogia: 'Componentes são peças de LEGO: cada uma tem a sua forma (props) e pode mudar de cor (estado). Juntas, constroem a aplicação.',
    conceitos: [
      { termo: 'Componente', definicao: 'Função que devolve JSX (interface).' },
      { termo: 'JSX', definicao: 'Sintaxe parecida com HTML dentro de JavaScript.' },
      { termo: 'Props', definicao: 'Dados que um componente recebe do pai.' },
      { termo: 'Estado', definicao: 'Dados internos que, ao mudar, voltam a desenhar o componente.' },
      { termo: 'Hook', definicao: 'Função especial do React (useState, useEffect…).' },
      { termo: 'Vite', definicao: 'Ferramenta que cria, serve e compila projetos frontend.' },
    ],
    aulas: [
      a('6.1', 'Vite e o primeiro projeto React + TS'),
      a('6.2', 'Componentes e JSX'),
      a('6.3', 'Props tipadas e composição'),
      a('6.4', 'Estado com useState e listas'),
      a('6.5', 'Efeitos com useEffect'),
      a('6.6', 'Formulários controlados'),
      a('6.7', 'Navegação com React Router'),
    ],
    fluxo: {
      titulo: 'Ciclo de render do React',
      passos: [
        { rotulo: 'Evento', detalhe: 'O utilizador clica num botão.' },
        { rotulo: 'setState', detalhe: 'O handler chama setContador(c => c + 1).' },
        { rotulo: 'Re-render', detalhe: 'O React volta a chamar a função do componente.' },
        { rotulo: 'Comparação', detalhe: 'Compara o novo JSX com o anterior (reconciliação).' },
        { rotulo: 'Commit', detalhe: 'Atualiza só o que mudou no DOM real.' },
        { rotulo: 'Efeitos', detalhe: 'Corre os useEffect cujas dependências mudaram.' },
      ],
    },
    exercicios: [
      {
        pergunta: 'O que provoca um novo render de um componente?',
        opcoes: ['Alterar uma variável local normal', 'Alterar o estado com o setter', 'Escrever no console', 'Abrir o DevTools'],
        correta: 1,
        dicas: ['O React precisa de ser avisado.', 'useState devolve um valor e uma função.'],
        explicacao: 'Chamar o setter do estado (ou receber props novas) agenda um re-render.',
      },
      {
        pergunta: 'Como se passa dados de um componente pai para um filho?',
        opcoes: ['Com props', 'Com localStorage', 'Com CSS', 'Com git'],
        correta: 0,
        dicas: ['São como atributos HTML.', '<Cartao titulo="Olá" />'],
        explicacao: 'Props fluem de cima para baixo.',
      },
      {
        pergunta: 'Em useEffect(fn, []), quando corre fn?',
        opcoes: ['Em cada render', 'Só depois do primeiro render (montagem)', 'Nunca', 'Antes do render'],
        correta: 1,
        dicas: ['O array é a lista de dependências.', 'Vazio = nada para observar.'],
        explicacao: 'Com dependências vazias, o efeito corre ao montar (e limpa ao desmontar).',
      },
    ],
    cartoes: [
      { frente: 'key numa lista', verso: 'Identificador estável que ajuda o React a saber que item mudou.' },
      { frente: 'Componente controlado', verso: 'Input cujo value vem do estado e muda via onChange.' },
      { frente: 'Fragment <>…</>', verso: 'Agrupa elementos sem criar uma div extra.' },
      { frente: 'npm create vite@latest', verso: 'Cria um projeto novo com Vite (escolher React + TypeScript).' },
      { frente: 'Elevar estado', verso: 'Mover o estado para o pai comum quando dois filhos o partilham.' },
    ],
  },
  // ------------------------------------------------------------------ 7
  {
    id: 7,
    titulo: 'React avançado',
    icone: '🚀',
    resumo: 'Estado global com Context, data fetching com cache, hooks personalizados, desempenho, testes com Vitest e padrões de organização.',
    importancia: 'Aplicações reais têm dados remotos, muitos ecrãs e equipas grandes. Estas técnicas mantêm o código rápido, testável e fácil de mudar.',
    analogia: 'O Context é o quadro de avisos da empresa: em vez de passares o recado de mesa em mesa (props), afixas uma vez e quem precisa lê.',
    conceitos: [
      { termo: 'Context', definicao: 'Partilha de dados sem passar props por todos os níveis.' },
      { termo: 'Hook personalizado', definicao: 'Função useAlgo que reutiliza lógica com hooks.' },
      { termo: 'Cache', definicao: 'Guardar respostas para não repetir pedidos.' },
      { termo: 'Memoização', definicao: 'Reutilizar resultados se as entradas não mudarem (memo, useMemo).' },
      { termo: 'Vitest', definicao: 'Ferramenta de testes rápida integrada com o Vite.' },
      { termo: 'Testing Library', definicao: 'Testa componentes como o utilizador os usa.' },
    ],
    aulas: [
      a('7.1', 'Context e estado global'),
      a('7.2', 'Data fetching com TanStack Query'),
      a('7.3', 'Hooks personalizados'),
      a('7.4', 'Desempenho: memo, useMemo e useCallback'),
      a('7.5', 'Testes com Vitest e Testing Library'),
      a('7.6', 'Padrões e organização de pastas'),
    ],
    fluxo: {
      titulo: 'Pedido de dados com cache',
      passos: [
        { rotulo: 'Componente monta', detalhe: 'useQuery(["produtos"], obterProdutos).' },
        { rotulo: 'Verifica cache', detalhe: 'Já há dados frescos? Mostra logo.' },
        { rotulo: 'Pedido', detalhe: 'Se não, faz fetch e mostra estado "a carregar".' },
        { rotulo: 'Guarda', detalhe: 'A resposta entra na cache com uma chave.' },
        { rotulo: 'Render', detalhe: 'O componente desenha os dados (ou o erro).' },
      ],
    },
    exercicios: [
      {
        pergunta: 'Qual o principal problema que o Context resolve?',
        opcoes: ['Velocidade da rede', 'Prop drilling (passar props por muitos níveis)', 'Estilos CSS', 'Rotas'],
        correta: 1,
        dicas: ['Pensa em dados usados em muitos sítios.', 'Tema, utilizador autenticado…'],
        explicacao: 'Context evita passar props por componentes que não as usam.',
      },
      {
        pergunta: 'Um hook personalizado deve:',
        opcoes: ['Começar por "use"', 'Devolver JSX obrigatoriamente', 'Ser uma classe', 'Estar no index.html'],
        correta: 0,
        dicas: ['É uma convenção com regras do React.', 'useAlgumaCoisa.'],
        explicacao: 'O prefixo use permite ao React e ao linter aplicar as regras dos hooks.',
      },
      {
        pergunta: 'Num teste com Testing Library, a abordagem recomendada é:',
        opcoes: [
          'Testar o estado interno',
          'Procurar elementos como o utilizador (texto, papel/role)',
          'Testar o CSS',
          'Ler o código-fonte',
        ],
        correta: 1,
        dicas: ['"Testa comportamento, não implementação".', 'getByRole, getByText.'],
        explicacao: 'Testes que imitam o utilizador sobrevivem a refatorações.',
      },
    ],
    cartoes: [
      { frente: 'useMemo', verso: 'Memoriza um valor calculado até as dependências mudarem.' },
      { frente: 'useCallback', verso: 'Memoriza uma função para manter a mesma referência.' },
      { frente: 'React.memo', verso: 'Evita re-render de um componente se as props não mudarem.' },
      { frente: 'Query key', verso: 'Identificador da cache no TanStack Query (ex.: ["produto", id]).' },
      { frente: 'expect(...).toBe', verso: 'Asserção de igualdade estrita num teste.' },
    ],
  },
  // ------------------------------------------------------------------ 8
  {
    id: 8,
    titulo: 'Node.js e APIs',
    icone: '🟩',
    resumo: 'Funcionamento do Node.js, servidores com Express, APIs REST, middleware, validação com Zod e tratamento de erros.',
    importancia: 'O backend é onde vivem as regras de negócio, a segurança e o acesso aos dados. Uma API bem feita é o contrato entre frontend e dados.',
    analogia: 'Uma API REST é o balcão de uma repartição: cada guiché (rota) trata de um tipo de pedido, há regras para o formulário (validação) e uma resposta oficial com carimbo (código de estado).',
    conceitos: [
      { termo: 'API', definicao: 'Interface que permite a programas comunicarem.' },
      { termo: 'REST', definicao: 'Estilo de API com recursos e métodos HTTP (GET, POST, PUT, DELETE).' },
      { termo: 'Express', definicao: 'Framework minimalista de servidores em Node.' },
      { termo: 'Middleware', definicao: 'Função que corre entre o pedido e a resposta.' },
      { termo: 'Zod', definicao: 'Biblioteca de validação de dados com tipos TS.' },
      { termo: 'Endpoint', definicao: 'Combinação método + caminho, ex.: GET /api/tarefas.' },
    ],
    aulas: [
      a('8.1', 'Node.js por dentro: módulos e event loop'),
      a('8.2', 'Primeiro servidor com Express + TS'),
      a('8.3', 'REST e rotas CRUD'),
      a('8.4', 'Middleware (logs, CORS, autenticação)'),
      a('8.5', 'Validação com Zod'),
      a('8.6', 'Tratamento de erros e logs'),
    ],
    fluxo: {
      titulo: 'Um pedido numa API Express',
      passos: [
        { rotulo: 'Pedido', detalhe: 'POST /api/tarefas com JSON no corpo.' },
        { rotulo: 'Middleware', detalhe: 'express.json() lê o corpo; logs; CORS.' },
        { rotulo: 'Validação', detalhe: 'Zod verifica os dados; se falhar → 400.' },
        { rotulo: 'Controlador', detalhe: 'Aplica a regra de negócio e grava na base de dados.' },
        { rotulo: 'Resposta', detalhe: '201 Created + JSON da tarefa criada.' },
        { rotulo: 'Erro?', detalhe: 'Middleware de erros devolve 500 sem expor detalhes internos.' },
      ],
    },
    exercicios: [
      {
        pergunta: 'Que método HTTP se usa normalmente para criar um recurso?',
        opcoes: ['GET', 'POST', 'DELETE', 'HEAD'],
        correta: 1,
        dicas: ['GET só lê.', 'Envia dados no corpo.'],
        explicacao: 'POST cria; GET lê; PUT/PATCH atualiza; DELETE apaga.',
      },
      {
        pergunta: 'Dados inválidos enviados pelo cliente devem devolver:',
        opcoes: ['200', '400', '500', '301'],
        correta: 1,
        dicas: ['O erro é do cliente.', 'Família 4xx.'],
        explicacao: '400 Bad Request. 500 é para falhas do servidor.',
      },
      {
        pergunta: 'O que é um middleware no Express?',
        opcoes: [
          'Uma base de dados',
          'Uma função que processa o pedido antes (ou depois) da rota',
          'Um componente React',
          'Um ficheiro CSS',
        ],
        correta: 1,
        dicas: ['Recebe (req, res, next).', 'Fica "no meio".'],
        explicacao: 'Middleware intercepta pedidos: logs, autenticação, parsing, erros.',
      },
    ],
    cartoes: [
      { frente: 'req.params', verso: 'Parâmetros do caminho: /tarefas/:id → req.params.id.' },
      { frente: 'req.query', verso: 'Parâmetros depois do ?: /tarefas?feito=true.' },
      { frente: '201', verso: 'Created: recurso criado com sucesso.' },
      { frente: 'CORS', verso: 'Regra do navegador que controla pedidos entre origens diferentes.' },
      { frente: 'next()', verso: 'Passa o controlo ao próximo middleware.' },
    ],
  },
  // ------------------------------------------------------------------ 9
  {
    id: 9,
    titulo: 'SQL e PostgreSQL',
    icone: '🐘',
    resumo: 'Bases de dados relacionais, consultas SQL, modelação com chaves, JOINs, índices, transações e migrações em PostgreSQL.',
    importancia: 'Os dados são o ativo mais valioso de uma aplicação. SQL é uma das competências mais pedidas e o Supabase assenta em PostgreSQL.',
    analogia: 'Uma base de dados relacional é um arquivo com várias gavetas (tabelas). As chaves estrangeiras são as referências cruzadas: "ver ficha n.º 12 na gaveta Clientes".',
    conceitos: [
      { termo: 'Tabela', definicao: 'Conjunto de linhas (registos) e colunas (campos).' },
      { termo: 'Chave primária', definicao: 'Identifica cada linha de forma única.' },
      { termo: 'Chave estrangeira', definicao: 'Coluna que referencia a chave primária de outra tabela.' },
      { termo: 'JOIN', definicao: 'Combina linhas de várias tabelas.' },
      { termo: 'Índice', definicao: 'Estrutura que acelera pesquisas.' },
      { termo: 'Transação', definicao: 'Grupo de operações que ou acontecem todas ou nenhuma.' },
    ],
    aulas: [
      a('9.1', 'Bases de dados relacionais'),
      a('9.2', 'Instalar PostgreSQL e as primeiras consultas SELECT'),
      a('9.3', 'INSERT, UPDATE e DELETE'),
      a('9.4', 'Modelação: chaves e relações'),
      a('9.5', 'JOINs e agregações'),
      a('9.6', 'Índices e transações'),
      a('9.7', 'Migrações'),
    ],
    fluxo: {
      titulo: 'Como o PostgreSQL executa uma consulta',
      passos: [
        { rotulo: 'SQL', detalhe: 'SELECT * FROM encomendas WHERE cliente_id = 7;' },
        { rotulo: 'Parser', detalhe: 'Verifica a sintaxe e os nomes.' },
        { rotulo: 'Planeador', detalhe: 'Escolhe o melhor plano (usar índice ou ler tudo).' },
        { rotulo: 'Execução', detalhe: 'Lê as páginas de dados necessárias.' },
        { rotulo: 'Resultado', detalhe: 'Devolve as linhas ao cliente.' },
      ],
    },
    exercicios: [
      {
        pergunta: 'Que comando lê dados de uma tabela?',
        opcoes: ['INSERT', 'SELECT', 'UPDATE', 'CREATE'],
        correta: 1,
        dicas: ['"Selecionar".', 'Leitura, não escrita.'],
        explicacao: 'SELECT lê; INSERT cria; UPDATE altera; DELETE apaga.',
      },
      {
        pergunta: 'Para que serve uma chave estrangeira?',
        opcoes: ['Encriptar dados', 'Garantir a ligação válida entre tabelas', 'Acelerar o servidor', 'Criar utilizadores'],
        correta: 1,
        dicas: ['Liga duas tabelas.', 'Integridade referencial.'],
        explicacao: 'Impede, por exemplo, uma encomenda de apontar para um cliente que não existe.',
      },
      {
        pergunta: 'INNER JOIN devolve:',
        opcoes: [
          'Todas as linhas da tabela da esquerda',
          'Só as linhas com correspondência nas duas tabelas',
          'Linhas sem correspondência',
          'O produto cartesiano sem condição',
        ],
        correta: 1,
        dicas: ['"Inner" = interior, interseção.', 'LEFT JOIN é que mantém tudo à esquerda.'],
        explicacao: 'INNER JOIN mostra apenas pares que satisfazem a condição ON.',
      },
    ],
    cartoes: [
      { frente: 'WHERE', verso: 'Filtra linhas por uma condição.' },
      { frente: 'GROUP BY', verso: 'Agrupa linhas para funções como COUNT, SUM, AVG.' },
      { frente: 'LEFT JOIN', verso: 'Todas as linhas da esquerda + correspondências da direita (ou NULL).' },
      { frente: 'BEGIN / COMMIT / ROLLBACK', verso: 'Iniciar, confirmar ou anular uma transação.' },
      { frente: 'Migração', verso: 'Ficheiro versionado que altera o esquema da base de dados.' },
    ],
  },
  // ------------------------------------------------------------------ 10
  {
    id: 10,
    titulo: 'Supabase',
    icone: '⚡️',
    resumo: 'Backend como serviço sobre PostgreSQL: tabelas, cliente supabase-js, autenticação, Row Level Security, storage e realtime.',
    importancia: 'Permite lançar produtos fullstack rapidamente sem gerir servidores, mantendo SQL e segurança a sério.',
    analogia: 'O Supabase é um apartamento mobilado: a base de dados, a fechadura (auth) e a arrecadação (storage) já vêm instaladas; tu só decides as regras da casa (RLS).',
    conceitos: [
      { termo: 'supabase-js', definicao: 'Biblioteca cliente para falar com o Supabase.' },
      { termo: 'Auth', definicao: 'Registo, login e sessões de utilizadores.' },
      { termo: 'RLS', definicao: 'Row Level Security: políticas que decidem que linhas cada utilizador vê/altera.' },
      { termo: 'anon key', definicao: 'Chave pública do cliente; só é segura com RLS ativo.' },
      { termo: 'service_role key', definicao: 'Chave secreta com acesso total; nunca no frontend nem no Git.' },
      { termo: 'Realtime', definicao: 'Receber alterações da base de dados em tempo real.' },
    ],
    aulas: [
      a('10.1', 'Criar projeto e tabelas no Supabase'),
      a('10.2', 'supabase-js num projeto React'),
      a('10.3', 'Autenticação (email e OAuth)'),
      a('10.4', 'Row Level Security'),
      a('10.5', 'Storage de ficheiros'),
      a('10.6', 'Realtime'),
    ],
    fluxo: {
      titulo: 'Leitura protegida por RLS',
      passos: [
        { rotulo: 'Login', detalhe: 'O utilizador autentica-se e recebe um JWT.' },
        { rotulo: 'Pedido', detalhe: "supabase.from('notas').select() envia o JWT." },
        { rotulo: 'PostgREST', detalhe: 'Traduz o pedido em SQL.' },
        { rotulo: 'Política RLS', detalhe: 'auth.uid() = user_id filtra as linhas.' },
        { rotulo: 'Resposta', detalhe: 'Só as notas do próprio utilizador.' },
      ],
    },
    exercicios: [
      {
        pergunta: 'Qual chave nunca deve ir para o frontend nem para o GitHub?',
        opcoes: ['anon key', 'service_role key', 'URL do projeto', 'Nome da tabela'],
        correta: 1,
        dicas: ['Uma delas ignora o RLS.', 'Tem acesso total.'],
        explicacao: 'A service_role ignora RLS; guarda-se só no servidor, em variáveis de ambiente.',
      },
      {
        pergunta: 'O que acontece a uma tabela com RLS ativo e sem políticas?',
        opcoes: ['Todos leem tudo', 'Ninguém (via API) lê nem escreve', 'Só o admin escreve', 'É apagada'],
        correta: 1,
        dicas: ['RLS é "negar por defeito".', 'As políticas abrem portas.'],
        explicacao: 'Sem políticas, o acesso pela API com anon/autenticado é negado.',
      },
      {
        pergunta: 'Em que base de dados assenta o Supabase?',
        opcoes: ['MySQL', 'MongoDB', 'PostgreSQL', 'SQLite'],
        correta: 2,
        dicas: ['É a do módulo 9.', 'Tem um elefante como mascote.'],
        explicacao: 'Cada projeto Supabase é um PostgreSQL completo.',
      },
    ],
    cartoes: [
      { frente: 'auth.uid()', verso: 'Função SQL que devolve o id do utilizador autenticado.' },
      { frente: 'createClient(url, anonKey)', verso: 'Cria o cliente supabase-js no frontend.' },
      { frente: 'Bucket', verso: 'Contentor de ficheiros no Supabase Storage.' },
      { frente: 'Policy USING', verso: 'Condição que filtra as linhas que se podem ler/alterar.' },
      { frente: 'Policy WITH CHECK', verso: 'Condição que valida linhas novas ou alteradas.' },
    ],
  },
  // ------------------------------------------------------------------ 11
  {
    id: 11,
    titulo: 'Deploy e DevOps',
    icone: '☁️',
    resumo: 'Deploy na Vercel, variáveis de ambiente e segredos, funções serverless, CI com GitHub Actions, domínios e monitorização.',
    importancia: 'Código que não está em produção não serve ninguém. Automatizar o deploy e os testes reduz erros e dá confiança para mudar.',
    analogia: 'A CI é a linha de controlo de qualidade de uma fábrica: cada peça (commit) passa por inspeções automáticas antes de chegar à loja (produção).',
    conceitos: [
      { termo: 'Deploy', definicao: 'Publicar uma versão da aplicação num servidor.' },
      { termo: 'Variável de ambiente', definicao: 'Configuração fora do código (URLs, chaves).' },
      { termo: 'Preview deploy', definicao: 'Versão temporária publicada para cada branch/PR.' },
      { termo: 'CI', definicao: 'Integração contínua: testes e build automáticos a cada push.' },
      { termo: 'Serverless', definicao: 'Funções que correm a pedido sem gerires servidores.' },
      { termo: 'DNS / domínio', definicao: 'Nome próprio apontado para o teu deploy.' },
    ],
    aulas: [
      a('11.1', 'Vercel: deploy de um frontend'),
      a('11.2', 'Variáveis de ambiente e segredos'),
      a('11.3', 'Funções serverless na Vercel'),
      a('11.4', 'CI com GitHub Actions'),
      a('11.5', 'Domínios, HTTPS e monitorização'),
    ],
    fluxo: {
      titulo: 'Push → produção',
      passos: [
        { rotulo: 'git push', detalhe: 'Envias commits para a main.' },
        { rotulo: 'CI', detalhe: 'GitHub Actions corre lint, testes e build.' },
        { rotulo: 'Vercel recebe', detalhe: 'Webhook do GitHub avisa a Vercel.' },
        { rotulo: 'Build', detalhe: 'npm install + npm run build, com as variáveis de ambiente.' },
        { rotulo: 'Publicação', detalhe: 'Os ficheiros vão para a CDN; o URL de produção é atualizado.' },
      ],
    },
    exercicios: [
      {
        pergunta: 'Onde deve ficar uma chave secreta de API?',
        opcoes: ['No código-fonte', 'Numa variável de ambiente do servidor', 'No README', 'Num comentário'],
        correta: 1,
        dicas: ['O repositório é público.', 'Fora do código.'],
        explicacao: 'Segredos vão para variáveis de ambiente (ex.: no painel da Vercel) e .env fica no .gitignore.',
      },
      {
        pergunta: 'No Vite, que prefixo torna uma variável visível no frontend?',
        opcoes: ['NEXT_PUBLIC_', 'VITE_', 'REACT_', 'ENV_'],
        correta: 1,
        dicas: ['Tem o nome da ferramenta.', 'import.meta.env.…'],
        explicacao: 'Só variáveis VITE_ são expostas, logo nunca ponhas segredos com esse prefixo.',
      },
      {
        pergunta: 'O que faz a CI?',
        opcoes: [
          'Desenha o logótipo',
          'Corre testes e build automaticamente a cada alteração',
          'Compra domínios',
          'Substitui o Git',
        ],
        correta: 1,
        dicas: ['Integração contínua.', 'Automatiza verificações.'],
        explicacao: 'A CI apanha erros antes de chegarem à produção.',
      },
    ],
    cartoes: [
      { frente: '.env no .gitignore', verso: 'Evita publicar segredos no repositório.' },
      { frente: 'Workflow (Actions)', verso: 'Ficheiro YAML em .github/workflows com jobs e passos.' },
      { frente: 'Rollback', verso: 'Voltar a uma versão anterior que funcionava.' },
      { frente: 'CDN', verso: 'Rede de servidores que entrega ficheiros perto do utilizador.' },
      { frente: 'Production vs Preview', verso: 'Produção vem da main; previews vêm de outras branches/PRs.' },
    ],
  },
  // ------------------------------------------------------------------ 12
  {
    id: 12,
    titulo: 'Projeto final fullstack',
    icone: '🏁',
    resumo: 'Uma aplicação completa, do planeamento à produção: requisitos, modelação, API, frontend, autenticação, testes, CI e deploy.',
    importancia: 'Junta tudo num projeto real que podes mostrar em entrevistas e no portefólio.',
    analogia: 'É a prova de condução depois das aulas: já não é um exercício isolado, é conduzir no trânsito real do início ao fim.',
    conceitos: [
      { termo: 'Requisitos', definicao: 'O que a aplicação tem de fazer (funcionais e não funcionais).' },
      { termo: 'MVP', definicao: 'Produto mínimo viável: a versão mais pequena que já é útil.' },
      { termo: 'Arquitetura', definicao: 'Como as partes se organizam e comunicam.' },
      { termo: 'Backlog', definicao: 'Lista priorizada de tarefas.' },
      { termo: 'Definition of Done', definicao: 'Critérios para considerar uma tarefa concluída.' },
      { termo: 'Portefólio', definicao: 'Projetos públicos que demonstram competências.' },
    ],
    aulas: [
      a('12.1', 'Planeamento, requisitos e MVP'),
      a('12.2', 'Modelação de dados e API'),
      a('12.3', 'Frontend da aplicação'),
      a('12.4', 'Autenticação e segurança'),
      a('12.5', 'Testes e CI'),
      a('12.6', 'Produção e apresentação'),
    ],
    fluxo: {
      titulo: 'Ciclo de vida do projeto',
      passos: [
        { rotulo: 'Ideia', detalhe: 'Problema real e público-alvo.' },
        { rotulo: 'Requisitos', detalhe: 'Histórias de utilizador e MVP.' },
        { rotulo: 'Modelação', detalhe: 'Tabelas, relações e endpoints.' },
        { rotulo: 'Construção', detalhe: 'Branches, PRs, testes.' },
        { rotulo: 'Deploy', detalhe: 'Vercel + Supabase em produção.' },
        { rotulo: 'Feedback', detalhe: 'Medir, corrigir, iterar.' },
      ],
    },
    exercicios: [
      {
        pergunta: 'O que é um MVP?',
        opcoes: [
          'A versão final com todas as funcionalidades',
          'A versão mínima que já resolve o problema principal',
          'Um tipo de base de dados',
          'Um teste automático',
        ],
        correta: 1,
        dicas: ['"Mínimo viável".', 'Lançar cedo para aprender.'],
        explicacao: 'O MVP valida a ideia com o mínimo esforço.',
      },
      {
        pergunta: 'Qual a ordem mais sensata para começar um projeto fullstack?',
        opcoes: [
          'Deploy → requisitos → código',
          'Requisitos → modelação de dados → API → frontend',
          'CSS → base de dados → requisitos',
          'Testes → domínio → ideia',
        ],
        correta: 1,
        dicas: ['Primeiro perceber o problema.', 'Os dados determinam a API.'],
        explicacao: 'Perceber o problema e os dados antes de escrever interfaces evita retrabalho.',
      },
      {
        pergunta: 'Num projeto público, o que nunca deve aparecer no repositório?',
        opcoes: ['O README', 'Chaves e palavras-passe', 'Testes', 'O package.json'],
        correta: 1,
        dicas: ['Qualquer pessoa pode ver.', 'Segredos.'],
        explicacao: 'Credenciais vão para variáveis de ambiente; se forem publicadas, devem ser revogadas.',
      },
    ],
    cartoes: [
      { frente: 'História de utilizador', verso: '"Como <papel>, quero <ação> para <benefício>."' },
      { frente: 'README de portefólio', verso: 'Problema, demo, stack, como correr, decisões técnicas.' },
      { frente: 'Definition of Done', verso: 'Código revisto, testado, documentado e em produção.' },
      { frente: 'Refatorar', verso: 'Melhorar o código sem mudar o comportamento.' },
      { frente: 'Observabilidade', verso: 'Logs, métricas e alertas para perceber a app em produção.' },
    ],
  },
]

// ---------------------------------------------------------------------
// Funções auxiliares (calculadas a partir dos dados acima)
// ---------------------------------------------------------------------

export const todasAsAulas = () => modulos.flatMap((m) => m.aulas)

export function percentagemConcluida(): number {
  const aulas = todasAsAulas()
  const feitas = aulas.filter((x) => x.estado === 'concluida').length
  return Math.round((feitas / aulas.length) * 100)
}

/** Última avaliação corrigida de cada aula, por ordem. */
export function avaliacoesCorrigidas() {
  return todasAsAulas().flatMap((aula) =>
    (aula.avaliacoes ?? [])
      .filter((av) => av.nota !== null)
      .map((av) => ({ aula: aula.id, titulo: aula.titulo, ...av, nota: av.nota as number })),
  )
}
