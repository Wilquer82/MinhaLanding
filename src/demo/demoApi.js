// Adapter do axios para o modo demonstração: responde tudo localmente,
// sem backend. A "base de dados" vive em sessionStorage (por aba): inclusões,
// edições e exclusões valem durante a sessão e somem ao fechar a aba.
import { criarSeed, usuarioDemo } from './seed.js';

export const DEMO_DB_KEY = 'construcerp-demo-db-v1';
export const DEMO_TOKEN = 'demo-token-sem-backend';

const COLECOES = [
  'clientes', 'obras', 'orcamentos', 'contratos', 'financeiro', 'materiais',
  'fornecedores', 'compras', 'empreiteiros', 'contratos-empreiteiro',
  'reembolsos', 'cheques', 'acordos', 'recebiveis-obra', 'usuarios',
  'usuario-whatsapp', 'contas-bancarias', 'medicoes', 'empresas',
  'itens-reembolso', 'pagamentos-reembolso', 'parcelas-acordo', 'debitos-originais'
];

// campo de referência -> coleção de destino (para "popular" como o backend faz)
const REFS = {
  cliente: 'clientes',
  obra: 'obras',
  centroCusto: 'obras',
  fornecedorVinculado: 'fornecedores',
  empreiteiro: 'empreiteiros',
  contrato: 'contratos',
  contaBancaria: 'contas-bancarias',
  etapa: 'etapas',
  empresaPagadora: 'empresas',
  obraAtual: 'obras'
};

