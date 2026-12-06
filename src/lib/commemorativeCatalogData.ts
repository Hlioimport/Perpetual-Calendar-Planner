export interface CommemorativeCatalogItem {
  date: string; // YYYY-MM-DD (reference year e.g. 2026)
  monthDay: string; // MM-DD
  events: string[];
  name: string;
  scope: string;
  source: string;
  repeatAnnual?: boolean;
}

export interface SavedCommemorativeEntry {
  id: string;
  monthDay: string; // MM-DD
  name: string;
  scope: string;
  source: string;
  startYear: number;
  endYear: number | null;
  recurrence: "yearly" | "once";
}

export const GOOGLE_TASKS_COMMEMORATIVES_2026: CommemorativeCatalogItem[] = [
  {
    "date": "2026-01-02",
    "monthDay": "01-02",
    "events": [
      "São Basílio Magno",
      "Dia do Sanitarista"
    ],
    "name": "São Basílio Magno · Dia do Sanitarista",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-01-04",
    "monthDay": "01-04",
    "events": [
      "Dia Nacional da Abreugrafia",
      "Dia Mundial do Braille",
      "Dia do Hemofílico"
    ],
    "name": "Dia Nacional da Abreugrafia · Dia Mundial do Braille · Dia do Hemofílico",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-01-06",
    "monthDay": "01-06",
    "events": [
      "Dia da Gratidão"
    ],
    "name": "Dia da Gratidão",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-01-07",
    "monthDay": "01-07",
    "events": [
      "Dia do Leitor",
      "Dia da Liberdade de Cultos"
    ],
    "name": "Dia do Leitor · Dia da Liberdade de Cultos",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-01-08",
    "monthDay": "01-08",
    "events": [
      "Dia do Fotógrafo"
    ],
    "name": "Dia do Fotógrafo",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-01-09",
    "monthDay": "01-09",
    "events": [
      "Dia do Astronauta",
      "Dia do Fico"
    ],
    "name": "Dia do Astronauta · Dia do Fico",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-01-12",
    "monthDay": "01-12",
    "events": [
      "Aniversário de Belém",
      "Dia Nacional do Empresário Contábil"
    ],
    "name": "Aniversário de Belém · Dia Nacional do Empresário Contábil",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-01-14",
    "monthDay": "01-14",
    "events": [
      "Dia do Enfermo",
      "Dia do Treinador de Futebol"
    ],
    "name": "Dia do Enfermo · Dia do Treinador de Futebol",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-01-15",
    "monthDay": "01-15",
    "events": [
      "Dia do Compositor",
      "Dia do Adulto",
      "Dia Nacional do Jogo Limpo e de Combate ao Doping nos Esportes"
    ],
    "name": "Dia do Compositor · Dia do Adulto · Dia Nacional do Jogo Limpo e de Combate ao Doping nos Esportes",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-01-16",
    "monthDay": "01-16",
    "events": [
      "Dia de São Marcelo, Papa"
    ],
    "name": "Dia de São Marcelo, Papa",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-01-17",
    "monthDay": "01-17",
    "events": [
      "Dia dos Tribunais de Contas do Brasil"
    ],
    "name": "Dia dos Tribunais de Contas do Brasil",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-01-18",
    "monthDay": "01-18",
    "events": [
      "Dia do Esteticista"
    ],
    "name": "Dia do Esteticista",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-01-19",
    "monthDay": "01-19",
    "events": [
      "Dia do Cabeleireiro"
    ],
    "name": "Dia do Cabeleireiro",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-01-20",
    "monthDay": "01-20",
    "events": [
      "Dia do Farmacêutico",
      "Dia de São Sebastião",
      "Dia Nacional do Fusca"
    ],
    "name": "Dia do Farmacêutico · Dia de São Sebastião · Dia Nacional do Fusca",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-01-21",
    "monthDay": "01-21",
    "events": [
      "Dia Mundial da Religião",
      "Dia Nacional de Combate à Intolerância Religiosa"
    ],
    "name": "Dia Mundial da Religião · Dia Nacional de Combate à Intolerância Religiosa",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-01-24",
    "monthDay": "01-24",
    "events": [
      "Dia dos Aposentados",
      "Dia da Previdência Social"
    ],
    "name": "Dia dos Aposentados · Dia da Previdência Social",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-01-25",
    "monthDay": "01-25",
    "events": [
      "Dia do Carteiro",
      "Dia dos Correios e Telégrafos",
      "Dia Nacional da Bossa Nova",
      "Aniversário de São Paulo"
    ],
    "name": "Dia do Carteiro · Dia dos Correios e Telégrafos · Dia Nacional da Bossa Nova · Aniversário de São Paulo",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-01-26",
    "monthDay": "01-26",
    "events": [
      "Dia da Gula",
      "Dia Nacional de Combate e Prevenção da Hanseníase"
    ],
    "name": "Dia da Gula · Dia Nacional de Combate e Prevenção da Hanseníase",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-01-27",
    "monthDay": "01-27",
    "events": [
      "Dia Internacional em Memória das Vítimas do Holocausto",
      "Dia do Orador"
    ],
    "name": "Dia Internacional em Memória das Vítimas do Holocausto · Dia do Orador",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-01-28",
    "monthDay": "01-28",
    "events": [
      "Dia do Portuário",
      "Dia Nacional do Auditor-Fiscal do Trabalho",
      "Dia Nacional de Combate ao Trabalho Escravo",
      "Dia de São Tomás de Aquino"
    ],
    "name": "Dia do Portuário · Dia Nacional do Auditor-Fiscal do Trabalho · Dia Nacional de Combate ao Trabalho Escravo · Dia de São Tomás de Aquino",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-01-30",
    "monthDay": "01-30",
    "events": [
      "Dia da Saudade",
      "Dia Nacional das Histórias em Quadrinhos",
      "Dia do Padrinho"
    ],
    "name": "Dia da Saudade · Dia Nacional das Histórias em Quadrinhos · Dia do Padrinho",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-01-31",
    "monthDay": "01-31",
    "events": [
      "Dia do Mágico",
      "Dia de São João Bosco"
    ],
    "name": "Dia do Mágico · Dia de São João Bosco",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-02-01",
    "monthDay": "02-01",
    "events": [
      "Dia do Publicitário"
    ],
    "name": "Dia do Publicitário",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-02-02",
    "monthDay": "02-02",
    "events": [
      "Dia de Iemanjá",
      "Dia de Nossa Senhora dos Navegantes",
      "Dia do Agente Fiscal"
    ],
    "name": "Dia de Iemanjá · Dia de Nossa Senhora dos Navegantes · Dia do Agente Fiscal",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-02-03",
    "monthDay": "02-03",
    "events": [
      "Dia de São Brás"
    ],
    "name": "Dia de São Brás",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-02-04",
    "monthDay": "02-04",
    "events": [
      "Dia do Amigo do Facebook",
      "Dia Mundial do Câncer"
    ],
    "name": "Dia do Amigo do Facebook · Dia Mundial do Câncer",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-02-05",
    "monthDay": "02-05",
    "events": [
      "Aniversário de Macapá",
      "Dia do Datiloscopista",
      "Dia Nacional da Mamografia"
    ],
    "name": "Aniversário de Macapá · Dia do Datiloscopista · Dia Nacional da Mamografia",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-02-07",
    "monthDay": "02-07",
    "events": [
      "Dia do Gráfico"
    ],
    "name": "Dia do Gráfico",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-02-10",
    "monthDay": "02-10",
    "events": [
      "Dia do Atleta Profissional"
    ],
    "name": "Dia do Atleta Profissional",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-02-11",
    "monthDay": "02-11",
    "events": [
      "Dia do Zelador",
      "Dia Mundial do Enfermo",
      "Dia de Nossa Senhora de Lourdes",
      "Dia Internacional das Mulheres e Meninas na Ciência",
      "Dia da Internet Segura"
    ],
    "name": "Dia do Zelador · Dia Mundial do Enfermo · Dia de Nossa Senhora de Lourdes · Dia Internacional das Mulheres e Meninas na Ciência · Dia da Internet Segura",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-02-13",
    "monthDay": "02-13",
    "events": [
      "Dia Mundial do Rádio",
      "Dia do Surdo-Mudo"
    ],
    "name": "Dia Mundial do Rádio · Dia do Surdo-Mudo",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-02-14",
    "monthDay": "02-14",
    "events": [
      "Dia de São Valentim",
      "Dia Mundial do Amor"
    ],
    "name": "Dia de São Valentim · Dia Mundial do Amor",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-02-16",
    "monthDay": "02-16",
    "events": [
      "Dia do Repórter"
    ],
    "name": "Dia do Repórter",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-02-17",
    "monthDay": "02-17",
    "events": [
      "Dia Mundial do Gato"
    ],
    "name": "Dia Mundial do Gato",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-02-18",
    "monthDay": "02-18",
    "events": [
      "Dia Nacional de Combate ao Alcoolismo",
      "Dia Internacional da Síndrome de Asperger"
    ],
    "name": "Dia Nacional de Combate ao Alcoolismo · Dia Internacional da Síndrome de Asperger",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-02-19",
    "monthDay": "02-19",
    "events": [
      "Dia do Esportista",
      "Dia de São Conrado"
    ],
    "name": "Dia do Esportista · Dia de São Conrado",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-02-20",
    "monthDay": "02-20",
    "events": [
      "Dia Mundial da Justiça Social",
      "Dia Nacional de Combate às Drogas e Alcoolismo"
    ],
    "name": "Dia Mundial da Justiça Social · Dia Nacional de Combate às Drogas e Alcoolismo",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-02-21",
    "monthDay": "02-21",
    "events": [
      "Dia Nacional do Imigrante Italiano",
      "Dia Internacional da Língua Materna"
    ],
    "name": "Dia Nacional do Imigrante Italiano · Dia Internacional da Língua Materna",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-02-23",
    "monthDay": "02-23",
    "events": [
      "Dia Nacional do Movimento Municipalista Brasileiro",
      "Dia Nacional do Rotary"
    ],
    "name": "Dia Nacional do Movimento Municipalista Brasileiro · Dia Nacional do Rotary",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-02-24",
    "monthDay": "02-24",
    "events": [
      "Promulgação da Primeira Constituição Republicana"
    ],
    "name": "Promulgação da Primeira Constituição Republicana",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-02-25",
    "monthDay": "02-25",
    "events": [
      "Dia da Criação do Ministério das Comunicações"
    ],
    "name": "Dia da Criação do Ministério das Comunicações",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-02-26",
    "monthDay": "02-26",
    "events": [
      "Dia de Santo Alexandre"
    ],
    "name": "Dia de Santo Alexandre",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-02-27",
    "monthDay": "02-27",
    "events": [
      "Dia do Agente Fiscal da Receita Federal",
      "Dia do Livro Didático",
      "Dia de São Leandro"
    ],
    "name": "Dia do Agente Fiscal da Receita Federal · Dia do Livro Didático · Dia de São Leandro",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-02-28",
    "monthDay": "02-28",
    "events": [
      "Dia da Ressaca",
      "Dia de São Romão e Lupicino",
      "Dia Mundial da Doença Rara"
    ],
    "name": "Dia da Ressaca · Dia de São Romão e Lupicino · Dia Mundial da Doença Rara",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-03-01",
    "monthDay": "03-01",
    "events": [
      "Dia Mundial de Zero Discriminação",
      "Dia das Crianças Doentes",
      "Dia Pan-Americano de Turismo",
      "Dia do Turismo Ecológico"
    ],
    "name": "Dia Mundial de Zero Discriminação · Dia das Crianças Doentes · Dia Pan-Americano de Turismo · Dia do Turismo Ecológico",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-03-03",
    "monthDay": "03-03",
    "events": [
      "Dia Mundial da Vida Selvagem"
    ],
    "name": "Dia Mundial da Vida Selvagem",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-03-05",
    "monthDay": "03-05",
    "events": [
      "Dia do Filatelista Brasileiro",
      "Dia Nacional da Música Clássica",
      "Dia da Integração Cooperativista"
    ],
    "name": "Dia do Filatelista Brasileiro · Dia Nacional da Música Clássica · Dia da Integração Cooperativista",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-03-06",
    "monthDay": "03-06",
    "events": [
      "Dia Mundial da Oração"
    ],
    "name": "Dia Mundial da Oração",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-03-07",
    "monthDay": "03-07",
    "events": [
      "Dia do Paleontólogo",
      "Dia do Fuzileiro Naval",
      "Dia Nacional da Advocacia Pública"
    ],
    "name": "Dia do Paleontólogo · Dia do Fuzileiro Naval · Dia Nacional da Advocacia Pública",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-03-08",
    "monthDay": "03-08",
    "events": [
      "Dia Internacional da Mulher"
    ],
    "name": "Dia Internacional da Mulher",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-03-09",
    "monthDay": "03-09",
    "events": [
      "Dia Mundial do DJ"
    ],
    "name": "Dia Mundial do DJ",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-03-10",
    "monthDay": "03-10",
    "events": [
      "Dia do Sogro",
      "Dia do Telefone",
      "Dia do Conservador",
      "Dia da Sociedade dos Amigos do Bairro"
    ],
    "name": "Dia do Sogro · Dia do Telefone · Dia do Conservador · Dia da Sociedade dos Amigos do Bairro",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-03-12",
    "monthDay": "03-12",
    "events": [
      "Dia do Bibliotecário",
      "Dia Mundial Contra a Cibercensura",
      "Aniversário de Recife",
      "Dia Mundial do Rim"
    ],
    "name": "Dia do Bibliotecário · Dia Mundial Contra a Cibercensura · Aniversário de Recife · Dia Mundial do Rim",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-03-14",
    "monthDay": "03-14",
    "events": [
      "Dia do Pi",
      "Dia do Vendedor de Livros",
      "Dia da Incontinência Urinária",
      "Dia Nacional dos Animais"
    ],
    "name": "Dia do Pi · Dia do Vendedor de Livros · Dia da Incontinência Urinária · Dia Nacional dos Animais",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-03-15",
    "monthDay": "03-15",
    "events": [
      "Dia da Escola",
      "Dia Mundial do Consumidor",
      "Dia de São Longuinho"
    ],
    "name": "Dia da Escola · Dia Mundial do Consumidor · Dia de São Longuinho",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-03-16",
    "monthDay": "03-16",
    "events": [
      "Dia Nacional de Conscientização sobre as Mudanças Climáticas",
      "Dia Nacional do Ouvidor"
    ],
    "name": "Dia Nacional de Conscientização sobre as Mudanças Climáticas · Dia Nacional do Ouvidor",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-03-17",
    "monthDay": "03-17",
    "events": [
      "Dia de São Patrício",
      "Aniversário de Aracaju"
    ],
    "name": "Dia de São Patrício · Aniversário de Aracaju",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-03-18",
    "monthDay": "03-18",
    "events": [
      "Dia do DeMolay",
      "Dia Nacional da Imigração Judaica"
    ],
    "name": "Dia do DeMolay · Dia Nacional da Imigração Judaica",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-03-19",
    "monthDay": "03-19",
    "events": [
      "Dia de São José",
      "Dia do Carpinteiro e do Marceneiro",
      "Dia Nacional do Artesão",
      "Dia do Consertador"
    ],
    "name": "Dia de São José · Dia do Carpinteiro e do Marceneiro · Dia Nacional do Artesão · Dia do Consertador",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-03-20",
    "monthDay": "03-20",
    "events": [
      "Dia Internacional da Felicidade"
    ],
    "name": "Dia Internacional da Felicidade",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-03-21",
    "monthDay": "03-21",
    "events": [
      "Dia Universal do Teatro",
      "Dia Mundial da Terra",
      "Dia Internacional Contra a Discriminação Racial",
      "Dia Internacional da Síndrome de Down",
      "Dia Internacional das Florestas e da Árvore",
      "Dia Mundial da Infância"
    ],
    "name": "Dia Universal do Teatro · Dia Mundial da Terra · Dia Internacional Contra a Discriminação Racial · Dia Internacional da Síndrome de Down · Dia Internacional das Florestas e da Árvore · Dia Mundial da Infância",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-03-22",
    "monthDay": "03-22",
    "events": [
      "Dia Mundial da Água"
    ],
    "name": "Dia Mundial da Água",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-03-23",
    "monthDay": "03-23",
    "events": [
      "Dia do Optometrista",
      "Dia Mundial da Meteorologia",
      "Aniversário de Florianópolis",
      "Dia Nacional do Piso Salarial dos Professores"
    ],
    "name": "Dia do Optometrista · Dia Mundial da Meteorologia · Aniversário de Florianópolis · Dia Nacional do Piso Salarial dos Professores",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-03-24",
    "monthDay": "03-24",
    "events": [
      "Dia Internacional para o Direito à Verdade para as Vítimas de Graves Violações dos Direitos Humanos",
      "Dia Mundial de Combate à Tuberculose"
    ],
    "name": "Dia Internacional para o Direito à Verdade para as Vítimas de Graves Violações dos Direitos Humanos · Dia Mundial de Combate à Tuberculose",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-03-25",
    "monthDay": "03-25",
    "events": [
      "Dia da Constituição",
      "Dia de São Dimas",
      "Dia do Especialista de Aeronáutica",
      "Dia Internacional em Memória das Vítimas da Escravidão e do Comércio Transatlântico de Escravos",
      "Dia Nacional da Comunidade Árabe"
    ],
    "name": "Dia da Constituição · Dia de São Dimas · Dia do Especialista de Aeronáutica · Dia Internacional em Memória das Vítimas da Escravidão e do Comércio Transatlântico de Escravos · Dia Nacional da Comunidade Árabe",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-03-26",
    "monthDay": "03-26",
    "events": [
      "Dia do Cacau",
      "Aniversário de Porto Alegre",
      "Dia Mundial de Conscientização da Epilepsia"
    ],
    "name": "Dia do Cacau · Aniversário de Porto Alegre · Dia Mundial de Conscientização da Epilepsia",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-03-27",
    "monthDay": "03-27",
    "events": [
      "Dia do Circo",
      "Dia Mundial do Teatro"
    ],
    "name": "Dia do Circo · Dia Mundial do Teatro",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-03-28",
    "monthDay": "03-28",
    "events": [
      "Dia do Diagramador",
      "Dia do Revisor"
    ],
    "name": "Dia do Diagramador · Dia do Revisor",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-03-29",
    "monthDay": "03-29",
    "events": [
      "Aniversário de Salvador",
      "Aniversário de Curitiba"
    ],
    "name": "Aniversário de Salvador · Aniversário de Curitiba",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-03-31",
    "monthDay": "03-31",
    "events": [
      "Dia da Saúde e Nutrição",
      "Dia da Integração Nacional"
    ],
    "name": "Dia da Saúde e Nutrição · Dia da Integração Nacional",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-01",
    "monthDay": "04-01",
    "events": [
      "Dia da Mentira",
      "Dia da Abolição da Escravidão dos Índios"
    ],
    "name": "Dia da Mentira · Dia da Abolição da Escravidão dos Índios",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-02",
    "monthDay": "04-02",
    "events": [
      "Dia do Propagandista",
      "Dia Mundial da Conscientização do Autismo",
      "Dia Internacional do Livro Infantil"
    ],
    "name": "Dia do Propagandista · Dia Mundial da Conscientização do Autismo · Dia Internacional do Livro Infantil",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-04",
    "monthDay": "04-04",
    "events": [
      "Dia Nacional do Parkinsoniano"
    ],
    "name": "Dia Nacional do Parkinsoniano",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-06",
    "monthDay": "04-06",
    "events": [
      "Dia Internacional do Esporte para o Desenvolvimento e pela Paz"
    ],
    "name": "Dia Internacional do Esporte para o Desenvolvimento e pela Paz",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-07",
    "monthDay": "04-07",
    "events": [
      "Dia do Corretor",
      "Dia do Jornalista",
      "Dia Mundial da Saúde",
      "Dia do Médico Legista",
      "Dia Internacional para Reflexão do Genocídio de 1994 contra os Tutsi em Ruanda"
    ],
    "name": "Dia do Corretor · Dia do Jornalista · Dia Mundial da Saúde · Dia do Médico Legista · Dia Internacional para Reflexão do Genocídio de 1994 contra os Tutsi em Ruanda",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-08",
    "monthDay": "04-08",
    "events": [
      "Dia da Natação",
      "Dia Mundial do Combate ao Câncer",
      "Dia Mundial da Astronomia",
      "Dia Nacional do Sistema Braille",
      "Aniversário de Cuiabá",
      "Dia do Desbravador"
    ],
    "name": "Dia da Natação · Dia Mundial do Combate ao Câncer · Dia Mundial da Astronomia · Dia Nacional do Sistema Braille · Aniversário de Cuiabá · Dia do Desbravador",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-09",
    "monthDay": "04-09",
    "events": [
      "Dia Nacional do Aço",
      "Dia Nacional da Biblioteca"
    ],
    "name": "Dia Nacional do Aço · Dia Nacional da Biblioteca",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-10",
    "monthDay": "04-10",
    "events": [
      "Dia da Engenharia"
    ],
    "name": "Dia da Engenharia",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-11",
    "monthDay": "04-11",
    "events": [
      "Dia do Infectologista",
      "Dia da Escola de Samba"
    ],
    "name": "Dia do Infectologista · Dia da Escola de Samba",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-12",
    "monthDay": "04-12",
    "events": [
      "Dia do Obstetra",
      "Dia Internacional do Voo Espacial Tripulado"
    ],
    "name": "Dia do Obstetra · Dia Internacional do Voo Espacial Tripulado",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-13",
    "monthDay": "04-13",
    "events": [
      "Aniversário de Fortaleza",
      "Dia do Office-Boy",
      "Dia do Beijo",
      "Dia do Hino Nacional Brasileiro",
      "Dia do Jovem",
      "Dia da Carta Régia"
    ],
    "name": "Aniversário de Fortaleza · Dia do Office-Boy · Dia do Beijo · Dia do Hino Nacional Brasileiro · Dia do Jovem · Dia da Carta Régia",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-14",
    "monthDay": "04-14",
    "events": [
      "Dia Pan-Americano",
      "Dia Mundial do Café"
    ],
    "name": "Dia Pan-Americano · Dia Mundial do Café",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-15",
    "monthDay": "04-15",
    "events": [
      "Dia Mundial do Desenhista",
      "Dia Nacional da Conservação do Solo",
      "Dia do Desarmamento Infantil",
      "Dia Mundial da Arte"
    ],
    "name": "Dia Mundial do Desenhista · Dia Nacional da Conservação do Solo · Dia do Desarmamento Infantil · Dia Mundial da Arte",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-16",
    "monthDay": "04-16",
    "events": [
      "Dia Mundial da Voz"
    ],
    "name": "Dia Mundial da Voz",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-17",
    "monthDay": "04-17",
    "events": [
      "Dia Mundial da Hemofilia",
      "Dia Nacional de Luta pela Reforma Agrária",
      "Dia Nacional da Botânica"
    ],
    "name": "Dia Mundial da Hemofilia · Dia Nacional de Luta pela Reforma Agrária · Dia Nacional da Botânica",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-18",
    "monthDay": "04-18",
    "events": [
      "Dia de Monteiro Lobato",
      "Dia do Amigo",
      "Dia Nacional do Livro Infantil"
    ],
    "name": "Dia de Monteiro Lobato · Dia do Amigo · Dia Nacional do Livro Infantil",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-19",
    "monthDay": "04-19",
    "events": [
      "Dia do Índio",
      "Dia do Exército Brasileiro",
      "Dia de Santo Expedito"
    ],
    "name": "Dia do Índio · Dia do Exército Brasileiro · Dia de Santo Expedito",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-20",
    "monthDay": "04-20",
    "events": [
      "Dia do Diplomata",
      "Dia do Disco"
    ],
    "name": "Dia do Diplomata · Dia do Disco",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-21",
    "monthDay": "04-21",
    "events": [
      "Dia do Metalúrgico",
      "Dia da Latinidade",
      "Dia da Polícia Civil",
      "Dia da Polícia Militar",
      "Dia do Têxtil",
      "Aniversário de Brasília",
      "Dia Mundial da Criatividade e Inovação"
    ],
    "name": "Dia do Metalúrgico · Dia da Latinidade · Dia da Polícia Civil · Dia da Polícia Militar · Dia do Têxtil · Aniversário de Brasília · Dia Mundial da Criatividade e Inovação",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-22",
    "monthDay": "04-22",
    "events": [
      "Descobrimento do Brasil",
      "Dia da Terra",
      "Dia da Comunidade Luso-Brasileira",
      "Dia da Aviação de Caça"
    ],
    "name": "Descobrimento do Brasil · Dia da Terra · Dia da Comunidade Luso-Brasileira · Dia da Aviação de Caça",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-23",
    "monthDay": "04-23",
    "events": [
      "Dia Mundial do Escoteiro",
      "Dia do Serralheiro",
      "Dia Mundial do Livro",
      "Dia do Torcedor Corinthiano",
      "Dia Nacional da Educação de Surdos",
      "Dia Nacional do Choro"
    ],
    "name": "Dia Mundial do Escoteiro · Dia do Serralheiro · Dia Mundial do Livro · Dia do Torcedor Corinthiano · Dia Nacional da Educação de Surdos · Dia Nacional do Choro",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-24",
    "monthDay": "04-24",
    "events": [
      "Dia do Penitenciário",
      "Dia do Agente de Viagem",
      "Dia do Boi",
      "Dia do Chimarrão",
      "Dia Internacional do Jovem Trabalhador",
      "Dia Internacional do Milho",
      "Dia do Samurai",
      "Dia Mundial de Combate à Meningite",
      "Dia Nacional da Família na Escola"
    ],
    "name": "Dia do Penitenciário · Dia do Agente de Viagem · Dia do Boi · Dia do Chimarrão · Dia Internacional do Jovem Trabalhador · Dia Internacional do Milho · Dia do Samurai · Dia Mundial de Combate à Meningite · Dia Nacional da Família na Escola",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-25",
    "monthDay": "04-25",
    "events": [
      "Dia da Contabilidade",
      "Dia Mundial da Luta contra a Malária"
    ],
    "name": "Dia da Contabilidade · Dia Mundial da Luta contra a Malária",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-26",
    "monthDay": "04-26",
    "events": [
      "Dia do Goleiro",
      "Dia de Prevenção e Combate à Hipertensão",
      "Dia Internacional de Lembrança do Desastre de Chernobyl",
      "Dia do Engraxate",
      "Dia do Juiz Trabalhista",
      "Dia Mundial da Propriedade Intelectual"
    ],
    "name": "Dia do Goleiro · Dia de Prevenção e Combate à Hipertensão · Dia Internacional de Lembrança do Desastre de Chernobyl · Dia do Engraxate · Dia do Juiz Trabalhista · Dia Mundial da Propriedade Intelectual",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-27",
    "monthDay": "04-27",
    "events": [
      "Dia da Empregada Doméstica",
      "Dia Mundial do Design Gráfico"
    ],
    "name": "Dia da Empregada Doméstica · Dia Mundial do Design Gráfico",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-28",
    "monthDay": "04-28",
    "events": [
      "Dia da Educação",
      "Dia da Sogra",
      "Dia Nacional da Caatinga",
      "Dia Nacional em Memória das Vítimas de Acidentes e Doenças do Trabalho",
      "Dia Mundial da Segurança e da Saúde no Trabalho"
    ],
    "name": "Dia da Educação · Dia da Sogra · Dia Nacional da Caatinga · Dia Nacional em Memória das Vítimas de Acidentes e Doenças do Trabalho · Dia Mundial da Segurança e da Saúde no Trabalho",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-29",
    "monthDay": "04-29",
    "events": [
      "Dia Internacional da Dança",
      "Dia de Santa Catarina de Sena",
      "Dia em Memória de todas as Vítimas de Armas Químicas"
    ],
    "name": "Dia Internacional da Dança · Dia de Santa Catarina de Sena · Dia em Memória de todas as Vítimas de Armas Químicas",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-04-30",
    "monthDay": "04-30",
    "events": [
      "Dia Nacional da Mulher",
      "Dia do Ferroviário"
    ],
    "name": "Dia Nacional da Mulher · Dia do Ferroviário",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-01",
    "monthDay": "05-01",
    "events": [
      "Dia da Literatura Brasileira"
    ],
    "name": "Dia da Literatura Brasileira",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-03",
    "monthDay": "05-03",
    "events": [
      "Dia Internacional da Liberdade de Imprensa",
      "Dia do Parlamento",
      "Dia Internacional do Sol",
      "Dia Nacional do Taquígrafo",
      "Dia do Sertanejo",
      "Dia Nacional do Ex-Combatente",
      "Dia do Pau-Brasil"
    ],
    "name": "Dia Internacional da Liberdade de Imprensa · Dia do Parlamento · Dia Internacional do Sol · Dia Nacional do Taquígrafo · Dia do Sertanejo · Dia Nacional do Ex-Combatente · Dia do Pau-Brasil",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-04",
    "monthDay": "05-04",
    "events": [
      "Dia de Star Wars"
    ],
    "name": "Dia de Star Wars",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-05",
    "monthDay": "05-05",
    "events": [
      "Dia da Língua Portuguesa",
      "Dia Nacional do Líder Comunitário",
      "Dia Nacional das Comunicações",
      "Dia Nacional do Expedicionário",
      "Dia do Marechal Rondon",
      "Dia Nacional sobre o Uso Racional de Medicamentos",
      "Dia Mundial de Higienização das Mãos",
      "Dia Mundial de Combate à Asma"
    ],
    "name": "Dia da Língua Portuguesa · Dia Nacional do Líder Comunitário · Dia Nacional das Comunicações · Dia Nacional do Expedicionário · Dia do Marechal Rondon · Dia Nacional sobre o Uso Racional de Medicamentos · Dia Mundial de Higienização das Mãos · Dia Mundial de Combate à Asma",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-06",
    "monthDay": "05-06",
    "events": [
      "Dia da Matemática",
      "Dia do Cartógrafo",
      "Dia da Coragem"
    ],
    "name": "Dia da Matemática · Dia do Cartógrafo · Dia da Coragem",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-08",
    "monthDay": "05-08",
    "events": [
      "Dia Nacional do Turismo",
      "Dia do Profissional de Marketing",
      "Dia do Artista Plástico",
      "Dia da Vitória",
      "Dia Internacional da Cruz Vermelha",
      "Dia da Talassemia",
      "Dia Nacional das Hemoglobinopatias"
    ],
    "name": "Dia Nacional do Turismo · Dia do Profissional de Marketing · Dia do Artista Plástico · Dia da Vitória · Dia Internacional da Cruz Vermelha · Dia da Talassemia · Dia Nacional das Hemoglobinopatias",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-09",
    "monthDay": "05-09",
    "events": [
      "Dia da Europa",
      "Dia do Oftalmologista",
      "Dia do Silêncio"
    ],
    "name": "Dia da Europa · Dia do Oftalmologista · Dia do Silêncio",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-10",
    "monthDay": "05-10",
    "events": [
      "Dia do Guia de Turismo",
      "Dia da Cozinheira",
      "Dia da Cavalaria",
      "Dia do Campo",
      "Dia Internacional de Atenção à Pessoa com Lúpus",
      "Dia do Aniversário do Buda Shakyamuni"
    ],
    "name": "Dia do Guia de Turismo · Dia da Cozinheira · Dia da Cavalaria · Dia do Campo · Dia Internacional de Atenção à Pessoa com Lúpus · Dia do Aniversário do Buda Shakyamuni",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-11",
    "monthDay": "05-11",
    "events": [
      "Dia Nacional do Reggae"
    ],
    "name": "Dia Nacional do Reggae",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-12",
    "monthDay": "05-12",
    "events": [
      "Dia Internacional da Enfermagem e do Enfermeiro",
      "Dia do Engenheiro Militar"
    ],
    "name": "Dia Internacional da Enfermagem e do Enfermeiro · Dia do Engenheiro Militar",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-13",
    "monthDay": "05-13",
    "events": [
      "Dia do Automóvel",
      "Abolição da Escravatura",
      "Dia do Zootecnista",
      "Dia da Fraternidade",
      "Dia Nacional do Chefe de Cozinha",
      "Dia de Nossa Senhora de Fátima"
    ],
    "name": "Dia do Automóvel · Abolição da Escravatura · Dia do Zootecnista · Dia da Fraternidade · Dia Nacional do Chefe de Cozinha · Dia de Nossa Senhora de Fátima",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-14",
    "monthDay": "05-14",
    "events": [
      "Dia Continental do Seguro"
    ],
    "name": "Dia Continental do Seguro",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-15",
    "monthDay": "05-15",
    "events": [
      "Dia do Gerente Bancário",
      "Dia do Assistente Social",
      "Dia Internacional da Família",
      "Dia Nacional do Controle das Infecções Hospitalares"
    ],
    "name": "Dia do Gerente Bancário · Dia do Assistente Social · Dia Internacional da Família · Dia Nacional do Controle das Infecções Hospitalares",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-16",
    "monthDay": "05-16",
    "events": [
      "Dia do Gari"
    ],
    "name": "Dia do Gari",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-17",
    "monthDay": "05-17",
    "events": [
      "Dia Mundial das Telecomunicações e da Sociedade da Informação",
      "Dia Internacional Contra a Homofobia"
    ],
    "name": "Dia Mundial das Telecomunicações e da Sociedade da Informação · Dia Internacional Contra a Homofobia",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-18",
    "monthDay": "05-18",
    "events": [
      "Dia dos Vidraceiros",
      "Dia Internacional dos Museus",
      "Dia Nacional do Cocktail",
      "Dia Nacional de Combate ao Abuso e à Exploração Sexual Infantil"
    ],
    "name": "Dia dos Vidraceiros · Dia Internacional dos Museus · Dia Nacional do Cocktail · Dia Nacional de Combate ao Abuso e à Exploração Sexual Infantil",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-19",
    "monthDay": "05-19",
    "events": [
      "Dia do Físico",
      "Dia do Defensor Público",
      "Dia do Estudante de Direito",
      "Dia de São Crispim de Viterbo",
      "Dia Nacional de Doação de Leite Humano"
    ],
    "name": "Dia do Físico · Dia do Defensor Público · Dia do Estudante de Direito · Dia de São Crispim de Viterbo · Dia Nacional de Doação de Leite Humano",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-20",
    "monthDay": "05-20",
    "events": [
      "Dia do Pedagogo",
      "Dia Nacional do Técnico e Auxiliar de Enfermagem",
      "Dia Mundial das Abelhas",
      "Dia Nacional do Medicamento Genérico",
      "Aniversário de Palmas",
      "Dia do Comissário de Menores"
    ],
    "name": "Dia do Pedagogo · Dia Nacional do Técnico e Auxiliar de Enfermagem · Dia Mundial das Abelhas · Dia Nacional do Medicamento Genérico · Aniversário de Palmas · Dia do Comissário de Menores",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-21",
    "monthDay": "05-21",
    "events": [
      "Dia da Língua Nacional",
      "Dia do Afilhado",
      "Dia Mundial da Diversidade Cultural para o Diálogo e o Desenvolvimento"
    ],
    "name": "Dia da Língua Nacional · Dia do Afilhado · Dia Mundial da Diversidade Cultural para o Diálogo e o Desenvolvimento",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-22",
    "monthDay": "05-22",
    "events": [
      "Dia do Apicultor",
      "Dia Internacional da Biodiversidade",
      "Dia do Abraço"
    ],
    "name": "Dia do Apicultor · Dia Internacional da Biodiversidade · Dia do Abraço",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-23",
    "monthDay": "05-23",
    "events": [
      "Dia da Tartaruga",
      "Dia da Juventude Constitucionalista"
    ],
    "name": "Dia da Tartaruga · Dia da Juventude Constitucionalista",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-24",
    "monthDay": "05-24",
    "events": [
      "Dia da Infantaria",
      "Dia do Datilógrafo",
      "Dia do Telegrafista",
      "Dia do Vestibulando",
      "Dia do Detento",
      "Dia Nacional do Café",
      "Dia Nacional do Calcário Agrícola",
      "Dia Nacional do Cigano"
    ],
    "name": "Dia da Infantaria · Dia do Datilógrafo · Dia do Telegrafista · Dia do Vestibulando · Dia do Detento · Dia Nacional do Café · Dia Nacional do Calcário Agrícola · Dia Nacional do Cigano",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-25",
    "monthDay": "05-25",
    "events": [
      "Dia da Indústria",
      "Dia do Massagista",
      "Dia da Toalha",
      "Dia Nacional da Adoção",
      "Dia do Trabalhador Rural",
      "Dia Internacional do Sapateado",
      "Dia Internacional das Crianças Desaparecidas",
      "Dia do Orgulho Geek",
      "Dia da Costureira",
      "Dia Nacional do Respeito ao Contribuinte",
      "Dia Internacional da Tireoide"
    ],
    "name": "Dia da Indústria · Dia do Massagista · Dia da Toalha · Dia Nacional da Adoção · Dia do Trabalhador Rural · Dia Internacional do Sapateado · Dia Internacional das Crianças Desaparecidas · Dia do Orgulho Geek · Dia da Costureira · Dia Nacional do Respeito ao Contribuinte · Dia Internacional da Tireoide",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-26",
    "monthDay": "05-26",
    "events": [
      "Dia Nacional de Combate ao Glaucoma",
      "Dia do Revendedor Lotérico"
    ],
    "name": "Dia Nacional de Combate ao Glaucoma · Dia do Revendedor Lotérico",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-27",
    "monthDay": "05-27",
    "events": [
      "Dia do Desafio",
      "Dia Nacional da Mata Atlântica",
      "Dia do Profissional Liberal",
      "Dia do Serviço de Saúde do Exército"
    ],
    "name": "Dia do Desafio · Dia Nacional da Mata Atlântica · Dia do Profissional Liberal · Dia do Serviço de Saúde do Exército",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-28",
    "monthDay": "05-28",
    "events": [
      "Dia do Ceramista",
      "Dia Nacional de Luta pela Redução da Mortalidade Materna",
      "Dia Mundial dos Meios de Comunicação",
      "Dia de São Germano de Paris",
      "Dia do Hambúrguer"
    ],
    "name": "Dia do Ceramista · Dia Nacional de Luta pela Redução da Mortalidade Materna · Dia Mundial dos Meios de Comunicação · Dia de São Germano de Paris · Dia do Hambúrguer",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-29",
    "monthDay": "05-29",
    "events": [
      "Dia do Estatístico",
      "Dia do Geógrafo",
      "Dia Mundial da Energia",
      "Dia Internacional dos Soldados da Paz das Nações Unidas",
      "Dia de São Maximino",
      "Dia Mundial da Saúde Digestiva",
      "Dia do Ibgeano"
    ],
    "name": "Dia do Estatístico · Dia do Geógrafo · Dia Mundial da Energia · Dia Internacional dos Soldados da Paz das Nações Unidas · Dia de São Maximino · Dia Mundial da Saúde Digestiva · Dia do Ibgeano",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-30",
    "monthDay": "05-30",
    "events": [
      "Dia do Geólogo",
      "Dia do Decorador",
      "Dia da Santa Joana d'Arc",
      "São Fernando"
    ],
    "name": "Dia do Geólogo · Dia do Decorador · Dia da Santa Joana d'Arc · São Fernando",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-05-31",
    "monthDay": "05-31",
    "events": [
      "Dia do Comissário de Bordo",
      "Dia do Espírito Santo",
      "Dia Mundial Sem Tabaco",
      "Dia da Aeromoça",
      "Dia do Aeroporto"
    ],
    "name": "Dia do Comissário de Bordo · Dia do Espírito Santo · Dia Mundial Sem Tabaco · Dia da Aeromoça · Dia do Aeroporto",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-01",
    "monthDay": "06-01",
    "events": [
      "Dia da Imprensa",
      "Dia de São Justino"
    ],
    "name": "Dia da Imprensa · Dia de São Justino",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-03",
    "monthDay": "06-03",
    "events": [
      "Dia Internacional do Administrador de Pessoal e da Comunidade Social",
      "Dia da Conscientização Contra a Obesidade Mórbida Infantil",
      "Dia Mundial da Bicicleta",
      "Dia Nacional da Educação Ambiental"
    ],
    "name": "Dia Internacional do Administrador de Pessoal e da Comunidade Social · Dia da Conscientização Contra a Obesidade Mórbida Infantil · Dia Mundial da Bicicleta · Dia Nacional da Educação Ambiental",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-04",
    "monthDay": "06-04",
    "events": [
      "Dia de Santa Clotilde",
      "Dia Internacional das Crianças Inocentes Vítimas de Agressão"
    ],
    "name": "Dia de Santa Clotilde · Dia Internacional das Crianças Inocentes Vítimas de Agressão",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-05",
    "monthDay": "06-05",
    "events": [
      "Dia da Ecologia",
      "Dia Mundial do Meio Ambiente",
      "Dia Nacional da Reciclagem",
      "Dia de São Bonifácio",
      "Dia Internacional de Luta contra a Pesca Ilegal, Não Declarada e Não Regulamentada"
    ],
    "name": "Dia da Ecologia · Dia Mundial do Meio Ambiente · Dia Nacional da Reciclagem · Dia de São Bonifácio · Dia Internacional de Luta contra a Pesca Ilegal, Não Declarada e Não Regulamentada",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-06",
    "monthDay": "06-06",
    "events": [
      "Dia de São Norberto",
      "Dia Nacional de Luta contra Queimaduras",
      "Dia Nacional do Teste do Pezinho"
    ],
    "name": "Dia de São Norberto · Dia Nacional de Luta contra Queimaduras · Dia Nacional do Teste do Pezinho",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-07",
    "monthDay": "06-07",
    "events": [
      "Dia da Liberdade de Imprensa"
    ],
    "name": "Dia da Liberdade de Imprensa",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-08",
    "monthDay": "06-08",
    "events": [
      "Dia do Oceanógrafo",
      "Dia do Citricultor",
      "Dia Mundial dos Oceanos",
      "Dia de São Medardo"
    ],
    "name": "Dia do Oceanógrafo · Dia do Citricultor · Dia Mundial dos Oceanos · Dia de São Medardo",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-09",
    "monthDay": "06-09",
    "events": [
      "Dia do Porteiro",
      "Dia do Tenista",
      "Dia Nacional de Anchieta",
      "Dia Internacional dos Arquivos"
    ],
    "name": "Dia do Porteiro · Dia do Tenista · Dia Nacional de Anchieta · Dia Internacional dos Arquivos",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-10",
    "monthDay": "06-10",
    "events": [
      "Dia da Artilharia"
    ],
    "name": "Dia da Artilharia",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-11",
    "monthDay": "06-11",
    "events": [
      "Dia da Marinha Brasileira",
      "Dia do Educador Sanitário",
      "Dia de São Barnabé"
    ],
    "name": "Dia da Marinha Brasileira · Dia do Educador Sanitário · Dia de São Barnabé",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-12",
    "monthDay": "06-12",
    "events": [
      "Dia dos Namorados",
      "Dia do Correio Aéreo Nacional",
      "Dia Mundial de Combate ao Trabalho Infantil",
      "Dia de São Gaspar de Búfalo",
      "Dia do Enxadrista"
    ],
    "name": "Dia dos Namorados · Dia do Correio Aéreo Nacional · Dia Mundial de Combate ao Trabalho Infantil · Dia de São Gaspar de Búfalo · Dia do Enxadrista",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-13",
    "monthDay": "06-13",
    "events": [
      "Dia de Santo Antônio",
      "Dia do Turista",
      "Dia Internacional de Conscientização sobre o Albinismo"
    ],
    "name": "Dia de Santo Antônio · Dia do Turista · Dia Internacional de Conscientização sobre o Albinismo",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-14",
    "monthDay": "06-14",
    "events": [
      "Dia Mundial do Doador de Sangue",
      "Dia da Manicure",
      "Dia do Solista",
      "Dia do Pastor Evangélico",
      "Dia Universal de Deus"
    ],
    "name": "Dia Mundial do Doador de Sangue · Dia da Manicure · Dia do Solista · Dia do Pastor Evangélico · Dia Universal de Deus",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-15",
    "monthDay": "06-15",
    "events": [
      "Dia Mundial de Conscientização da Violência contra a Pessoa Idosa"
    ],
    "name": "Dia Mundial de Conscientização da Violência contra a Pessoa Idosa",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-16",
    "monthDay": "06-16",
    "events": [
      "Dia de São Francisco Régis"
    ],
    "name": "Dia de São Francisco Régis",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-17",
    "monthDay": "06-17",
    "events": [
      "Dia do Funcionário Público Aposentado",
      "Dia Mundial de Combate à Desertificação"
    ],
    "name": "Dia do Funcionário Público Aposentado · Dia Mundial de Combate à Desertificação",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-18",
    "monthDay": "06-18",
    "events": [
      "Dia do Químico",
      "Dia da Imigração Japonesa",
      "Dia da Gastronomia Sustentável"
    ],
    "name": "Dia do Químico · Dia da Imigração Japonesa · Dia da Gastronomia Sustentável",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-19",
    "monthDay": "06-19",
    "events": [
      "Dia do Cinema Brasileiro",
      "Dia do Migrante",
      "Dia de São Romualdo",
      "Dia Internacional para Eliminação da Violência Sexual em Conflito",
      "Dia Mundial de Conscientização sobre a Doença Falciforme",
      "Dia Nacional do Luto"
    ],
    "name": "Dia do Cinema Brasileiro · Dia do Migrante · Dia de São Romualdo · Dia Internacional para Eliminação da Violência Sexual em Conflito · Dia Mundial de Conscientização sobre a Doença Falciforme · Dia Nacional do Luto",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-20",
    "monthDay": "06-20",
    "events": [
      "Dia do Revendedor",
      "Dia do Vigilante",
      "Dia do Refugiado"
    ],
    "name": "Dia do Revendedor · Dia do Vigilante · Dia do Refugiado",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-21",
    "monthDay": "06-21",
    "events": [
      "Dia do Profissional de Mídia",
      "Dia do Aperto de Mão",
      "Dia Mundial do Skate",
      "Dia do Intelectual",
      "Dia de São Luís Gonzaga",
      "Dia Internacional do Yoga",
      "Dia Nacional de Controle da Asma"
    ],
    "name": "Dia do Profissional de Mídia · Dia do Aperto de Mão · Dia Mundial do Skate · Dia do Intelectual · Dia de São Luís Gonzaga · Dia Internacional do Yoga · Dia Nacional de Controle da Asma",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-22",
    "monthDay": "06-22",
    "events": [
      "Dia do Orquidófilo",
      "Dia do Aeroviário",
      "Dia do Economiário"
    ],
    "name": "Dia do Orquidófilo · Dia do Aeroviário · Dia do Economiário",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-23",
    "monthDay": "06-23",
    "events": [
      "Dia do Atleta Olímpico",
      "Dia do Lavrador",
      "Dia de São José Cafasso",
      "Dia das Nações Unidas para o Serviço Público",
      "Dia Internacional das Viúvas",
      "Dia Nacional do Agente Marítimo"
    ],
    "name": "Dia do Atleta Olímpico · Dia do Lavrador · Dia de São José Cafasso · Dia das Nações Unidas para o Serviço Público · Dia Internacional das Viúvas · Dia Nacional do Agente Marítimo",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-24",
    "monthDay": "06-24",
    "events": [
      "Dia de São João",
      "Dia do Disco Voador",
      "Dia do Observador Aéreo",
      "Dia do Caboclo",
      "Dia Nacional da Araucária",
      "Dia da Indústria Gráfica",
      "Dia Internacional do Leite",
      "Dia da Comunidade Britânica"
    ],
    "name": "Dia de São João · Dia do Disco Voador · Dia do Observador Aéreo · Dia do Caboclo · Dia Nacional da Araucária · Dia da Indústria Gráfica · Dia Internacional do Leite · Dia da Comunidade Britânica",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-25",
    "monthDay": "06-25",
    "events": [
      "Dia do Cotonete",
      "Dia do Imigrante"
    ],
    "name": "Dia do Cotonete · Dia do Imigrante",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-26",
    "monthDay": "06-26",
    "events": [
      "Dia Internacional contra o Abuso e Tráfico Ilícito de Drogas",
      "Dia Internacional de Apoio às Vítimas de Tortura"
    ],
    "name": "Dia Internacional contra o Abuso e Tráfico Ilícito de Drogas · Dia Internacional de Apoio às Vítimas de Tortura",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-27",
    "monthDay": "06-27",
    "events": [
      "Dia Nacional do Vôlei",
      "Dia Nacional do Progresso",
      "Dia de Nossa Senhora do Perpétuo Socorro",
      "Dia Nacional do Técnico em Nutrição e Dietética",
      "Dia Nacional do Quadrilheiro Junino"
    ],
    "name": "Dia Nacional do Vôlei · Dia Nacional do Progresso · Dia de Nossa Senhora do Perpétuo Socorro · Dia Nacional do Técnico em Nutrição e Dietética · Dia Nacional do Quadrilheiro Junino",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-28",
    "monthDay": "06-28",
    "events": [
      "Dia Internacional do Orgulho Gay",
      "Dia de Santo Irineu"
    ],
    "name": "Dia Internacional do Orgulho Gay · Dia de Santo Irineu",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-29",
    "monthDay": "06-29",
    "events": [
      "Dia de São Pedro e São Paulo",
      "Dia do Papa",
      "Dia do Pescador",
      "Dia do Dublador",
      "Dia do Telefonista",
      "Dia do Pescador Amador",
      "Dia Nacional da Aviação de Segurança Pública do Brasil"
    ],
    "name": "Dia de São Pedro e São Paulo · Dia do Papa · Dia do Pescador · Dia do Dublador · Dia do Telefonista · Dia do Pescador Amador · Dia Nacional da Aviação de Segurança Pública do Brasil",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-06-30",
    "monthDay": "06-30",
    "events": [
      "Dia do Caminhoneiro",
      "Dia da Mídia Social",
      "Dia Nacional do Bumba Meu Boi",
      "Dia Nacional do Fiscal Federal Agropecuário"
    ],
    "name": "Dia do Caminhoneiro · Dia da Mídia Social · Dia Nacional do Bumba Meu Boi · Dia Nacional do Fiscal Federal Agropecuário",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-01",
    "monthDay": "07-01",
    "events": [
      "Dia de Santo Aarão",
      "Dia Mundial da Arquitetura"
    ],
    "name": "Dia de Santo Aarão · Dia Mundial da Arquitetura",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-02",
    "monthDay": "07-02",
    "events": [
      "Dia do Hospital",
      "Dia do Bombeiro Brasileiro"
    ],
    "name": "Dia do Hospital · Dia do Bombeiro Brasileiro",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-03",
    "monthDay": "07-03",
    "events": [
      "Dia de São Tomé"
    ],
    "name": "Dia de São Tomé",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-04",
    "monthDay": "07-04",
    "events": [
      "Dia de Santa Isabel",
      "Dia da Independência dos Estados Unidos",
      "Dia Internacional do Cooperativismo"
    ],
    "name": "Dia de Santa Isabel · Dia da Independência dos Estados Unidos · Dia Internacional do Cooperativismo",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-06",
    "monthDay": "07-06",
    "events": [
      "Dia da Criação do IBGE",
      "Dia de Santa Maria Goretti"
    ],
    "name": "Dia da Criação do IBGE · Dia de Santa Maria Goretti",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-07",
    "monthDay": "07-07",
    "events": [
      "Dia Mundial do Chocolate"
    ],
    "name": "Dia Mundial do Chocolate",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-08",
    "monthDay": "07-08",
    "events": [
      "Dia do Panificador",
      "Dia Nacional da Ciência",
      "Aniversário de Ouro Preto"
    ],
    "name": "Dia do Panificador · Dia Nacional da Ciência · Aniversário de Ouro Preto",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-09",
    "monthDay": "07-09",
    "events": [
      "Dia da Revolução Constitucionalista",
      "Aniversário de Boa Vista"
    ],
    "name": "Dia da Revolução Constitucionalista · Aniversário de Boa Vista",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-10",
    "monthDay": "07-10",
    "events": [
      "Dia da Pizza",
      "Dia do Engenheiro de Minas",
      "Dia Mundial da Lei"
    ],
    "name": "Dia da Pizza · Dia do Engenheiro de Minas · Dia Mundial da Lei",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-11",
    "monthDay": "07-11",
    "events": [
      "Dia Mundial da População"
    ],
    "name": "Dia Mundial da População",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-12",
    "monthDay": "07-12",
    "events": [
      "Dia do Engenheiro Florestal"
    ],
    "name": "Dia do Engenheiro Florestal",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-13",
    "monthDay": "07-13",
    "events": [
      "Dia do Cantor",
      "Dia Mundial do Rock",
      "Dia do Engenheiro de Saneamento",
      "Dia dos Compositores e Cantores Sertanejos"
    ],
    "name": "Dia do Cantor · Dia Mundial do Rock · Dia do Engenheiro de Saneamento · Dia dos Compositores e Cantores Sertanejos",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-14",
    "monthDay": "07-14",
    "events": [
      "Dia do Propagandista de Laboratório",
      "Dia da Liberdade de Pensamento",
      "Dia de São Camilo"
    ],
    "name": "Dia do Propagandista de Laboratório · Dia da Liberdade de Pensamento · Dia de São Camilo",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-15",
    "monthDay": "07-15",
    "events": [
      "Dia do Homem",
      "Dia Nacional dos Clubes",
      "Dia Nacional do Pecuarista",
      "Dia Mundial das Habilidades dos Jovens"
    ],
    "name": "Dia do Homem · Dia Nacional dos Clubes · Dia Nacional do Pecuarista · Dia Mundial das Habilidades dos Jovens",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-16",
    "monthDay": "07-16",
    "events": [
      "Dia do Comerciante",
      "Dia de Nossa Senhora do Carmo"
    ],
    "name": "Dia do Comerciante · Dia de Nossa Senhora do Carmo",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-17",
    "monthDay": "07-17",
    "events": [
      "Dia de Proteção às Florestas"
    ],
    "name": "Dia de Proteção às Florestas",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-18",
    "monthDay": "07-18",
    "events": [
      "Dia Internacional de Nelson Mandela",
      "Dia de São Francisco Solano",
      "Dia do Trovador"
    ],
    "name": "Dia Internacional de Nelson Mandela · Dia de São Francisco Solano · Dia do Trovador",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-19",
    "monthDay": "07-19",
    "events": [
      "Dia da Caridade",
      "Dia Nacional do Futebol",
      "Dia de São Símaco"
    ],
    "name": "Dia da Caridade · Dia Nacional do Futebol · Dia de São Símaco",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-20",
    "monthDay": "07-20",
    "events": [
      "Dia do Amigo e Internacional da Amizade",
      "Dia da 1ª Viagem à Lua",
      "Dia Nacional do Biscoito"
    ],
    "name": "Dia do Amigo e Internacional da Amizade · Dia da 1ª Viagem à Lua · Dia Nacional do Biscoito",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-21",
    "monthDay": "07-21",
    "events": [
      "Dia Nacional do Garimpeiro"
    ],
    "name": "Dia Nacional do Garimpeiro",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-22",
    "monthDay": "07-22",
    "events": [
      "Dia de Santa Maria Madalena"
    ],
    "name": "Dia de Santa Maria Madalena",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-23",
    "monthDay": "07-23",
    "events": [
      "Dia do Guarda Rodoviário",
      "Dia de Santa Brígida"
    ],
    "name": "Dia do Guarda Rodoviário · Dia de Santa Brígida",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-24",
    "monthDay": "07-24",
    "events": [
      "Dia de São Charbel Makhlouf",
      "Dia Nacional do Suinocultor"
    ],
    "name": "Dia de São Charbel Makhlouf · Dia Nacional do Suinocultor",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-25",
    "monthDay": "07-25",
    "events": [
      "Dia de São Cristóvão",
      "Dia do Escritor",
      "Dia do Colono",
      "Dia do Motorista",
      "Dia de São Tiago Maior",
      "Dia da Mulher Negra Latina e Caribenha"
    ],
    "name": "Dia de São Cristóvão · Dia do Escritor · Dia do Colono · Dia do Motorista · Dia de São Tiago Maior · Dia da Mulher Negra Latina e Caribenha",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-26",
    "monthDay": "07-26",
    "events": [
      "Dia da Vovó",
      "Dia dos Avós",
      "Dia Nacional do Arqueólogo"
    ],
    "name": "Dia da Vovó · Dia dos Avós · Dia Nacional do Arqueólogo",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-27",
    "monthDay": "07-27",
    "events": [
      "Dia do Motociclista",
      "Dia de São Pantaleão de Nicomédia",
      "Dia do Pediatra",
      "Dia Nacional da Prevenção de Acidentes do Trabalho"
    ],
    "name": "Dia do Motociclista · Dia de São Pantaleão de Nicomédia · Dia do Pediatra · Dia Nacional da Prevenção de Acidentes do Trabalho",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-28",
    "monthDay": "07-28",
    "events": [
      "Dia do Agricultor",
      "Dia Mundial de Luta Contra as Hepatites Virais"
    ],
    "name": "Dia do Agricultor · Dia Mundial de Luta Contra as Hepatites Virais",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-29",
    "monthDay": "07-29",
    "events": [
      "Dia de Santa Marta"
    ],
    "name": "Dia de Santa Marta",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-30",
    "monthDay": "07-30",
    "events": [
      "Dia Internacional da Amizade",
      "São Pedro Crisólogo",
      "Dia Mundial contra o Tráfico de Pessoas"
    ],
    "name": "Dia Internacional da Amizade · São Pedro Crisólogo · Dia Mundial contra o Tráfico de Pessoas",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-07-31",
    "monthDay": "07-31",
    "events": [
      "Dia do Orgasmo",
      "Dia de Santo Inácio de Loyola"
    ],
    "name": "Dia do Orgasmo · Dia de Santo Inácio de Loyola",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-01",
    "monthDay": "08-01",
    "events": [
      "Dia Nacional do Selo",
      "Dia Nacional dos Portadores de Vitiligo",
      "Dia do Cerealista",
      "Dia Mundial da Amamentação"
    ],
    "name": "Dia Nacional do Selo · Dia Nacional dos Portadores de Vitiligo · Dia do Cerealista · Dia Mundial da Amamentação",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-02",
    "monthDay": "08-02",
    "events": [
      "Dia de Santo Eusébio de Vercelli"
    ],
    "name": "Dia de Santo Eusébio de Vercelli",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-03",
    "monthDay": "08-03",
    "events": [
      "Dia do Capoeirista",
      "Dia do Tintureiro",
      "Dia de Santa Lídia"
    ],
    "name": "Dia do Capoeirista · Dia do Tintureiro · Dia de Santa Lídia",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-04",
    "monthDay": "08-04",
    "events": [
      "Dia do Padre (Sacerdote)",
      "Dia de São João Maria Vianney"
    ],
    "name": "Dia do Padre (Sacerdote) · Dia de São João Maria Vianney",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-05",
    "monthDay": "08-05",
    "events": [
      "Dia Nacional da Saúde",
      "Dia de Nossa Senhora das Neves",
      "Dia de Santo Osvaldo de Nortúmbria",
      "Aniversário de João Pessoa"
    ],
    "name": "Dia Nacional da Saúde · Dia de Nossa Senhora das Neves · Dia de Santo Osvaldo de Nortúmbria · Aniversário de João Pessoa",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-06",
    "monthDay": "08-06",
    "events": [
      "Dia de São Salvador do Mundo",
      "Dia Nacional dos Profissionais da Educação"
    ],
    "name": "Dia de São Salvador do Mundo · Dia Nacional dos Profissionais da Educação",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-07",
    "monthDay": "08-07",
    "events": [
      "Dia de São Caetano"
    ],
    "name": "Dia de São Caetano",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-08",
    "monthDay": "08-08",
    "events": [
      "Dia de São Domingos de Gusmão",
      "Dia Nacional de Combate ao Colesterol"
    ],
    "name": "Dia de São Domingos de Gusmão · Dia Nacional de Combate ao Colesterol",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-09",
    "monthDay": "08-09",
    "events": [
      "Dia Internacional dos Povos Indígenas",
      "Dia Nacional da Equoterapia"
    ],
    "name": "Dia Internacional dos Povos Indígenas · Dia Nacional da Equoterapia",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-10",
    "monthDay": "08-10",
    "events": [
      "Dia de São Lourenço"
    ],
    "name": "Dia de São Lourenço",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-11",
    "monthDay": "08-11",
    "events": [
      "Dia da Televisão",
      "Dia do Advogado",
      "Dia Internacional da Logosofia",
      "Dia do Estudante",
      "Dia do Garçom",
      "Dia de Santa Clara de Assis",
      "Dia do Magistrado"
    ],
    "name": "Dia da Televisão · Dia do Advogado · Dia Internacional da Logosofia · Dia do Estudante · Dia do Garçom · Dia de Santa Clara de Assis · Dia do Magistrado",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-12",
    "monthDay": "08-12",
    "events": [
      "Dia Internacional da Juventude",
      "Dia Nacional das Artes",
      "Dia Nacional dos Direitos Humanos"
    ],
    "name": "Dia Internacional da Juventude · Dia Nacional das Artes · Dia Nacional dos Direitos Humanos",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-13",
    "monthDay": "08-13",
    "events": [
      "Dia do Economista",
      "Dia do Canhoto",
      "Dia de São Ponciano e Santo Hipólito"
    ],
    "name": "Dia do Economista · Dia do Canhoto · Dia de São Ponciano e Santo Hipólito",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-14",
    "monthDay": "08-14",
    "events": [
      "Dia do Cardiologista",
      "Dia de São Maximiliano",
      "Dia da Unidade Humana"
    ],
    "name": "Dia do Cardiologista · Dia de São Maximiliano · Dia da Unidade Humana",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-15",
    "monthDay": "08-15",
    "events": [
      "Dia da Informática",
      "Dia dos Solteiros",
      "Dia de São Tarcísio",
      "Dia Nacional das Santas Casas de Misericórdia",
      "Dia da Assunção de Nossa Senhora"
    ],
    "name": "Dia da Informática · Dia dos Solteiros · Dia de São Tarcísio · Dia Nacional das Santas Casas de Misericórdia · Dia da Assunção de Nossa Senhora",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-16",
    "monthDay": "08-16",
    "events": [
      "Dia do Filósofo",
      "Dia de São Roque",
      "Aniversário de Teresina"
    ],
    "name": "Dia do Filósofo · Dia de São Roque · Aniversário de Teresina",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-17",
    "monthDay": "08-17",
    "events": [
      "Dia de São Jacinto",
      "Dia do Patrimônio Histórico"
    ],
    "name": "Dia de São Jacinto · Dia do Patrimônio Histórico",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-18",
    "monthDay": "08-18",
    "events": [
      "Dia de Santa Helena",
      "Dia Nacional do Campo Limpo"
    ],
    "name": "Dia de Santa Helena · Dia Nacional do Campo Limpo",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-19",
    "monthDay": "08-19",
    "events": [
      "Dia Mundial da Fotografia",
      "Dia do Artista de Teatro",
      "Dia do Historiador",
      "Dia de São João Eudes",
      "Dia Mundial Humanitário",
      "Dia da Integração Jurídica Latino-Americana",
      "Dia Nacional da Aviação Agrícola"
    ],
    "name": "Dia Mundial da Fotografia · Dia do Artista de Teatro · Dia do Historiador · Dia de São João Eudes · Dia Mundial Humanitário · Dia da Integração Jurídica Latino-Americana · Dia Nacional da Aviação Agrícola",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-20",
    "monthDay": "08-20",
    "events": [
      "Dia do Maçom",
      "Dia de São Bernardo"
    ],
    "name": "Dia do Maçom · Dia de São Bernardo",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-21",
    "monthDay": "08-21",
    "events": [
      "Dia de São Pio X"
    ],
    "name": "Dia de São Pio X",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-22",
    "monthDay": "08-22",
    "events": [
      "Dia do Folclore",
      "Dia de Nossa Senhora Rainha",
      "Dia do Supervisor Escolar"
    ],
    "name": "Dia do Folclore · Dia de Nossa Senhora Rainha · Dia do Supervisor Escolar",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-23",
    "monthDay": "08-23",
    "events": [
      "Dia de Santa Rosa de Lima",
      "Dia Internacional para Relembrar o Tráfico de Escravos e sua Abolição"
    ],
    "name": "Dia de Santa Rosa de Lima · Dia Internacional para Relembrar o Tráfico de Escravos e sua Abolição",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-24",
    "monthDay": "08-24",
    "events": [
      "Dia de São Bartolomeu",
      "Dia Nacional da Comunidade Ucraniana"
    ],
    "name": "Dia de São Bartolomeu · Dia Nacional da Comunidade Ucraniana",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-25",
    "monthDay": "08-25",
    "events": [
      "Dia do Feirante",
      "Dia do Soldado",
      "Dia Nacional da Educação Infantil",
      "Dia da Legalidade"
    ],
    "name": "Dia do Feirante · Dia do Soldado · Dia Nacional da Educação Infantil · Dia da Legalidade",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-26",
    "monthDay": "08-26",
    "events": [
      "Dia de São Zeferino",
      "Aniversário de Campo Grande",
      "Dia Internacional da Igualdade da Mulher",
      "Dia do Catequista"
    ],
    "name": "Dia de São Zeferino · Aniversário de Campo Grande · Dia Internacional da Igualdade da Mulher · Dia do Catequista",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-27",
    "monthDay": "08-27",
    "events": [
      "Dia do Psicólogo",
      "Dia do Corretor de Imóveis",
      "Dia de São Celestino I",
      "Dia de Santa Mônica"
    ],
    "name": "Dia do Psicólogo · Dia do Corretor de Imóveis · Dia de São Celestino I · Dia de Santa Mônica",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-28",
    "monthDay": "08-28",
    "events": [
      "Dia dos Bancários",
      "Dia da Avicultura",
      "Dia de Santo Agostinho de Hipona",
      "Dia Nacional de Combate e Prevenção ao Escalpelamento",
      "Dia Nacional do Voluntariado"
    ],
    "name": "Dia dos Bancários · Dia da Avicultura · Dia de Santo Agostinho de Hipona · Dia Nacional de Combate e Prevenção ao Escalpelamento · Dia Nacional do Voluntariado",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-29",
    "monthDay": "08-29",
    "events": [
      "Dia Nacional da Visibilidade Lésbica",
      "Dia Nacional de Combate ao Fumo",
      "Dia de Santa Joana Maria da Cruz",
      "Dia Internacional contra Testes Nucleares"
    ],
    "name": "Dia Nacional da Visibilidade Lésbica · Dia Nacional de Combate ao Fumo · Dia de Santa Joana Maria da Cruz · Dia Internacional contra Testes Nucleares",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-30",
    "monthDay": "08-30",
    "events": [
      "Dia de São Cesário de Arles",
      "Dia Nacional de Conscientização sobre a Esclerose Múltipla",
      "Dia Internacional das Vítimas de Desaparecimentos Forçados"
    ],
    "name": "Dia de São Cesário de Arles · Dia Nacional de Conscientização sobre a Esclerose Múltipla · Dia Internacional das Vítimas de Desaparecimentos Forçados",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-08-31",
    "monthDay": "08-31",
    "events": [
      "Dia da Nutricionista",
      "Dia de São Raimundo Nonato"
    ],
    "name": "Dia da Nutricionista · Dia de São Raimundo Nonato",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-09-01",
    "monthDay": "09-01",
    "events": [
      "Dia do Profissional de Educação Física",
      "Dia do Corinthians",
      "Dia da Bailarina",
      "Dia de Santa Beatriz da Silva"
    ],
    "name": "Dia do Profissional de Educação Física · Dia do Corinthians · Dia da Bailarina · Dia de Santa Beatriz da Silva",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-09-02",
    "monthDay": "09-02",
    "events": [
      "Dia de Santa Dorotéia"
    ],
    "name": "Dia de Santa Dorotéia",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-09-03",
    "monthDay": "09-03",
    "events": [
      "Dia do Biólogo",
      "Dia de São Gregório Magno"
    ],
    "name": "Dia do Biólogo · Dia de São Gregório Magno",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-09-04",
    "monthDay": "09-04",
    "events": [
      "Dia de Santa Rosália",
      "Dia Mundial do Taekwondo"
    ],
    "name": "Dia de Santa Rosália · Dia Mundial do Taekwondo",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-09-05",
    "monthDay": "09-05",
    "events": [
      "Dia da Amazônia",
      "Dia do Irmão",
      "Dia Nacional de Conscientização e Divulgação da Fibrose Cística"
    ],
    "name": "Dia da Amazônia · Dia do Irmão · Dia Nacional de Conscientização e Divulgação da Fibrose Cística",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-09-06",
    "monthDay": "09-06",
    "events": [
      "Dia do Alfaiate",
      "Dia do Sexo"
    ],
    "name": "Dia do Alfaiate · Dia do Sexo",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-09-08",
    "monthDay": "09-08",
    "events": [
      "Dia Mundial da Alfabetização",
      "Dia de Santo Adriano",
      "Dia de Nossa Senhora da Natividade",
      "Aniversário de Vitória",
      "Aniversário de São Luís",
      "Dia Nacional de Luta por Medicamento"
    ],
    "name": "Dia Mundial da Alfabetização · Dia de Santo Adriano · Dia de Nossa Senhora da Natividade · Aniversário de Vitória · Aniversário de São Luís · Dia Nacional de Luta por Medicamento",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-09-09",
    "monthDay": "09-09",
    "events": [
      "Dia do Administrador",
      "Dia do Médico Veterinário",
      "Dia do Cachorro-Quente"
    ],
    "name": "Dia do Administrador · Dia do Médico Veterinário · Dia do Cachorro-Quente",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-09-10",
    "monthDay": "09-10",
    "events": [
      "Dia do Gordo"
    ],
    "name": "Dia do Gordo",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-09-13",
    "monthDay": "09-13",
    "events": [
      "Dia Nacional da Cachaça",
      "Dia do Agrônomo",
      "Dia Mundial da Sepse"
    ],
    "name": "Dia Nacional da Cachaça · Dia do Agrônomo · Dia Mundial da Sepse",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-09-14",
    "monthDay": "09-14",
    "events": [
      "Dia da Cruz",
      "Dia do Frevo"
    ],
    "name": "Dia da Cruz · Dia do Frevo",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-09-15",
    "monthDay": "09-15",
    "events": [
      "Dia do Cliente",
      "Dia de Nossa Senhora das Dores",
      "Dia Mundial de Conscientização sobre Linfomas"
    ],
    "name": "Dia do Cliente · Dia de Nossa Senhora das Dores · Dia Mundial de Conscientização sobre Linfomas",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-09-16",
    "monthDay": "09-16",
    "events": [
      "Dia Internacional para a Preservação da Camada de Ozônio",
      "Dia de São Cipriano"
    ],
    "name": "Dia Internacional para a Preservação da Camada de Ozônio · Dia de São Cipriano",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-09-17",
    "monthDay": "09-17",
    "events": [
      "Dia da Compreensão Mundial"
    ],
    "name": "Dia da Compreensão Mundial",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-09-18",
    "monthDay": "09-18",
    "events": [
      "Dia dos Símbolos Nacionais"
    ],
    "name": "Dia dos Símbolos Nacionais",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-09-19",
    "monthDay": "09-19",
    "events": [
      "Dia Nacional do Teatro"
    ],
    "name": "Dia Nacional do Teatro",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-09-20",
    "monthDay": "09-20",
    "events": [
      "Revolução Farroupilha (Dia do Gaúcho)",
      "Dia do Engenheiro Químico"
    ],
    "name": "Revolução Farroupilha (Dia do Gaúcho) · Dia do Engenheiro Químico",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-09-21",
    "monthDay": "09-21",
    "events": [
      "Dia da Árvore",
      "Dia Nacional de Luta da Pessoa com Deficiência",
      "Dia do Adolescente",
      "Dia do Fazendeiro",
      "Dia da Tia"
    ],
    "name": "Dia da Árvore · Dia Nacional de Luta da Pessoa com Deficiência · Dia do Adolescente · Dia do Fazendeiro · Dia da Tia",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-09-22",
    "monthDay": "09-22",
    "events": [
      "Dia do Contador",
      "Dia da Juventude do Brasil",
      "Dia Mundial Sem Carro",
      "Dia Nacional do Atleta Paralímpico"
    ],
    "name": "Dia do Contador · Dia da Juventude do Brasil · Dia Mundial Sem Carro · Dia Nacional do Atleta Paralímpico",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-09-23",
    "monthDay": "09-23",
    "events": [
      "Dia dos Filhos",
      "Dia do Sorvete",
      "Dia do Soldador"
    ],
    "name": "Dia dos Filhos · Dia do Sorvete · Dia do Soldador",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-09-25",
    "monthDay": "09-25",
    "events": [
      "Dia Nacional do Trânsito",
      "Dia Internacional do Farmacêutico"
    ],
    "name": "Dia Nacional do Trânsito · Dia Internacional do Farmacêutico",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-09-26",
    "monthDay": "09-26",
    "events": [
      "Dia Interamericano das Relações Públicas",
      "Dia dos Primos",
      "Dia Nacional dos Surdos"
    ],
    "name": "Dia Interamericano das Relações Públicas · Dia dos Primos · Dia Nacional dos Surdos",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-09-27",
    "monthDay": "09-27",
    "events": [
      "Dia de São Cosme e Damião",
      "Dia Nacional de Doação de Órgãos"
    ],
    "name": "Dia de São Cosme e Damião · Dia Nacional de Doação de Órgãos",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-09-29",
    "monthDay": "09-29",
    "events": [
      "Dia Mundial do Petróleo",
      "Dia de São Gabriel Arcanjo",
      "Dia de São Rafael Arcanjo",
      "Dia de São Miguel Arcanjo"
    ],
    "name": "Dia Mundial do Petróleo · Dia de São Gabriel Arcanjo · Dia de São Rafael Arcanjo · Dia de São Miguel Arcanjo",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-09-30",
    "monthDay": "09-30",
    "events": [
      "Dia da Secretária",
      "Dia da Bíblia Católica"
    ],
    "name": "Dia da Secretária · Dia da Bíblia Católica",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-01",
    "monthDay": "10-01",
    "events": [
      "Dia Internacional da Música",
      "Dia do Vendedor",
      "Dia do Vereador",
      "Dia de Santa Teresinha",
      "Dia Internacional das Pessoas Idosas"
    ],
    "name": "Dia Internacional da Música · Dia do Vendedor · Dia do Vereador · Dia de Santa Teresinha · Dia Internacional das Pessoas Idosas",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-02",
    "monthDay": "10-02",
    "events": [
      "Dia Internacional da Não-Violência",
      "Dia do Anjo da Guarda",
      "Dia Mundial do Sorriso",
      "Aniversário de Porto Velho"
    ],
    "name": "Dia Internacional da Não-Violência · Dia do Anjo da Guarda · Dia Mundial do Sorriso · Aniversário de Porto Velho",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-03",
    "monthDay": "10-03",
    "events": [
      "Dia Mundial do Dentista",
      "Dia das Abelhas"
    ],
    "name": "Dia Mundial do Dentista · Dia das Abelhas",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-04",
    "monthDay": "10-04",
    "events": [
      "Dia dos Animais",
      "Dia de São Francisco de Assis",
      "Dia da Natureza",
      "Dia do Cachorro",
      "Dia do Agente Comunitário de Saúde"
    ],
    "name": "Dia dos Animais · Dia de São Francisco de Assis · Dia da Natureza · Dia do Cachorro · Dia do Agente Comunitário de Saúde",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-05",
    "monthDay": "10-05",
    "events": [
      "Dia de São Benedito",
      "Dia Nacional da Micro e Pequena Empresa",
      "Dia Mundial do Habitat"
    ],
    "name": "Dia de São Benedito · Dia Nacional da Micro e Pequena Empresa · Dia Mundial do Habitat",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-06",
    "monthDay": "10-06",
    "events": [
      "Dia de São Bruno"
    ],
    "name": "Dia de São Bruno",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-07",
    "monthDay": "10-07",
    "events": [
      "Dia do Compositor Brasileiro"
    ],
    "name": "Dia do Compositor Brasileiro",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-08",
    "monthDay": "10-08",
    "events": [
      "Dia do Nordestino"
    ],
    "name": "Dia do Nordestino",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-09",
    "monthDay": "10-09",
    "events": [
      "Dia do Atletismo"
    ],
    "name": "Dia do Atletismo",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-10",
    "monthDay": "10-10",
    "events": [
      "Dia de São Daniel Comboni"
    ],
    "name": "Dia de São Daniel Comboni",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-11",
    "monthDay": "10-11",
    "events": [
      "Dia Nacional de Prevenção da Obesidade"
    ],
    "name": "Dia Nacional de Prevenção da Obesidade",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-12",
    "monthDay": "10-12",
    "events": [
      "Dia das Crianças",
      "Dia do Engenheiro Agrônomo",
      "Dia do Corretor de Seguros",
      "Dia Nacional da Leitura",
      "Descobrimento da América"
    ],
    "name": "Dia das Crianças · Dia do Engenheiro Agrônomo · Dia do Corretor de Seguros · Dia Nacional da Leitura · Descobrimento da América",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-13",
    "monthDay": "10-13",
    "events": [
      "Dia Nacional do Fisioterapeuta e do Terapeuta Ocupacional"
    ],
    "name": "Dia Nacional do Fisioterapeuta e do Terapeuta Ocupacional",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-14",
    "monthDay": "10-14",
    "events": [
      "Dia do Meteorologista"
    ],
    "name": "Dia do Meteorologista",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-15",
    "monthDay": "10-15",
    "events": [
      "Dia do Professor",
      "Dia Mundial da Lavagem das Mãos"
    ],
    "name": "Dia do Professor · Dia Mundial da Lavagem das Mãos",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-16",
    "monthDay": "10-16",
    "events": [
      "Dia de São Geraldo",
      "Dia do Chefe",
      "Dia do Anestesiologista",
      "Dia Mundial da Alimentação"
    ],
    "name": "Dia de São Geraldo · Dia do Chefe · Dia do Anestesiologista · Dia Mundial da Alimentação",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-17",
    "monthDay": "10-17",
    "events": [
      "Dia da Agricultura",
      "Dia do Eletricista",
      "Dia da Indústria Aeronáutica Brasileira",
      "Dia do Profissional da Propaganda",
      "Dia Internacional da Erradicação da Pobreza",
      "Dia da Música Popular Brasileira",
      "Dia Nacional da Vacinação"
    ],
    "name": "Dia da Agricultura · Dia do Eletricista · Dia da Indústria Aeronáutica Brasileira · Dia do Profissional da Propaganda · Dia Internacional da Erradicação da Pobreza · Dia da Música Popular Brasileira · Dia Nacional da Vacinação",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-18",
    "monthDay": "10-18",
    "events": [
      "Dia do Médico",
      "Dia do Pintor",
      "Dia do Estivador",
      "Dia de São Lucas"
    ],
    "name": "Dia do Médico · Dia do Pintor · Dia do Estivador · Dia de São Lucas",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-19",
    "monthDay": "10-19",
    "events": [
      "Dia do Profissional de Tecnologia da Informação (Informática)",
      "Dia do Guarda Noturno",
      "Dia Nacional da Inovação",
      "Dia do Securitário"
    ],
    "name": "Dia do Profissional de Tecnologia da Informação (Informática) · Dia do Guarda Noturno · Dia Nacional da Inovação · Dia do Securitário",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-20",
    "monthDay": "10-20",
    "events": [
      "Dia do Maquinista",
      "Dia do Poeta",
      "Dia do Arquivista",
      "Dia Mundial do Controlador de Tráfego Aéreo",
      "Dia Mundial da Osteoporose",
      "Dia Mundial da Estatística"
    ],
    "name": "Dia do Maquinista · Dia do Poeta · Dia do Arquivista · Dia Mundial do Controlador de Tráfego Aéreo · Dia Mundial da Osteoporose · Dia Mundial da Estatística",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-21",
    "monthDay": "10-21",
    "events": [
      "Dia do Contato Publicitário",
      "Dia Nacional da Alimentação na Escola",
      "Dia do Ecumenismo",
      "Dia do Podcast"
    ],
    "name": "Dia do Contato Publicitário · Dia Nacional da Alimentação na Escola · Dia do Ecumenismo · Dia do Podcast",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-22",
    "monthDay": "10-22",
    "events": [
      "Dia do Paraquedista",
      "Dia Internacional de Atenção à Gagueira",
      "Dia do Enólogo"
    ],
    "name": "Dia do Paraquedista · Dia Internacional de Atenção à Gagueira · Dia do Enólogo",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-23",
    "monthDay": "10-23",
    "events": [
      "Dia da Força Aérea Brasileira",
      "Dia do Aviador"
    ],
    "name": "Dia da Força Aérea Brasileira · Dia do Aviador",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-24",
    "monthDay": "10-24",
    "events": [
      "Aniversário de Manaus",
      "Aniversário de Goiânia",
      "Dia das Nações Unidas"
    ],
    "name": "Aniversário de Manaus · Aniversário de Goiânia · Dia das Nações Unidas",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-25",
    "monthDay": "10-25",
    "events": [
      "Dia do Dentista",
      "Dia de São Crispim e São Crispiniano",
      "Dia de São Frei Galvão",
      "Dia do Sapateiro",
      "Dia Nacional da Saúde Bucal",
      "Dia do Engenheiro Civil",
      "Dia Nacional de Combate ao Preconceito contra as Pessoas com Nanismo"
    ],
    "name": "Dia do Dentista · Dia de São Crispim e São Crispiniano · Dia de São Frei Galvão · Dia do Sapateiro · Dia Nacional da Saúde Bucal · Dia do Engenheiro Civil · Dia Nacional de Combate ao Preconceito contra as Pessoas com Nanismo",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-26",
    "monthDay": "10-26",
    "events": [
      "Dia do Trabalhador da Construção Civil"
    ],
    "name": "Dia do Trabalhador da Construção Civil",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-27",
    "monthDay": "10-27",
    "events": [
      "Dia Nacional de Mobilização Pró-Saúde da População Negra",
      "Dia Nacional de Luta pelos Direitos das Pessoas com Doenças Falciformes"
    ],
    "name": "Dia Nacional de Mobilização Pró-Saúde da População Negra · Dia Nacional de Luta pelos Direitos das Pessoas com Doenças Falciformes",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-28",
    "monthDay": "10-28",
    "events": [
      "Dia do Servidor Público",
      "Dia do Flamenguista",
      "Dia de São Judas Tadeu"
    ],
    "name": "Dia do Servidor Público · Dia do Flamenguista · Dia de São Judas Tadeu",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-29",
    "monthDay": "10-29",
    "events": [
      "Dia Mundial da Psoríase",
      "Dia Nacional do Livro",
      "Dia Mundial do AVC"
    ],
    "name": "Dia Mundial da Psoríase · Dia Nacional do Livro · Dia Mundial do AVC",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-30",
    "monthDay": "10-30",
    "events": [
      "Dia do Comerciário",
      "Dia do Ginecologista",
      "Dia do Fisiculturista",
      "Dia do Balconista",
      "Dia da Decoração",
      "Dia da Merendeira Escolar",
      "Dia Nacional de Luta contra o Reumatismo"
    ],
    "name": "Dia do Comerciário · Dia do Ginecologista · Dia do Fisiculturista · Dia do Balconista · Dia da Decoração · Dia da Merendeira Escolar · Dia Nacional de Luta contra o Reumatismo",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-10-31",
    "monthDay": "10-31",
    "events": [
      "Dia das Bruxas - Halloween",
      "Dia Nacional da Poesia",
      "Dia do Saci",
      "Dia Mundial da Poupança",
      "Dia da Reforma Protestante",
      "Dia da Dona de Casa"
    ],
    "name": "Dia das Bruxas - Halloween · Dia Nacional da Poesia · Dia do Saci · Dia Mundial da Poupança · Dia da Reforma Protestante · Dia da Dona de Casa",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-11-01",
    "monthDay": "11-01",
    "events": [
      "Dia de Todos os Santos",
      "Dia Mundial do Veganismo"
    ],
    "name": "Dia de Todos os Santos · Dia Mundial do Veganismo",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-11-04",
    "monthDay": "11-04",
    "events": [
      "Dia do Inventor"
    ],
    "name": "Dia do Inventor",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-11-05",
    "monthDay": "11-05",
    "events": [
      "Dia do Designer Gráfico",
      "Dia do Radioamador",
      "Dia do Protético",
      "Dia Nacional da Língua Portuguesa",
      "Dia do Técnico em Eletrônica"
    ],
    "name": "Dia do Designer Gráfico · Dia do Radioamador · Dia do Protético · Dia Nacional da Língua Portuguesa · Dia do Técnico em Eletrônica",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-11-07",
    "monthDay": "11-07",
    "events": [
      "Dia do Radialista"
    ],
    "name": "Dia do Radialista",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-11-08",
    "monthDay": "11-08",
    "events": [
      "Dia do Radiologista",
      "Dia Mundial do Urbanismo"
    ],
    "name": "Dia do Radiologista · Dia Mundial do Urbanismo",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-11-09",
    "monthDay": "11-09",
    "events": [
      "Dia do Hoteleiro"
    ],
    "name": "Dia do Hoteleiro",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-11-12",
    "monthDay": "11-12",
    "events": [
      "Dia dos Supermercados",
      "Dia do Diretor de Escola",
      "Dia Mundial da Pneumonia",
      "Dia Mundial do Hip Hop"
    ],
    "name": "Dia dos Supermercados · Dia do Diretor de Escola · Dia Mundial da Pneumonia · Dia Mundial do Hip Hop",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-11-14",
    "monthDay": "11-14",
    "events": [
      "Dia do Bandeirante",
      "Dia Nacional da Alfabetização",
      "Dia Mundial do Diabetes"
    ],
    "name": "Dia do Bandeirante · Dia Nacional da Alfabetização · Dia Mundial do Diabetes",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-11-15",
    "monthDay": "11-15",
    "events": [
      "Dia do Esporte Amador",
      "Dia do Joalheiro",
      "Dia Nacional da Umbanda"
    ],
    "name": "Dia do Esporte Amador · Dia do Joalheiro · Dia Nacional da Umbanda",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-11-16",
    "monthDay": "11-16",
    "events": [
      "Dia Internacional da Tolerância",
      "Dia Nacional dos Ostomizados"
    ],
    "name": "Dia Internacional da Tolerância · Dia Nacional dos Ostomizados",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-11-17",
    "monthDay": "11-17",
    "events": [
      "Dia da Criatividade",
      "Dia Internacional dos Estudantes"
    ],
    "name": "Dia da Criatividade · Dia Internacional dos Estudantes",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-11-18",
    "monthDay": "11-18",
    "events": [
      "Dia do Conselheiro Tutelar"
    ],
    "name": "Dia do Conselheiro Tutelar",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-11-19",
    "monthDay": "11-19",
    "events": [
      "Dia da Bandeira",
      "Dia Mundial do Vaso Sanitário",
      "Dia Internacional do Homem",
      "Dia do Empreendedorismo Feminino"
    ],
    "name": "Dia da Bandeira · Dia Mundial do Vaso Sanitário · Dia Internacional do Homem · Dia do Empreendedorismo Feminino",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-11-20",
    "monthDay": "11-20",
    "events": [
      "Dia do Biomédico",
      "Dia do Auditor Interno"
    ],
    "name": "Dia do Biomédico · Dia do Auditor Interno",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-11-21",
    "monthDay": "11-21",
    "events": [
      "Dia Nacional da Homeopatia",
      "Dia Mundial da Saudação"
    ],
    "name": "Dia Nacional da Homeopatia · Dia Mundial da Saudação",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-11-22",
    "monthDay": "11-22",
    "events": [
      "Aniversário de Niterói",
      "Dia do Músico"
    ],
    "name": "Aniversário de Niterói · Dia do Músico",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-11-23",
    "monthDay": "11-23",
    "events": [
      "Dia do Engenheiro Eletricista",
      "Dia Nacional de Combate ao Câncer Infanto-Juvenil"
    ],
    "name": "Dia do Engenheiro Eletricista · Dia Nacional de Combate ao Câncer Infanto-Juvenil",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-11-25",
    "monthDay": "11-25",
    "events": [
      "Dia do Doador Voluntário de Sangue",
      "Dia Internacional para a Eliminação da Violência Contra as Mulheres",
      "Dia da Baiana de Acarajé",
      "Dia da Madrinha"
    ],
    "name": "Dia do Doador Voluntário de Sangue · Dia Internacional para a Eliminação da Violência Contra as Mulheres · Dia da Baiana de Acarajé · Dia da Madrinha",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-11-27",
    "monthDay": "11-27",
    "events": [
      "Dia Nacional de Combate ao Câncer",
      "Dia do Técnico de Segurança do Trabalho",
      "Dia de Nossa Senhora das Graças"
    ],
    "name": "Dia Nacional de Combate ao Câncer · Dia do Técnico de Segurança do Trabalho · Dia de Nossa Senhora das Graças",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-11-30",
    "monthDay": "11-30",
    "events": [
      "Dia de Santo André",
      "Dia do Síndico",
      "Dia do Teólogo",
      "Dia do Estatuto da Terra",
      "Dia da Amizade Brasil-Argentina",
      "Dia Nacional do Evangélico"
    ],
    "name": "Dia de Santo André · Dia do Síndico · Dia do Teólogo · Dia do Estatuto da Terra · Dia da Amizade Brasil-Argentina · Dia Nacional do Evangélico",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-12-01",
    "monthDay": "12-01",
    "events": [
      "Dia Internacional da Luta contra a AIDS",
      "Dia do Numismata"
    ],
    "name": "Dia Internacional da Luta contra a AIDS · Dia do Numismata",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-12-02",
    "monthDay": "12-02",
    "events": [
      "Dia Nacional do Samba",
      "Dia da Astronomia",
      "Dia Pan-Americano da Saúde",
      "Dia Nacional das Relações Públicas"
    ],
    "name": "Dia Nacional do Samba · Dia da Astronomia · Dia Pan-Americano da Saúde · Dia Nacional das Relações Públicas",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-12-03",
    "monthDay": "12-03",
    "events": [
      "Dia Internacional das Pessoas com Deficiência",
      "Dia de São Francisco Xavier"
    ],
    "name": "Dia Internacional das Pessoas com Deficiência · Dia de São Francisco Xavier",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-12-04",
    "monthDay": "12-04",
    "events": [
      "Dia Mundial da Propaganda",
      "Dia de Santa Bárbara",
      "Dia do Orientador Educacional",
      "Dia do Pedicuro"
    ],
    "name": "Dia Mundial da Propaganda · Dia de Santa Bárbara · Dia do Orientador Educacional · Dia do Pedicuro",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-12-05",
    "monthDay": "12-05",
    "events": [
      "Dia Mundial do Solo",
      "Dia Internacional do Voluntário",
      "Dia da Cruz Vermelha Brasileira",
      "Dia do Médico de Família e Comunidade"
    ],
    "name": "Dia Mundial do Solo · Dia Internacional do Voluntário · Dia da Cruz Vermelha Brasileira · Dia do Médico de Família e Comunidade",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-12-06",
    "monthDay": "12-06",
    "events": [
      "Dia Nacional de Mobilização dos Homens pelo Fim da Violência contra as Mulheres",
      "Dia de São Nicolau",
      "Dia da Extensão Rural"
    ],
    "name": "Dia Nacional de Mobilização dos Homens pelo Fim da Violência contra as Mulheres · Dia de São Nicolau · Dia da Extensão Rural",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-12-08",
    "monthDay": "12-08",
    "events": [
      "Dia da Justiça",
      "Dia da Família",
      "Dia de Nossa Senhora da Conceição",
      "Dia do Colunista Social"
    ],
    "name": "Dia da Justiça · Dia da Família · Dia de Nossa Senhora da Conceição · Dia do Colunista Social",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-12-09",
    "monthDay": "12-09",
    "events": [
      "Dia do Fonoaudiólogo",
      "Dia Internacional contra a Corrupção",
      "Dia do Alcoólico Recuperado",
      "Dia da Criança Especial"
    ],
    "name": "Dia do Fonoaudiólogo · Dia Internacional contra a Corrupção · Dia do Alcoólico Recuperado · Dia da Criança Especial",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-12-10",
    "monthDay": "12-10",
    "events": [
      "Dia da Declaração Universal dos Direitos Humanos",
      "Dia Internacional dos Direitos dos Animais",
      "Dia do Palhaço",
      "Dia da Inclusão Social"
    ],
    "name": "Dia da Declaração Universal dos Direitos Humanos · Dia Internacional dos Direitos dos Animais · Dia do Palhaço · Dia da Inclusão Social",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-12-11",
    "monthDay": "12-11",
    "events": [
      "Dia do Engenheiro",
      "Dia Internacional das Montanhas",
      "Dia do Tango"
    ],
    "name": "Dia do Engenheiro · Dia Internacional das Montanhas · Dia do Tango",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-12-12",
    "monthDay": "12-12",
    "events": [
      "Aniversário de Belo Horizonte",
      "Dia Internacional da Neutralidade"
    ],
    "name": "Aniversário de Belo Horizonte · Dia Internacional da Neutralidade",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-12-13",
    "monthDay": "12-13",
    "events": [
      "Dia de Santa Luzia",
      "Dia do Marinheiro",
      "Dia do Ótico",
      "Dia do Pedreiro",
      "Dia Nacional do Forró",
      "Dia do Cego"
    ],
    "name": "Dia de Santa Luzia · Dia do Marinheiro · Dia do Ótico · Dia do Pedreiro · Dia Nacional do Forró · Dia do Cego",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-12-14",
    "monthDay": "12-14",
    "events": [
      "Dia Nacional do Ministério Público",
      "Dia do Engenheiro de Pesca"
    ],
    "name": "Dia Nacional do Ministério Público · Dia do Engenheiro de Pesca",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-12-15",
    "monthDay": "12-15",
    "events": [
      "Dia do Arquiteto e Urbanista",
      "Dia do Jardineiro",
      "Dia Nacional da Economia Solidária",
      "Dia Internacional do Chá"
    ],
    "name": "Dia do Arquiteto e Urbanista · Dia do Jardineiro · Dia Nacional da Economia Solidária · Dia Internacional do Chá",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-12-16",
    "monthDay": "12-16",
    "events": [
      "Dia do Reservista",
      "Dia do Teatro Amador"
    ],
    "name": "Dia do Reservista · Dia do Teatro Amador",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-12-17",
    "monthDay": "12-17",
    "events": [
      "Dia de São Lázaro",
      "Dia do Pastor Presbiteriano"
    ],
    "name": "Dia de São Lázaro · Dia do Pastor Presbiteriano",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-12-18",
    "monthDay": "12-18",
    "events": [
      "Dia do Museólogo",
      "Dia Internacional do Migrante",
      "Dia Mundial da Língua Árabe"
    ],
    "name": "Dia do Museólogo · Dia Internacional do Migrante · Dia Mundial da Língua Árabe",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-12-20",
    "monthDay": "12-20",
    "events": [
      "Dia do Mecânico",
      "Dia da Bondade",
      "Dia Internacional da Solidariedade Humana"
    ],
    "name": "Dia do Mecânico · Dia da Bondade · Dia Internacional da Solidariedade Humana",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-12-21",
    "monthDay": "12-21",
    "events": [
      "Dia do Atleta",
      "Dia Nacional do Artista Profissional"
    ],
    "name": "Dia do Atleta · Dia Nacional do Artista Profissional",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-12-23",
    "monthDay": "12-23",
    "events": [
      "Dia do Vizinho",
      "Dia do Órfão"
    ],
    "name": "Dia do Vizinho · Dia do Órfão",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-12-26",
    "monthDay": "12-26",
    "events": [
      "Dia de Santo Estêvão",
      "Dia da Lembrança"
    ],
    "name": "Dia de Santo Estêvão · Dia da Lembrança",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-12-28",
    "monthDay": "12-28",
    "events": [
      "Dia do Salva-Vidas",
      "Dia da Marinha Mercante",
      "Dia dos Santos Inocentes",
      "Aniversário de Rio Branco"
    ],
    "name": "Dia do Salva-Vidas · Dia da Marinha Mercante · Dia dos Santos Inocentes · Aniversário de Rio Branco",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  },
  {
    "date": "2026-12-31",
    "monthDay": "12-31",
    "events": [
      "Dia de São Silvestre",
      "Dia da Esperança"
    ],
    "name": "Dia de São Silvestre · Dia da Esperança",
    "scope": "Google Tasks · datas fixas não cobertas por feriado",
    "source": "Google Tasks — lista pessoal, tarefa datada em 2026"
  }
];