let contadorId = 0;
const novoId = (prefixo = 'demo') =>
  `${prefixo}-${Date.now().toString(36)}-${(++contadorId).toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function storage() {
  try {
    return typeof sessionStorage !== 'undefined' ? sessionStorage : null;
  } catch {
    return null;
  }
}

let memoria = null; // fallback quando sessionStorage não existe (testes/SSR)

export function carregarDb() {
  const s = storage();
  if (s) {
    try {
      const bruto = s.getItem(DEMO_DB_KEY);
      if (bruto) return JSON.parse(bruto);
    } catch { /* cai para a seed */ }
    const seed = criarSeed();
    try { s.setItem(DEMO_DB_KEY, JSON.stringify(seed)); } catch { /* aba sem storage */ }
    return seed;
  }
  if (!memoria) memoria = criarSeed();
  return memoria;
}

function salvarDb(db) {
  const s = storage();
  if (s) {
    try { s.setItem(DEMO_DB_KEY, JSON.stringify(db)); } catch { /* ignora quota */ }
  } else {
    memoria = db;
  }
}

export function resetarDemoDb() {
  memoria = null;
  const s = storage();
  if (s) { try { s.removeItem(DEMO_DB_KEY); } catch { /* noop */ } }
}

const clone = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
const num = (v) => Number(v) || 0;
const idDe = (v) => (v && typeof v === 'object' ? v._id : v);

function normalizarRefs(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return payload;
  const out = { ...payload };
  for (const campo of Object.keys(REFS)) {
    if (out[campo] && typeof out[campo] === 'object') out[campo] = out[campo]._id || '';
  }
  if (out.fornecedor && typeof out.fornecedor === 'object') out.fornecedor = out.fornecedor._id || '';
  return out;
}

function popular(db, doc) {
  if (!doc || typeof doc !== 'object') return doc;
  const out = { ...doc };
  for (const [campo, colecao] of Object.entries(REFS)) {
    const id = idDe(out[campo]);
    if (id && db[colecao]) {
      const alvo = db[colecao].find((d) => String(d._id) === String(id));
      if (alvo) {
        out[campo] = { _id: alvo._id, nome: alvo.nome, codigo: alvo.codigo, numero: alvo.numero, banco: alvo.banco, numeroConta: alvo.numeroConta, descricao: alvo.descricao, unidade: alvo.unidade, precoUnitario: alvo.precoUnitario };
      }
    }
  }
  // fornecedor pode ser id de fornecedor/empreiteiro ou texto livre
  if (out.fornecedor && typeof out.fornecedor === 'string') {
    const alvo = [...(db.fornecedores || []), ...(db.empreiteiros || [])].find((d) => String(d._id) === out.fornecedor);
    if (alvo) out.fornecedor = { _id: alvo._id, nome: alvo.nome };
  }
  if (Array.isArray(out.itens)) {
    out.itens = out.itens.map((item) => {
      if (item?.materialVinculado && typeof item.materialVinculado === 'string') {
        const mat = (db.materiais || []).find((m) => String(m._id) === item.materialVinculado);
        if (mat) return { ...item, materialVinculado: { _id: mat._id, nome: mat.nome, unidade: mat.unidade } };
      }
      return item;
    });
  }
  return out;
}

function indicadoresObra(db, obra) {
  const etapas = (db.etapas || []).filter((e) => String(e.obra) === String(obra._id));
  const valorEtapas = etapas.reduce((s, e) => s + num(e.quantidadeTotal) * num(e.precoUnitario), 0);
  const valorMedido = etapas.reduce((s, e) => s + num(e.quantidadeMedida) * num(e.precoUnitario), 0);
  const percentualConclusao = valorEtapas > 0
    ? Math.min(100, Math.round((valorMedido / valorEtapas) * 100))
    : num(obra.percentualConclusao);
  const lancs = (db.financeiro || []).filter((l) => String(idDe(l.obra)) === String(obra._id));
  const despesasPagas = lancs.filter((l) => l.tipo === 'pagar' && l.status === 'pago').reduce((s, l) => s + num(l.valor), 0);
  const despesasAbertas = lancs.filter((l) => l.tipo === 'pagar' && l.status !== 'pago').reduce((s, l) => s + num(l.valor), 0);
  const combustivel = lancs.filter((l) => l.tipo === 'pagar' && /combust/i.test(l.categoria || '')).reduce((s, l) => s + num(l.valor), 0);
  const valorOrcamento = num(obra.valorOrcamento);
  const custoTotal = despesasPagas + despesasAbertas;
  const percentualFinanceiro = valorOrcamento > 0 ? Math.round((despesasPagas / valorOrcamento) * 100) : num(obra.percentualFinanceiro);
  const recebiveis = (db['recebiveis-obra'] || []).filter((r) => String(idDe(r.obra)) === String(obra._id));
  const receitaRealizada = recebiveis.reduce((s, r) => s + num(r.valorRecebido), 0);
  const receitaAReceber = recebiveis.reduce((s, r) => s + Math.max(0, num(r.valorMedicao) - num(r.valorRecebido)), 0);
  const lucroReal = receitaRealizada - custoTotal;
  return {
    ...obra,
    percentualConclusao,
    percentualFisico: percentualConclusao,
    percentualFinanceiro,
    valorConsumido: despesasPagas,
    valorOrcamentoComparativo: valorOrcamento,
    custoRealizado: { maoDeObra: 0, materiais: Math.max(0, custoTotal - combustivel), veiculos: 0, combustivel, indiretos: 0, total: custoTotal },
    receitaRealizada,
    receitaAReceber,
    lucroReal,
    margemPercentual: receitaRealizada > 0 ? Math.round((lucroReal / receitaRealizada) * 100) : 0
  };
}

function apresentar(db, colecao, doc) {
  const populado = popular(db, clone(doc));
  return colecao === 'obras' ? indicadoresObra(db, populado) : populado;
}

function filtrar(docs, query) {
  let out = docs;
  for (const [chave, valor] of Object.entries(query)) {
    if (valor === '' || valor === undefined || valor === null) continue;
    if (chave === 'inicio' || chave === 'fim') continue;
    out = out.filter((d) => String(idDe(d[chave]) ?? '') === String(valor));
  }
  if (query.inicio || query.fim) {
    out = out.filter((d) => {
      const data = d.dataVencimento || d.data || d.dataMedicao;
      if (!data) return false;
      const t = new Date(data).getTime();
      if (query.inicio && t < new Date(`${query.inicio}T00:00:00`).getTime()) return false;
      if (query.fim && t > new Date(`${query.fim}T23:59:59`).getTime()) return false;
      return true;
    });
  }
  return out;
}

const fmtMoeda = (v) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(num(v));
const fmtData = (d) => (d ? new Date(d).toLocaleDateString('pt-BR') : '-');

function movimentoBancario(db, contaId, tipo, valor, descricao) {
  if (!contaId) return;
  const conta = (db['contas-bancarias'] || []).find((c) => String(c._id) === String(contaId));
  if (!conta) return;
  conta.saldoAtual = num(conta.saldoAtual) + (tipo === 'credito' ? num(valor) : -num(valor));
  db['movimentos-bancarios'] = db['movimentos-bancarios'] || [];
  db['movimentos-bancarios'].unshift({
    _id: novoId('mvb'), contaBancaria: conta._id, tipo, valor: num(valor),
    data: new Date().toISOString(), descricao
  });
}

function baixarLancamento(db, lanc, body = {}) {
  lanc.status = 'pago';
  lanc.dataPagamento = body.dataPagamento || new Date().toISOString();
  if (body.contaBancaria) lanc.contaBancaria = body.contaBancaria;
  movimentoBancario(db, lanc.contaBancaria, lanc.tipo === 'receber' ? 'credito' : 'debito', lanc.valor, lanc.descricao);
  return lanc;
}

function resumoDashboard(db) {
  const abertos = (db.financeiro || []).filter((l) => l.status !== 'pago');
  const aPagar = abertos.filter((l) => l.tipo === 'pagar').reduce((s, l) => s + num(l.valor), 0);
  const aReceber = abertos.filter((l) => l.tipo === 'receber').reduce((s, l) => s + num(l.valor), 0);
  const abaixo = (db.materiais || []).filter((m) => num(m.estoqueAtual) < num(m.estoqueMinimo));
  const obras = (db.obras || []).map((o) => apresentar(db, 'obras', o));
  const porStatus = {};
  for (const o of obras) porStatus[o.status || 'sem_status'] = (porStatus[o.status || 'sem_status'] || 0) + 1;
  return {
    totalObras: obras.length,
    totalClientes: (db.clientes || []).length,
    totalContratos: (db.contratos || []).length,
    aPagar, aReceber, saldoPrevisto: aReceber - aPagar,
    materiaisAbaixo: abaixo.length,
    materiaisAbaixoLista: abaixo.map((m) => ({
      nome: m.nome, estoqueAtual: num(m.estoqueAtual), estoqueMinimo: num(m.estoqueMinimo),
      falta: Math.max(0, num(m.estoqueMinimo) - num(m.estoqueAtual))
    })),
    obrasRecentes: obras.slice(0, 5),
    obrasPorStatus: Object.entries(porStatus).map(([status, total]) => ({ status, total })),
    obrasConclusao: obras.map((o) => ({
      _id: o._id, nome: o.nome, percentualConclusao: num(o.percentualConclusao),
      percentualFinanceiro: num(o.percentualFinanceiro),
      valorOrcamentoComparativo: num(o.valorOrcamentoComparativo), valorConsumido: num(o.valorConsumido)
    }))
  };
}

function fluxoCaixa(db) {
  const inicio = new Date(); inicio.setDate(1); inicio.setHours(0, 0, 0, 0);
  const meses = Array.from({ length: 6 }, (_, i) => new Date(inicio.getFullYear(), inicio.getMonth() + i, 1));
  return meses.map((data) => {
    const chave = `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}`;
    const doMes = (db.financeiro || []).filter((l) => l.status !== 'pago' && String(l.dataVencimento || '').slice(0, 7) === chave);
    return {
      mes: new Intl.DateTimeFormat('pt-BR', { month: 'short', year: '2-digit' }).format(data).replace('.', ''),
      aPagar: doMes.filter((l) => l.tipo === 'pagar').reduce((s, l) => s + num(l.valor), 0),
      aReceber: doMes.filter((l) => l.tipo === 'receber').reduce((s, l) => s + num(l.valor), 0)
    };
  });
}

function alertasDashboard(db) {
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  const limite = new Date(hoje); limite.setDate(limite.getDate() + 3); limite.setHours(23, 59, 59, 999);
  return {
    estoqueBaixo: (db.materiais || [])
      .filter((m) => num(m.estoqueAtual) < num(m.estoqueMinimo))
      .map((m) => ({ _id: m._id, nome: m.nome, estoqueAtual: m.estoqueAtual, estoqueMinimo: m.estoqueMinimo })),
    contasVencendo: (db.financeiro || [])
      .filter((l) => l.tipo === 'pagar' && l.status !== 'pago' && new Date(l.dataVencimento) >= hoje && new Date(l.dataVencimento) <= limite)
      .map((l) => ({ _id: l._id, descricao: l.descricao, valor: l.valor, dataVencimento: l.dataVencimento, obra: '' })),
    obrasAtrasadas: (db.obras || [])
      .filter((o) => o.status === 'em_andamento' && o.dataInicio && o.dataPrevisaoFim)
      .flatMap((o) => {
        const ini = new Date(o.dataInicio).getTime();
        const fim = new Date(o.dataPrevisaoFim).getTime();
        if (fim <= ini || Date.now() <= ini) return [];
        const esperado = Math.min(100, Math.max(0, ((Date.now() - ini) / (fim - ini)) * 100));
        const atual = indicadoresObra(db, o).percentualConclusao;
        const atraso = Math.round((esperado - atual) * 100) / 100;
        return atraso > 10 ? [{ _id: o._id, nome: o.nome, percentualConclusao: atual, percentualPrevisto: Math.round(esperado), atrasoPercentual: atraso, dataPrevisaoFim: o.dataPrevisaoFim }] : [];
      })
  };
}

function briefing(db) {
  const r = resumoDashboard(db);
  const vencidas = (db.financeiro || []).filter((l) => l.status !== 'pago' && new Date(l.dataVencimento) < new Date());
  const vencendo = (db.financeiro || []).filter((l) => {
    const d = new Date(l.dataVencimento);
    const em7 = new Date(); em7.setDate(em7.getDate() + 7);
    return l.status !== 'pago' && d >= new Date() && d <= em7;
  });
  const emAndamento = (db.obras || []).filter((o) => o.status === 'em_andamento');
  return {
    sucesso: true,
    texto: `Bom dia! Na demonstração: ${emAndamento.length} obra(s) em andamento, ${fmtMoeda(r.aReceber)} a receber e ${fmtMoeda(r.aPagar)} a pagar em aberto. ${vencidas.length} lançamento(s) vencido(s) e ${vencendo.length} vencendo nos próximos 7 dias.`,
    sections: [
      { id: 'financeiro', titulo: 'Financeiro', icone: '💰', dados: { vencendo: vencendo.length, vencidas: vencidas.length } },
      { id: 'obras', titulo: 'Obras', icone: '🏗️', dados: { emAndamento: emAndamento.length, comAtrasos: alertasDashboard(db).obrasAtrasadas.length } },
      { id: 'rh', titulo: 'RH', icone: '👷', dados: { feriasVencidas: 0, treinamentosPendentes: 1 } },
      { id: 'juridico', titulo: 'Jurídico', icone: '⚖️', dados: { certidoesVencendo: 1, emAndamento: 0 } },
      { id: 'licitacoes', titulo: 'Licitações', icone: '📋', dados: { emAndamento: 2, propostasVencendo: 1 } }
    ],
    timestamp: new Date().toISOString()
  };
}

function respostaAssistente(db, pergunta = '') {
  const p = String(pergunta).toLowerCase();
  const r = resumoDashboard(db);
  const abertos = (db.financeiro || []).filter((l) => l.status !== 'pago');
  if (/venc|pagar|boleto|conta/.test(p)) {
    const lista = abertos.filter((l) => l.tipo === 'pagar')
      .sort((a, b) => new Date(a.dataVencimento) - new Date(b.dataVencimento)).slice(0, 5)
      .map((l) => `• ${l.descricao} — ${fmtMoeda(l.valor)} (vence ${fmtData(l.dataVencimento)})`).join('\n');
    return `Próximas contas a pagar na demonstração:\n${lista}\nTotal em aberto: ${fmtMoeda(r.aPagar)}.`;
  }
  if (/receber|mediç|medicao|prefeitura|inadimpl/.test(p)) {
    const lista = abertos.filter((l) => l.tipo === 'receber')
      .sort((a, b) => new Date(a.dataVencimento) - new Date(b.dataVencimento)).slice(0, 5)
      .map((l) => `• ${l.descricao} — ${fmtMoeda(l.valor)} (vence ${fmtData(l.dataVencimento)})`).join('\n');
    return `Valores a receber na demonstração:\n${lista}\nTotal em aberto: ${fmtMoeda(r.aReceber)}.`;
  }
  if (/obra|andamento|atraso|prazo/.test(p)) {
    const lista = (db.obras || []).map((o) => {
      const ind = indicadoresObra(db, o);
      return `• ${o.nome} — ${ind.percentualConclusao}% físico, status ${o.status.replace('_', ' ')}, previsão de fim ${fmtData(o.dataPrevisaoFim)}`;
    }).join('\n');
    return `Situação das obras na demonstração:\n${lista}`;
  }
  if (/estoque|material|cimento/.test(p)) {
    const lista = r.materiaisAbaixoLista.map((m) => `• ${m.nome}: ${m.estoqueAtual}/${m.estoqueMinimo}`).join('\n');
    return lista ? `Materiais abaixo do mínimo:\n${lista}` : 'Nenhum material abaixo do estoque mínimo.';
  }
  if (/saldo|caixa|financeiro|resumo/.test(p)) {
    return `Resumo financeiro da demonstração: ${fmtMoeda(r.aReceber)} a receber, ${fmtMoeda(r.aPagar)} a pagar, saldo previsto de ${fmtMoeda(r.saldoPrevisto)}.`;
  }
  return `Estou em modo demonstração, com dados de exemplo. Posso responder sobre obras (${r.totalObras} cadastradas), contas a pagar (${fmtMoeda(r.aPagar)} em aberto), valores a receber (${fmtMoeda(r.aReceber)}) e estoque. Pergunte, por exemplo: "quais contas vencem esta semana?"`;
}

function extracaoDocumento(db) {
  const obra = (db.obras || [])[0] || {};
  const dados = {
    tipo: 'boleto',
    descricao: 'Boleto de materiais — Depósito Central (demonstração)',
    fornecedor: 'Depósito Central Materiais',
    valor: 16800,
    dataVencimento: new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10),
    categoria: 'Materiais',
    obra: obra._id || '',
    obraNome: obra.nome || ''
  };
  return {
    tipo: 'boleto',
    dados,
    normalizado: dados,
    resposta: `Documento lido na demonstração: boleto de ${fmtMoeda(dados.valor)} do fornecedor ${dados.fornecedor}, vencimento em ${fmtData(dados.dataVencimento)}. Confira os dados antes de lançar.`,
    resumo: 'Boleto identificado (demonstração).',
    obras: (db.obras || []).map((o) => ({ _id: o._id, nome: o.nome, codigo: o.codigo })),
    candidatos: obra._id ? [{ _id: obra._id, nome: obra.nome, codigo: obra.codigo, confianca: 0.9 }] : [],
    modo: 'demo',
    isDemo: true,
    demo: true,
    confidence: 0.9,
    lowConfidence: false,
    exigeRevisao: true,
    interacaoId: novoId('int'),
    confirmacaoId: novoId('conf')
  };
}

function parseBody(config) {
  if (!config.data) return {};
  if (typeof config.data === 'object') return config.data;
  try { return JSON.parse(config.data); } catch { return {}; }
}

function rota(config) {
  let url = config.url || '';
  url = url.replace(/^https?:\/\/[^/]+/i, '');
  const [caminho, qs] = url.split('?');
  const partes = caminho.replace(/^\/?api(?=\/)/, '').split('/').filter(Boolean).map(decodeURIComponent);
  const query = { ...(config.params || {}) };
  if (qs) for (const [k, v] of new URLSearchParams(qs)) query[k] = v;
  return { partes, query };
}

export async function demoAdapter(config) {
  const db = carregarDb();
  const metodo = (config.method || 'get').toLowerCase();
  const { partes, query } = rota(config);
  const body = normalizarRefs(parseBody(config));
  const [recurso, id, acao, extra] = partes;
  let data;
  let status = 200;
  const achar = (colecao, docId) => (db[colecao] || []).find((d) => String(d._id) === String(docId));

  const responder = () => ({ data: clone(data), status, statusText: 'OK', headers: {}, config });

  // ---- Auth ----
  if (recurso === 'auth') {
    if (id === 'login' && metodo === 'post') data = { token: DEMO_TOKEN, user: usuarioDemo };
    else if (id === 'me') data = { user: usuarioDemo };
    else if (id === 'logout') data = { ok: true, message: 'Sessão demo encerrada.' };
    else if (id === 'esqueci-senha') data = { ok: true, message: 'Na demonstração não há envio de e-mail. Use o botão "Entrar na demonstração".' };
    else if (id === 'reset-senha') data = { ok: true, message: 'Senha redefinida na demonstração.' };
    else if (id === 'trocar-senha') data = { token: DEMO_TOKEN, user: usuarioDemo, message: 'Senha alterada na demonstração.' };
    else data = { ok: true };
    return responder();
  }

  // ---- Dashboard ----
  if (recurso === 'dashboard') {
    if (id === 'resumo') data = resumoDashboard(db);
    else if (id === 'fluxo-caixa') data = fluxoCaixa(db);
    else if (id === 'alertas') data = alertasDashboard(db);
    else if (id === 'obras-pendentes') {
      data = (db.obras || [])
        .filter((o) => ['em_andamento', 'planejamento'].includes(o.status))
        .map((o) => {
          const ind = apresentar(db, 'obras', o);
          return { ...ind, cliente: ind.cliente?.nome || '' };
        });
    } else data = {};
    return responder();
  }

  // ---- Assistente / WhatsApp ----
  if (recurso === 'assistente') {
    if (id === 'briefing') data = briefing(db);
    else if (id === 'historico') data = clone(db.historicoAssistente || []);
    else if (id === 'chat') {
      const pergunta = body.mensagem || body.pergunta || body.texto || '';
      const resposta = respostaAssistente(db, pergunta);
      db.historicoAssistente = db.historicoAssistente || [];
      db.historicoAssistente.unshift({ _id: novoId('hist'), pergunta, resposta, data: new Date().toISOString(), canal: 'web' });
      salvarDb(db);
      data = { resposta, fontes: ['dados da demonstração'], acaoSugerida: null, demo: true };
    } else if (id === 'analisar-imagem' || (id === 'documento' && acao === 'processar')) {
      data = extracaoDocumento(db);
    } else if (id === 'validar-chave') {
      data = { valido: false, demo: true, message: 'Modo demonstração: nenhuma chave é necessária.' };
    } else if (id === 'whatsapp' && acao === 'processar') {
      const pergunta = body.mensagem || body.texto || '';
      const querLancar = /lanç|lanc|pagar|boleto|comprovante|despesa/i.test(pergunta) || body.anexo;
      if (querLancar) {
        const ext = extracaoDocumento(db);
        data = {
          resposta: 'Preparei a prévia do lançamento a partir do comprovante (demonstração). Confirme para gravar.',
          requerConfirmacao: true,
          interacaoId: ext.interacaoId,
          confirmacaoId: ext.confirmacaoId,
          previas: [{ tipo: 'despesa', descricao: ext.dados.descricao, valor: ext.dados.valor, dataVencimento: ext.dados.dataVencimento, obra: ext.dados.obra, fornecedor: ext.dados.fornecedor, categoria: ext.dados.categoria }],
          demo: true
        };
      } else {
        data = { resposta: respostaAssistente(db, pergunta), requerConfirmacao: false, previas: [], demo: true };
      }
    } else if (id === 'whatsapp' && acao === 'executar-previas') {
      const previas = body.previas || body.itens || [];
      const resultados = [];
      for (const previa of previas) {
        const lanc = {
          _id: novoId('lan'), tipo: 'pagar',
          descricao: previa.descricao || 'Despesa via assistente (demonstração)',
          categoria: previa.categoria || 'Assistente', valor: num(previa.valor),
          dataVencimento: previa.dataVencimento || new Date().toISOString(),
          status: 'pendente', obra: idDe(previa.obra) || '', fornecedor: previa.fornecedor || '',
          formaPagamento: previa.formaPagamento || 'boleto', observacoes: 'Lançado pelo assistente na demonstração.'
        };
        db.financeiro.unshift(lanc);
        resultados.push({ sucesso: true, tipo: 'despesa', descricao: lanc.descricao, valor: lanc.valor, id: lanc._id });
      }
      if (!resultados.length) resultados.push({ sucesso: true, descricao: 'Prévia executada na demonstração.' });
      salvarDb(db);
      data = { resultados, demo: true };
    } else data = { ok: true, demo: true };
    return responder();
  }

  if (recurso === 'whatsapp') {
    if (id === 'status') data = { conectado: true, demo: true, numero: '(19) 99876-1122', status: 'demonstração', mensagem: 'WhatsApp em modo demonstração — nenhuma mensagem real é enviada.' };
    else if (id === 'testar') data = { ok: true, demo: true, message: 'Teste simulado na demonstração. Nenhuma mensagem real foi enviada.' };
    else data = { ok: true, demo: true };
    return responder();
  }

  // ---- Obras: etapas e relatório ----
  if (recurso === 'obras' && id && acao === 'etapas') {
    if (metodo === 'get') {
      data = (db.etapas || []).filter((e) => String(e.obra) === String(id)).map((e) => clone(e));
    } else if (metodo === 'post') {
      const etapa = { _id: novoId('etp'), obra: id, descricao: body.descricao || 'Nova etapa', unidade: body.unidade || 'vb', quantidadeTotal: num(body.quantidadeTotal) || 1, quantidadeMedida: 0, precoUnitario: num(body.precoUnitario), status: 'nao_iniciada' };
      db.etapas = db.etapas || [];
      db.etapas.push(etapa);
      salvarDb(db);
      status = 201; data = etapa;
    } else if (extra && metodo === 'put') {
      const etapa = achar('etapas', extra);
      if (etapa) Object.assign(etapa, body);
      salvarDb(db);
      data = etapa || { ok: true };
    } else if (extra && metodo === 'delete') {
      db.etapas = (db.etapas || []).filter((e) => String(e._id) !== String(extra));
      salvarDb(db);
      data = { ok: true };
    }
    return responder();
  }
  if (recurso === 'obras' && id && acao === 'relatorio') {
    const obra = achar('obras', id);
    data = {
      obra: obra ? apresentar(db, 'obras', obra) : null,
      periodo: { inicio: query.inicio || null, fim: query.fim || null },
      medicoes: (db.medicoes || []).filter((m) => String(idDe(m.obra)) === String(id)).map((m) => popular(db, clone(m))),
      lancamentos: (db.financeiro || []).filter((l) => String(idDe(l.obra)) === String(id)).map((l) => popular(db, clone(l))),
      estoque: (db.materiais || []).map((m) => ({
        _id: m._id, nome: m.nome, unidade: m.unidade, estoqueAtual: m.estoqueAtual, estoqueMinimo: m.estoqueMinimo,
        movimentosPeriodo: (m.movimentos || []).filter((mv) => String(idDe(mv.obra)) === String(id))
      }))
    };
    return responder();
  }

  // ---- Medições ----
  if (recurso === 'medicoes' && metodo === 'post' && id === 'batch') {
    const criadas = [];
    for (const med of body.medicoes || []) {
      const etapa = achar('etapas', med.etapa);
      if (etapa) etapa.quantidadeMedida = num(etapa.quantidadeMedida) + num(med.quantidade);
      const doc = { _id: novoId('med'), obra: med.obra, etapa: med.etapa, quantidade: num(med.quantidade), data: med.data || new Date().toISOString(), responsavel: med.responsavel || usuarioDemo.nome, observacao: med.observacao || '' };
      db.medicoes.unshift(doc);
      criadas.push(popular(db, clone(doc)));
    }
    salvarDb(db);
    data = { criadas, erros: [] };
    return responder();
  }
  if (recurso === 'medicoes' && metodo === 'post' && !id) {
    const etapa = achar('etapas', body.etapa);
    if (etapa) {
      etapa.quantidadeMedida = Math.min(num(etapa.quantidadeTotal), num(etapa.quantidadeMedida) + num(body.quantidade));
      etapa.status = etapa.quantidadeMedida >= num(etapa.quantidadeTotal) ? 'concluida' : 'em_andamento';
    }
    const medicao = { _id: novoId('med'), obra: body.obra, etapa: body.etapa, quantidade: num(body.quantidade), data: body.data || new Date().toISOString(), responsavel: body.responsavel || usuarioDemo.nome, observacao: body.observacao || '' };
    db.medicoes = db.medicoes || [];
    db.medicoes.unshift(medicao);
    salvarDb(db);
    status = 201;
    data = { medicao: popular(db, clone(medicao)), etapa: clone(etapa || {}), sugestoesEstoque: [] };
    return responder();
  }
  if (recurso === 'medicoes' && id && acao === 'baixa-estoque') {
    const material = achar('materiais', body.material);
    data = { material: material ? clone(material) : null, quantidade: 0, demo: true };
    return responder();
  }

  // ---- Resumos e ações específicas ----
  if (recurso === 'cheques' && id === 'resumo' && metodo === 'get') {
    const soma = (st) => {
      const docs = (db.cheques || []).filter((c) => c.status === st);
      return { total: docs.reduce((s, c) => s + num(c.valor), 0), count: docs.length };
    };
    data = { emDia: soma('em_dia'), pagos: soma('pago'), emAtraso: soma('em_atraso'), devolvidos: soma('devolvido'), sustados: soma('sustado') };
    return responder();
  }
  if (recurso === 'cheques' && id && acao === 'baixar') {
    const cheque = achar('cheques', id);
    if (cheque) {
      cheque.status = 'pago';
      cheque.dataPagamento = body.dataPagamento || new Date().toISOString();
      if (body.contaBancaria) cheque.contaBancaria = body.contaBancaria;
      movimentoBancario(db, cheque.contaBancaria, 'debito', cheque.valor, `Cheque ${cheque.numeroFolha} — ${cheque.favorecido}`);
      salvarDb(db);
    }
    data = cheque ? apresentar(db, 'cheques', cheque) : { ok: true };
    return responder();
  }
  if (recurso === 'financeiro' && id && acao === 'baixar') {
    const lanc = achar('financeiro', id);
    if (lanc) { baixarLancamento(db, lanc, body); salvarDb(db); }
    data = lanc ? apresentar(db, 'financeiro', lanc) : { ok: true };
    return responder();
  }
  if (recurso === 'acordos' && id && acao === 'resumo') {
    const acordo = achar('acordos', id);
    const parcelas = (db['parcelas-acordo'] || []).filter((p) => String(p.acordo) === String(id));
    const valorPago = parcelas.filter((p) => p.status === 'pago').reduce((s, p) => s + num(p.valor), 0);
    data = {
      acordo: acordo ? apresentar(db, 'acordos', acordo) : null,
      debitos: (db['debitos-originais'] || []).filter((d) => String(d.acordo) === String(id)).map((d) => popular(db, clone(d))),
      parcelas: parcelas.map((p) => popular(db, clone(p))),
      valorTotalDebito: num(acordo?.valorTotalDebito),
      valorTotalAcordo: num(acordo?.valorTotalAcordo),
      valorPago,
      saldo: num(acordo?.valorTotalAcordo) - valorPago
    };
    return responder();
  }
  if (recurso === 'acordos' && id && ['debitos', 'parcelas', 'gerar-parcelas'].includes(acao) && metodo === 'post') {
    const acordo = achar('acordos', id);
    if (acao === 'debitos') {
      const doc = { _id: novoId('deb'), acordo: id, status: 'acordado', ...body };
      db['debitos-originais'].push(doc);
      if (acordo) acordo.valorTotalDebito = num(acordo.valorTotalDebito) + num(body.valor);
      salvarDb(db);
      status = 201; data = popular(db, clone(doc));
    } else if (acao === 'parcelas') {
      const doc = { _id: novoId('par'), acordo: id, status: 'pendente', ...body };
      db['parcelas-acordo'].push(doc);
      salvarDb(db);
      status = 201; data = popular(db, clone(doc));
    } else {
      const qtd = Math.max(1, parseInt(body.quantidadeParcelas || body.numeroParcelas || body.parcelas, 10) || 6);
      const total = num(body.valorTotal || acordo?.valorTotalAcordo);
      const primeira = body.dataPrimeiroVencimento ? new Date(body.dataPrimeiroVencimento) : new Date();
      db['parcelas-acordo'] = (db['parcelas-acordo'] || []).filter((p) => String(p.acordo) !== String(id) || p.status === 'pago');
      const novas = [];
      for (let i = 0; i < qtd; i += 1) {
        const venc = new Date(primeira); venc.setMonth(venc.getMonth() + i);
        const doc = { _id: novoId('par'), acordo: id, numero: i + 1, numeroDocumento: `ACO-${i + 1}/${qtd}`, valor: Math.round((total / qtd) * 100) / 100, dataVencimento: venc.toISOString(), status: 'pendente' };
        db['parcelas-acordo'].push(doc);
        novas.push(doc);
      }
      salvarDb(db);
      status = 201; data = novas;
    }
    return responder();
  }
  if (recurso === 'parcelas-acordo' && id && acao === 'baixar') {
    const parcela = achar('parcelas-acordo', id);
    if (parcela) {
      parcela.status = 'pago';
      parcela.dataPagamento = body.dataPagamento || new Date().toISOString();
      if (body.contaBancaria) parcela.contaBancaria = body.contaBancaria;
      movimentoBancario(db, parcela.contaBancaria, 'debito', parcela.valor, `Parcela de acordo ${parcela.numeroDocumento || ''}`);
      const acordo = achar('acordos', parcela.acordo);
      if (acordo) {
        acordo.valorPago = (db['parcelas-acordo'] || []).filter((p) => String(p.acordo) === String(acordo._id) && p.status === 'pago').reduce((s, p) => s + num(p.valor), 0);
        acordo.status = acordo.valorPago >= num(acordo.valorTotalAcordo) ? 'quitado' : 'ativo';
      }
      salvarDb(db);
    }
    data = parcela ? popular(db, clone(parcela)) : { ok: true };
    return responder();
  }
  if (recurso === 'reembolsos' && id && acao === 'resumo') {
    const reembolso = achar('reembolsos', id);
    const itens = (db['itens-reembolso'] || []).filter((i) => String(i.reembolso) === String(id));
    const pagamentos = (db['pagamentos-reembolso'] || []).filter((p) => String(p.reembolso) === String(id));
    const valorTotal = itens.reduce((s, i) => s + num(i.valor), 0) || num(reembolso?.valorTotal);
    const valorPago = pagamentos.reduce((s, p) => s + num(p.valor), 0);
    data = {
      reembolso: reembolso ? apresentar(db, 'reembolsos', reembolso) : null,
      itens: itens.map((i) => popular(db, clone(i))),
      pagamentos: pagamentos.map((p) => popular(db, clone(p))),
      valorTotal, valorPago, saldo: valorTotal - valorPago
    };
    return responder();
  }
  if (recurso === 'reembolsos' && id && ['itens', 'pagamentos'].includes(acao) && metodo === 'post') {
    const colecao = acao === 'itens' ? 'itens-reembolso' : 'pagamentos-reembolso';
    const doc = { _id: novoId(acao === 'itens' ? 'itr' : 'pgr'), reembolso: id, ...body };
    db[colecao] = db[colecao] || [];
    db[colecao].push(doc);
    const reembolso = achar('reembolsos', id);
    if (reembolso) {
      reembolso.valorTotal = (db['itens-reembolso'] || []).filter((i) => String(i.reembolso) === String(id)).reduce((s, i) => s + num(i.valor), 0);
      reembolso.valorPago = (db['pagamentos-reembolso'] || []).filter((p) => String(p.reembolso) === String(id)).reduce((s, p) => s + num(p.valor), 0);
      reembolso.status = reembolso.valorPago >= reembolso.valorTotal && reembolso.valorTotal > 0 ? 'pago' : reembolso.valorPago > 0 ? 'parcial' : 'pendente';
    }
    salvarDb(db);
    status = 201; data = popular(db, clone(doc));
    return responder();
  }
  if (recurso === 'itens-reembolso' && id && acao === 'criar-despesa') {
    const item = achar('itens-reembolso', id);
    const despesa = {
      _id: novoId('lan'), tipo: 'pagar',
      descricao: body.descricao || `Reembolso — ${item?.descricao || 'despesa'}`,
      categoria: body.categoria || 'Reembolso', valor: num(item?.valor),
      dataVencimento: item?.dataDespesa || new Date().toISOString(), status: 'pendente',
      obra: item?.centroCusto || '', fornecedor: item?.beneficiario || 'Reembolso',
      formaPagamento: body.formaPagamento || 'pix', observacoes: 'Despesa criada a partir de item de reembolso (demonstração).'
    };
    db.financeiro.unshift(despesa);
    if (item) item.despesaVinculada = despesa._id;
    salvarDb(db);
    status = 201;
    data = { item: item ? popular(db, clone(item)) : null, despesa: popular(db, clone(despesa)) };
    return responder();
  }
  if (recurso === 'contratos-empreiteiro' && id && (acao === 'resumo' || acao === 'movimentos')) {
    const contrato = achar('contratos-empreiteiro', id);
    const movimentos = (db['movimentos-empreiteiro'] || []).filter((m) => String(m.contrato) === String(id));
    if (acao === 'movimentos') data = movimentos.map((m) => clone(m));
    else {
      const medido = movimentos.filter((m) => m.tipo === 'medicao').reduce((s, m) => s + num(m.valor), 0);
      const pago = movimentos.filter((m) => m.tipo === 'pagamento').reduce((s, m) => s + num(m.valor), 0);
      data = {
        contrato: contrato ? apresentar(db, 'contratos-empreiteiro', contrato) : null,
        movimentos: movimentos.map((m) => clone(m)),
        valorTotal: num(contrato?.valorTotal), valorMedido: medido, valorPago: pago,
        saldo: num(contrato?.valorTotal) - pago
      };
    }
    return responder();
  }
  if (recurso === 'contas-bancarias' && id && acao === 'movimentos') {
    data = (db['movimentos-bancarios'] || [])
      .filter((m) => String(idDe(m.contaBancaria)) === String(id))
      .map((m) => {
        const lanc = achar('financeiro', m.lancamento);
        return { ...clone(m), lancamento: lanc ? { _id: lanc._id, tipo: lanc.tipo, descricao: lanc.descricao } : m.lancamento };
      });
    return responder();
  }
  if (recurso === 'recebiveis-obra' && id === 'obra' && extra === 'resumo') {
    const obraId = acao;
    const obra = achar('obras', obraId);
    const recebiveis = (db['recebiveis-obra'] || []).filter((r) => String(idDe(r.obra)) === String(obraId));
    const contrato = (db.contratos || []).find((c) => String(idDe(c.obra)) === String(obraId));
    const totalMedido = recebiveis.reduce((s, r) => s + num(r.valorMedicao), 0);
    const totalRecebido = recebiveis.reduce((s, r) => s + num(r.valorRecebido), 0);
    data = {
      obra: obra ? { _id: obra._id, nome: obra.nome, codigo: obra.codigo } : null,
      contrato: contrato ? { _id: contrato._id, numero: contrato.numero, valorTotal: contrato.valorTotal } : null,
      valorOriginalContrato: num(contrato?.valorTotal), aditivos: 0,
      valorTotalContrato: num(contrato?.valorTotal),
      totalMedido, totalRecebido,
      saldoContrato: num(contrato?.valorTotal) - totalRecebido,
      recebiveis: recebiveis.map((r) => apresentar(db, 'recebiveis-obra', r))
    };
    return responder();
  }
  if (recurso === 'recebiveis-obra' && id && acao === 'receber') {
    const rec = achar('recebiveis-obra', id);
    if (rec) {
      const valor = num(body.valorRecebido ?? body.valor ?? rec.valorMedicao);
      rec.valorRecebido = Math.min(num(rec.valorMedicao), num(rec.valorRecebido) + (body.valorRecebido !== undefined && num(body.valorRecebido) > num(rec.valorRecebido) ? num(body.valorRecebido) - num(rec.valorRecebido) : valor));
      rec.dataRecebimento = body.dataRecebimento || new Date().toISOString();
      rec.status = rec.valorRecebido >= num(rec.valorMedicao) ? 'recebido_total' : 'recebido_parcial';
      movimentoBancario(db, body.contaBancaria, 'credito', valor, `Recebimento ${rec.numeroNF || ''}`.trim());
      salvarDb(db);
    }
    data = rec ? apresentar(db, 'recebiveis-obra', rec) : { ok: true };
    return responder();
  }
  if (recurso === 'compras' && id && acao === 'receber') {
    const compra = achar('compras', id);
    if (compra) {
      compra.status = 'recebido';
      compra.dataRecebimento = new Date().toISOString();
      for (const item of compra.itens || []) {
        const matId = idDe(item.materialVinculado);
        const mat = matId && achar('materiais', matId);
        if (mat) {
          mat.estoqueAtual = num(mat.estoqueAtual) + num(item.quantidade);
          mat.movimentos = mat.movimentos || [];
          mat.movimentos.unshift({ _id: novoId('movm'), tipo: 'entrada', quantidade: num(item.quantidade), data: new Date().toISOString(), obra: idDe(compra.obra) || '', observacao: `Recebimento do pedido ${compra.numero || ''}` });
        }
      }
      db.financeiro.unshift({
        _id: novoId('lan'), tipo: 'pagar', descricao: `Pedido de compra ${compra.numero || ''}`.trim(),
        categoria: 'Materiais', valor: num(compra.valorTotal),
        dataVencimento: body.dataVencimento || new Date(Date.now() + 30 * 86400000).toISOString(),
        status: 'pendente', obra: idDe(compra.obra) || '', fornecedor: idDe(compra.fornecedor) || '',
        formaPagamento: 'boleto', observacoes: 'Gerado no recebimento da compra (demonstração).'
      });
      salvarDb(db);
    }
    data = compra ? apresentar(db, 'compras', compra) : { ok: true };
    return responder();
  }
  if (recurso === 'materiais' && id && acao === 'movimento') {
    const mat = achar('materiais', id);
    if (mat) {
      const qtd = num(body.quantidade);
      mat.estoqueAtual = Math.max(0, num(mat.estoqueAtual) + (body.tipo === 'saida' ? -qtd : qtd));
      mat.movimentos = mat.movimentos || [];
      mat.movimentos.unshift({ _id: novoId('movm'), tipo: body.tipo || 'entrada', quantidade: qtd, data: new Date().toISOString(), obra: body.obra || '', observacao: body.observacao || '' });
      salvarDb(db);
    }
    data = mat ? apresentar(db, 'materiais', mat) : { ok: true };
    return responder();
  }
  if (recurso === 'orcamentos' && id && acao === 'gerar-contrato') {
    const orc = achar('orcamentos', id);
    const valorTotal = (orc?.itens || []).reduce((s, i) => s + num(i.subtotal || num(i.quantidade) * num(i.custoUnitario)), 0);
    const contrato = {
      _id: novoId('con'), numero: `CT-DEMO-${String((db.contratos || []).length + 1).padStart(3, '0')}`,
      obra: idDe(orc?.obra) || '', cliente: idDe(orc?.cliente) || '', orcamento: id,
      valorTotal, numeroParcelas: parseInt(body.numeroParcelas, 10) || 1,
      dataPrimeiroVencimento: body.dataPrimeiroVencimento || null,
      objeto: orc?.descricao || 'Contrato gerado do orçamento (demonstração)',
      dataAssinatura: new Date().toISOString(), dataInicio: new Date().toISOString(),
      status: 'ativo', observacoes: 'Gerado a partir do orçamento na demonstração.'
    };
    db.contratos.unshift(contrato);
    if (orc) orc.status = 'aprovado';
    salvarDb(db);
    status = 201;
    data = apresentar(db, 'contratos', contrato);
    return responder();
  }
  if (recurso === 'usuarios' && id && acao === 'convite') {
    data = { ok: true, message: 'Convite simulado na demonstração — nenhum e-mail real foi enviado.' };
    return responder();
  }
  if (recurso === 'usuario-whatsapp' && id === 'disparar-briefing') {
    data = { ok: true, demo: true, enviados: (db['usuario-whatsapp'] || []).filter((u) => u.ativo).length, pulados: 0, erros: 0 };
    return responder();
  }

  // ---- CRUD genérico ----
  if (COLECOES.includes(recurso)) {
    db[recurso] = db[recurso] || [];
    if (metodo === 'get' && !id) {
      const docs = filtrar(db[recurso], query).map((d) => apresentar(db, recurso, d));
      if (recurso === 'contas-bancarias') {
        const movs = db['movimentos-bancarios'] || [];
        data = {
          contas: docs,
          saldoTotal: docs.reduce((s, c) => s + num(c.saldoAtual), 0),
          movimentos: {
            creditos: movs.filter((m) => m.tipo === 'credito').reduce((s, m) => s + num(m.valor), 0),
            debitos: movs.filter((m) => m.tipo === 'debito').reduce((s, m) => s + num(m.valor), 0)
          }
        };
      } else data = docs;
    } else if (metodo === 'get' && id) {
      const doc = achar(recurso, id);
      data = doc ? apresentar(db, recurso, doc) : {};
    } else if (metodo === 'post' && !id) {
      const doc = { _id: novoId(recurso.slice(0, 3)), ...body };
      if (recurso === 'contas-bancarias') {
        doc.saldoInicial = num(doc.saldoInicial);
        doc.saldoAtual = doc.saldoInicial;
        if (doc.ativa === undefined) doc.ativa = true;
      }
      if (recurso === 'obras' && !doc.status) doc.status = 'planejamento';
      if (recurso === 'financeiro' && !doc.status) doc.status = 'pendente';
      if (recurso === 'materiais') { doc.movimentos = doc.movimentos || []; doc.estoqueAtual = num(doc.estoqueAtual); doc.estoqueMinimo = num(doc.estoqueMinimo); }
      if (recurso === 'usuarios') { doc.role = doc.role || 'usuario'; doc.ativo = doc.ativo !== false; delete doc.senha; }
      db[recurso].unshift(doc);
      salvarDb(db);
      status = 201;
      data = apresentar(db, recurso, doc);
    } else if ((metodo === 'put' || metodo === 'patch') && id) {
      const doc = achar(recurso, id);
      if (doc) {
        const { _id, ...resto } = body;
        Object.assign(doc, resto);
        salvarDb(db);
        data = apresentar(db, recurso, doc);
      } else data = { _id: id, ...body };
    } else if (metodo === 'delete' && id) {
      db[recurso] = db[recurso].filter((d) => String(d._id) !== String(id));
      salvarDb(db);
      data = { ok: true };
    } else {
      data = { ok: true, demo: true };
    }
    return responder();
  }

  // ---- Desconhecido: nunca quebra a tela ----
  if (metodo === 'get') data = id ? {} : [];
  else if (metodo === 'delete') data = { ok: true };
  else { status = 201; data = { _id: novoId('demo'), ...body, ok: true, demo: true }; }
  return responder();
}

export default demoAdapter;
