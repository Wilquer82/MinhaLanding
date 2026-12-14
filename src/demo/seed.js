// Seed do modo demonstração (sem backend).
// Dados fictícios, mas realistas, de uma construtora de obras públicas.
// Datas são relativas a "hoje" para o dashboard de atenção sempre ter conteúdo.

const dia = (offset) => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return d.toISOString();
};
const mes = (offset, diaDoMes = 10) => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setMonth(d.getMonth() + offset, diaDoMes);
  return d.toISOString();
};

export const usuarioDemo = {
  _id: 'user-demo-admin',
  nome: 'Administrador Demo',
  email: 'demo@construcerp.local',
  role: 'admin',
  ativo: true,
  superAdmin: false,
  trocarSenha: false,
  obras: []
};

export function criarSeed() {
  return {
    empresas: [
      { _id: 'emp-1', nome: 'Construtora Horizonte Ltda (Demo)', slug: 'horizonte-demo', plano: 'demo', ativo: true }
    ],
    usuarios: [
      { ...usuarioDemo },
      { _id: 'user-2', nome: 'Marina Costa — Engenheira', email: 'marina@demo.local', role: 'usuario', ativo: true, trocarSenha: false, obras: ['obra-1', 'obra-2'] },
      { _id: 'user-3', nome: 'Roberto Alves — Financeiro', email: 'roberto@demo.local', role: 'usuario', ativo: true, trocarSenha: false, obras: [] }
    ],
    clientes: [
      { _id: 'cli-1', nome: 'Prefeitura Municipal de Lindóia', documento: '45.678.912/0001-10', email: 'obras@lindoia.sp.gov.br', telefone: '(19) 3898-1000', endereco: 'Praça das Águas, 100', cidade: 'Lindóia', uf: 'SP', observacoes: 'Contrato de reforma escolar e pavimentação.' },
      { _id: 'cli-2', nome: 'Prefeitura Municipal de Águas de Lindóia', documento: '46.439.683/0001-89', email: 'engenharia@aguasdelindoia.sp.gov.br', telefone: '(19) 3824-2000', endereco: 'Av. Brasil, 500', cidade: 'Águas de Lindóia', uf: 'SP', observacoes: '' },
      { _id: 'cli-3', nome: 'Prefeitura Municipal de Serra Negra', documento: '44.847.663/0001-11', email: 'obras@serranegra.sp.gov.br', telefone: '(19) 3892-3000', endereco: 'Rua Sete de Setembro, 80', cidade: 'Serra Negra', uf: 'SP', observacoes: '' },
      { _id: 'cli-4', nome: 'Condomínio Residencial Serra Azul', documento: '12.345.678/0001-90', email: 'sindico@serraazul.local', telefone: '(19) 99876-5432', endereco: 'Estrada do Morro, km 3', cidade: 'Monte Alegre do Sul', uf: 'SP', observacoes: 'Obra privada em planejamento.' }
    ],
    obras: [
      { _id: 'obra-1', codigo: 'OBR-2026-001', nome: 'UBS Dom Bruno', descricao: 'Reforma completa: telhado, elétrica, pintura e acessibilidade.', endereco: 'Rua das Palmeiras, 220', cidade: 'Hortolândia', uf: 'SP', cliente: 'cli-1', status: 'em_andamento', valorOrcamento: 1850000, dataInicio: mes(-4, 5), dataPrevisaoFim: mes(3, 20), responsavel: 'Marina Costa', percentualConclusao: 62, percentualFisico: 62, percentualFinanceiro: 58 },
      { _id: 'obra-2', codigo: 'OBR-2026-002', nome: 'CAPS Vida', descricao: 'Pavimento intertravado, galeria pluvial e calçadas acessíveis.', endereco: 'Rua das Flores', cidade: 'Hortolândia', uf: 'SP', cliente: 'cli-2', status: 'em_andamento', valorOrcamento: 1240000, dataInicio: mes(-2, 12), dataPrevisaoFim: mes(4, 15), responsavel: 'Carlos Silva', percentualConclusao: 34, percentualFisico: 34, percentualFinanceiro: 41 },
      { _id: 'obra-3', codigo: 'OBR-2026-003', nome: 'Quadra Villagio', descricao: 'Unidade básica de saúde com 420 m².', endereco: 'Av. Primavera, 900', cidade: 'Hortolândia', uf: 'SP', cliente: 'cli-3', status: 'em_andamento', valorOrcamento: 2980000, dataInicio: mes(-7, 8), dataPrevisaoFim: dia(18), responsavel: 'Marina Costa', percentualConclusao: 81, percentualFisico: 81, percentualFinanceiro: 77 },
      { _id: 'obra-4', codigo: 'OBR-2026-004', nome: 'Creche Escola', descricao: 'Portaria, muro perimetral e iluminação.', endereco: 'Estrada do Morro, km 3', cidade: 'Santa Bárbara d\'Oeste', uf: 'SP', cliente: 'cli-4', status: 'planejamento', valorOrcamento: 460000, dataInicio: mes(1, 5), dataPrevisaoFim: mes(6, 5), responsavel: 'Carlos Silva', percentualConclusao: 0, percentualFisico: 0, percentualFinanceiro: 0 },
      { _id: 'obra-5', codigo: 'OBR-2026-005', nome: 'Creche Escola', descricao: 'Obra pública em andamento.', endereco: '', cidade: 'Guareí', uf: 'SP', cliente: 'cli-1', status: 'em_andamento', valorOrcamento: 0, dataInicio: mes(-2, 10), dataPrevisaoFim: mes(6, 20), responsavel: '', percentualConclusao: 0, percentualFisico: 0, percentualFinanceiro: 0 },
      { _id: 'obra-6', codigo: 'OBR-2026-006', nome: 'CAPS J', descricao: 'Obra pública em andamento.', endereco: '', cidade: 'Mogi Guaçu', uf: 'SP', cliente: 'cli-1', status: 'em_andamento', valorOrcamento: 0, dataInicio: mes(-2, 10), dataPrevisaoFim: mes(6, 20), responsavel: '', percentualConclusao: 0, percentualFisico: 0, percentualFinanceiro: 0 },
      { _id: 'obra-7', codigo: 'OBR-2026-007', nome: 'Estádio Camacho', descricao: 'Obra pública em andamento.', endereco: '', cidade: 'Mogi Guaçu', uf: 'SP', cliente: 'cli-1', status: 'em_andamento', valorOrcamento: 0, dataInicio: mes(-2, 10), dataPrevisaoFim: mes(6, 20), responsavel: '', percentualConclusao: 0, percentualFisico: 0, percentualFinanceiro: 0 },
      { _id: 'obra-8', codigo: 'OBR-2026-008', nome: 'Quadra', descricao: 'Obra pública em andamento.', endereco: '', cidade: 'Bueno Brandão', uf: 'SP', cliente: 'cli-1', status: 'em_andamento', valorOrcamento: 0, dataInicio: mes(-2, 10), dataPrevisaoFim: mes(6, 20), responsavel: '', percentualConclusao: 0, percentualFisico: 0, percentualFinanceiro: 0 },
      { _id: 'obra-9', codigo: 'OBR-2026-009', nome: 'Creche Escola', descricao: 'Obra pública em andamento.', endereco: '', cidade: 'Votorantim', uf: 'SP', cliente: 'cli-1', status: 'em_andamento', valorOrcamento: 0, dataInicio: mes(-2, 10), dataPrevisaoFim: mes(6, 20), responsavel: '', percentualConclusao: 0, percentualFisico: 0, percentualFinanceiro: 0 },
      { _id: 'obra-10', codigo: 'OBR-2026-010', nome: 'Prédio TILSP UFSCar', descricao: 'Obra pública em andamento.', endereco: '', cidade: 'São Carlos', uf: 'SP', cliente: 'cli-1', status: 'em_andamento', valorOrcamento: 0, dataInicio: mes(-2, 10), dataPrevisaoFim: mes(6, 20), responsavel: '', percentualConclusao: 0, percentualFisico: 0, percentualFinanceiro: 0 }
    ],
    etapas: [
      { _id: 'etp-1', obra: 'obra-1', descricao: 'Demolição e remoção de entulho', unidade: 'vb', quantidadeTotal: 1, quantidadeMedida: 1, precoUnitario: 85000, status: 'concluida' },
      { _id: 'etp-2', obra: 'obra-1', descricao: 'Estrutura e telhado metálico', unidade: 'm2', quantidadeTotal: 1200, quantidadeMedida: 1200, precoUnitario: 310, status: 'concluida' },
      { _id: 'etp-3', obra: 'obra-1', descricao: 'Instalações elétricas e hidráulicas', unidade: 'vb', quantidadeTotal: 1, quantidadeMedida: 0.7, precoUnitario: 420000, status: 'em_andamento' },
      { _id: 'etp-4', obra: 'obra-1', descricao: 'Acabamento, pintura e acessibilidade', unidade: 'm2', quantidadeTotal: 2400, quantidadeMedida: 600, precoUnitario: 145, status: 'em_andamento' },
      { _id: 'etp-5', obra: 'obra-2', descricao: 'Terraplenagem e base', unidade: 'm3', quantidadeTotal: 1800, quantidadeMedida: 1800, precoUnitario: 95, status: 'concluida' },
      { _id: 'etp-6', obra: 'obra-2', descricao: 'Galeria pluvial', unidade: 'm', quantidadeTotal: 640, quantidadeMedida: 410, precoUnitario: 620, status: 'em_andamento' },
      { _id: 'etp-7', obra: 'obra-2', descricao: 'Pavimento intertravado', unidade: 'm2', quantidadeTotal: 5200, quantidadeMedida: 900, precoUnitario: 88, status: 'em_andamento' },
      { _id: 'etp-8', obra: 'obra-3', descricao: 'Fundação e estrutura', unidade: 'vb', quantidadeTotal: 1, quantidadeMedida: 1, precoUnitario: 980000, status: 'concluida' },
      { _id: 'etp-9', obra: 'obra-3', descricao: 'Alvenaria e cobertura', unidade: 'm2', quantidadeTotal: 420, quantidadeMedida: 420, precoUnitario: 1900, status: 'concluida' },
      { _id: 'etp-10', obra: 'obra-3', descricao: 'Acabamento e instalações especiais', unidade: 'vb', quantidadeTotal: 1, quantidadeMedida: 0.55, precoUnitario: 760000, status: 'em_andamento' }
    ],
    medicoes: [
      { _id: 'med-1', obra: 'obra-1', etapa: 'etp-3', quantidade: 0.2, data: dia(-12), responsavel: 'Marina Costa', observacao: 'Medição mensal nº 4' },
      { _id: 'med-2', obra: 'obra-1', etapa: 'etp-4', quantidade: 600, data: dia(-5), responsavel: 'Marina Costa', observacao: 'Pintura das salas do bloco A' },
      { _id: 'med-3', obra: 'obra-2', etapa: 'etp-6', quantidade: 180, data: dia(-8), responsavel: 'Carlos Silva', observacao: 'Trecho entre PV-04 e PV-09' },
      { _id: 'med-4', obra: 'obra-3', etapa: 'etp-10', quantidade: 0.25, data: dia(-3), responsavel: 'Marina Costa', observacao: 'Medição mensal nº 7' }
    ],
    contratos: [
      { _id: 'con-1', numero: 'CT-045/2026', obra: 'obra-1', cliente: 'cli-1', valorTotal: 1850000, numeroParcelas: 8, objeto: 'Reforma da Escola Municipal Monteiro Lobato', dataAssinatura: mes(-4, 2), dataInicio: mes(-4, 5), dataFim: mes(3, 20), status: 'ativo', observacoes: 'Medições mensais, pagamento em 30 dias.' },
      { _id: 'con-2', numero: 'CT-078/2026', obra: 'obra-2', cliente: 'cli-2', valorTotal: 1240000, numeroParcelas: 6, objeto: 'Pavimentação e drenagem da Rua das Flores', dataAssinatura: mes(-2, 10), dataInicio: mes(-2, 12), dataFim: mes(4, 15), status: 'ativo', observacoes: '' },
      { _id: 'con-3', numero: 'CT-012/2026', obra: 'obra-3', cliente: 'cli-3', valorTotal: 2980000, numeroParcelas: 10, objeto: 'Construção da UBS Jardim Primavera', dataAssinatura: mes(-7, 5), dataInicio: mes(-7, 8), dataFim: dia(18), status: 'ativo', observacoes: 'Prazo apertado: entrega em 18 dias.' }
    ],
    financeiro: [
      { _id: 'lan-1', tipo: 'receber', descricao: 'Medição nº 4 — Escola Monteiro Lobato', categoria: 'Medição', valor: 231250, dataVencimento: dia(-6), status: 'pendente', obra: 'obra-1', cliente: 'cli-1', contrato: 'con-1', formaPagamento: 'transferencia', observacoes: 'Aguardando pagamento da prefeitura (vencido).' },
      { _id: 'lan-2', tipo: 'receber', descricao: 'Medição nº 7 — UBS Jardim Primavera', categoria: 'Medição', valor: 298000, dataVencimento: dia(9), status: 'pendente', obra: 'obra-3', cliente: 'cli-3', contrato: 'con-3', formaPagamento: 'transferencia', observacoes: '' },
      { _id: 'lan-3', tipo: 'receber', descricao: 'Medição nº 2 — Pavimentação Rua das Flores', categoria: 'Medição', valor: 186000, dataVencimento: dia(16), status: 'pendente', obra: 'obra-2', cliente: 'cli-2', contrato: 'con-2', formaPagamento: 'transferencia', observacoes: '' },
      { _id: 'lan-4', tipo: 'receber', descricao: 'Medição nº 3 — Escola Monteiro Lobato', categoria: 'Medição', valor: 231250, dataVencimento: mes(-1, 15), dataPagamento: mes(-1, 18), status: 'pago', obra: 'obra-1', cliente: 'cli-1', contrato: 'con-1', contaBancaria: 'conta-1', formaPagamento: 'transferencia', observacoes: '' },
      { _id: 'lan-5', tipo: 'pagar', descricao: 'Cimento CP-II — 400 sacos', categoria: 'Materiais', valor: 16800, dataVencimento: dia(2), status: 'pendente', obra: 'obra-1', fornecedor: 'for-1', formaPagamento: 'boleto', observacoes: '' },
      { _id: 'lan-6', tipo: 'pagar', descricao: 'Folha de pagamento — equipe de obra', categoria: 'Mão de obra', valor: 96400, dataVencimento: dia(4), status: 'pendente', obra: 'obra-3', fornecedor: '', formaPagamento: 'transferencia', observacoes: '' },
      { _id: 'lan-7', tipo: 'pagar', descricao: 'Aluguel de retroescavadeira', categoria: 'Equipamentos', valor: 14500, dataVencimento: dia(-3), status: 'pendente', obra: 'obra-2', fornecedor: 'for-3', formaPagamento: 'boleto', observacoes: 'Vencido — renegociar.' },
      { _id: 'lan-8', tipo: 'pagar', descricao: 'Aço CA-50 — 6 toneladas', categoria: 'Materiais', valor: 38900, dataVencimento: dia(11), status: 'pendente', obra: 'obra-3', fornecedor: 'for-2', formaPagamento: 'boleto', observacoes: '' },
      { _id: 'lan-9', tipo: 'pagar', descricao: 'Combustível — frota e gerador', categoria: 'Combustível', valor: 6200, dataVencimento: dia(1), status: 'pendente', obra: 'obra-2', fornecedor: 'for-4', formaPagamento: 'cartao', observacoes: '' },
      { _id: 'lan-10', tipo: 'pagar', descricao: 'EPIs e uniformes', categoria: 'Segurança', valor: 8450, dataVencimento: mes(-1, 20), dataPagamento: mes(-1, 20), status: 'pago', obra: 'obra-1', fornecedor: 'for-5', contaBancaria: 'conta-1', formaPagamento: 'pix', observacoes: '' },
      { _id: 'lan-11', tipo: 'pagar', descricao: 'Empreiteiro de alvenaria — medição quinzenal', categoria: 'Empreiteiros', valor: 42750, dataVencimento: dia(6), status: 'pendente', obra: 'obra-3', fornecedor: 'emp-1', formaPagamento: 'pix', observacoes: '' },
      { _id: 'lan-12', tipo: 'receber', descricao: 'Aditivo nº 1 — acessibilidade Escola Monteiro Lobato', categoria: 'Aditivo', valor: 94000, dataVencimento: mes(1, 15), status: 'pendente', obra: 'obra-1', cliente: 'cli-1', contrato: 'con-1', formaPagamento: 'transferencia', observacoes: '' }
    ],
    fornecedores: [
      { _id: 'for-1', nome: 'Depósito Central Materiais', razaoSocial: 'Depósito Central Materiais de Construção Ltda', documento: '08.765.432/0001-21', categoria: 'Materiais', email: 'vendas@depositocentral.local', telefone: '(19) 3898-4500', cidade: 'Lindóia', uf: 'SP', status: 'ativo', observacoes: '' },
      { _id: 'for-2', nome: 'Aços Serra', razaoSocial: 'Aços Serra Comércio de Ferro e Aço Ltda', documento: '11.222.333/0001-44', categoria: 'Aço', email: 'pedidos@acosserra.local', telefone: '(19) 3892-7700', cidade: 'Serra Negra', uf: 'SP', status: 'ativo', observacoes: '' },
      { _id: 'for-3', nome: 'Locadora Vale do Rio do Peixe', razaoSocial: 'Vale Locações de Máquinas Ltda', documento: '22.333.444/0001-55', categoria: 'Equipamentos', email: 'locacao@valeloc.local', telefone: '(19) 3824-9100', cidade: 'Águas de Lindóia', uf: 'SP', status: 'ativo', observacoes: '' },
      { _id: 'for-4', nome: 'Posto Estrada Real', razaoSocial: 'Posto Estrada Real Combustíveis Ltda', documento: '33.444.555/0001-66', categoria: 'Combustível', email: 'frota@postoreal.local', telefone: '(19) 3898-2200', cidade: 'Lindóia', uf: 'SP', status: 'ativo', observacoes: '' },
      { _id: 'for-5', nome: 'Segurança Total EPIs', razaoSocial: 'Segurança Total Equipamentos Ltda', documento: '44.555.666/0001-77', categoria: 'Segurança', email: 'vendas@segtotal.local', telefone: '(19) 3807-3300', cidade: 'Amparo', uf: 'SP', status: 'ativo', observacoes: '' }
    ],
    materiais: [
      { _id: 'mat-1', codigo: 'MAT-001', nome: 'Cimento CP-II 50kg', categoria: 'Estrutura', unidade: 'saco', estoqueAtual: 86, estoqueMinimo: 150, custoUnitario: 42, fornecedor: 'for-1', movimentos: [{ _id: 'movm-1', tipo: 'saida', quantidade: 120, data: dia(-4), obra: 'obra-1', observacao: 'Consumo na laje do bloco B' }] },
      { _id: 'mat-2', codigo: 'MAT-002', nome: 'Aço CA-50 10mm', categoria: 'Estrutura', unidade: 'kg', estoqueAtual: 2400, estoqueMinimo: 1000, custoUnitario: 7.8, fornecedor: 'for-2', movimentos: [] },
      { _id: 'mat-3', codigo: 'MAT-003', nome: 'Bloco cerâmico 14x19x29', categoria: 'Alvenaria', unidade: 'un', estoqueAtual: 3200, estoqueMinimo: 5000, custoUnitario: 1.65, fornecedor: 'for-1', movimentos: [] },
      { _id: 'mat-4', codigo: 'MAT-004', nome: 'Tinta acrílica branca 18L', categoria: 'Acabamento', unidade: 'lata', estoqueAtual: 44, estoqueMinimo: 20, custoUnitario: 289, fornecedor: 'for-1', movimentos: [] },
      { _id: 'mat-5', codigo: 'MAT-005', nome: 'Tubo PVC esgoto 100mm', categoria: 'Hidráulica', unidade: 'm', estoqueAtual: 180, estoqueMinimo: 120, custoUnitario: 23.5, fornecedor: 'for-1', movimentos: [] },
      { _id: 'mat-6', codigo: 'MAT-006', nome: 'Areia média lavada', categoria: 'Agregados', unidade: 'm3', estoqueAtual: 38, estoqueMinimo: 40, custoUnitario: 118, fornecedor: 'for-1', movimentos: [] }
    ],
    compras: [
      { _id: 'comp-1', numero: 'PC-2026-031', fornecedor: 'for-1', obra: 'obra-1', status: 'aprovado', dataPedido: dia(-2), dataEntregaPrevista: dia(3), valorTotal: 16800, observacoes: 'Cimento para a etapa de acabamento.', itens: [{ descricao: 'Cimento CP-II 50kg', unidade: 'saco', quantidade: 400, custoUnitario: 42, subtotal: 16800, materialVinculado: 'mat-1' }] },
      { _id: 'comp-2', numero: 'PC-2026-032', fornecedor: 'for-2', obra: 'obra-3', status: 'aprovado', dataPedido: dia(-6), dataEntregaPrevista: dia(5), valorTotal: 38900, observacoes: '', itens: [{ descricao: 'Aço CA-50 10mm', unidade: 'kg', quantidade: 5000, custoUnitario: 7.78, subtotal: 38900, materialVinculado: 'mat-2' }] },
      { _id: 'comp-3', numero: 'PC-2026-028', fornecedor: 'for-5', obra: 'obra-1', status: 'recebido', dataPedido: mes(-1, 12), dataEntregaPrevista: mes(-1, 18), dataRecebimento: mes(-1, 18), valorTotal: 8450, observacoes: 'EPIs da equipe.', itens: [{ descricao: 'Kit EPI completo', unidade: 'kit', quantidade: 65, custoUnitario: 130, subtotal: 8450 }] }
    ],
    empreiteiros: [
      { _id: 'emp-1', nome: 'José Ferreira Alvenaria ME', cpfCnpj: '55.666.777/0001-88', telefone: '(19) 99711-2233', email: 'jose.ferreira@demo.local', endereco: 'Rua do Comércio, 45 — Lindóia/SP', ativo: true, observacoes: 'Equipe de 8 pedreiros.' },
      { _id: 'emp-2', nome: 'Elétrica Ramos Instalações', cpfCnpj: '66.777.888/0001-99', telefone: '(19) 99622-3344', email: 'contato@eletricaramos.local', endereco: 'Av. Central, 310 — Serra Negra/SP', ativo: true, observacoes: '' }
    ],
    'contratos-empreiteiro': [
      { _id: 'ce-1', empreiteiro: 'emp-1', obra: 'obra-3', numero: 'CE-2026-007', objeto: 'Alvenaria e reboco da UBS Jardim Primavera', valorTotal: 342000, dataInicio: mes(-3, 10), dataFim: dia(15), dataAssinatura: mes(-3, 8), status: 'ativo', observacoes: 'Pagamento por medição quinzenal.' },
      { _id: 'ce-2', empreiteiro: 'emp-2', obra: 'obra-1', numero: 'CE-2026-009', objeto: 'Instalações elétricas da Escola Monteiro Lobato', valorTotal: 188000, dataInicio: mes(-2, 15), dataFim: mes(2, 15), dataAssinatura: mes(-2, 12), status: 'ativo', observacoes: '' }
    ],
    'movimentos-empreiteiro': [
      { _id: 'mve-1', contrato: 'ce-1', tipo: 'medicao', descricao: 'Medição quinzenal 5 — reboco interno', valor: 42750, data: dia(-7), status: 'aprovado' },
      { _id: 'mve-2', contrato: 'ce-1', tipo: 'pagamento', descricao: 'Pagamento medição 4', valor: 39900, data: dia(-14), status: 'pago' },
      { _id: 'mve-3', contrato: 'ce-2', tipo: 'medicao', descricao: 'Quadro geral e circuitos bloco A', valor: 35600, data: dia(-4), status: 'aprovado' }
    ],
    colaboradores: [
      { _id: 'col-1', nome: 'Carlos Silva', cpf: '123.456.789-00', funcao: 'Engenheiro Civil', tipo: 'mensalista', salarioMensal: 11800, telefone: '(19) 99911-0001', status: 'ativo', obraAtual: 'obra-2', dataAdmissao: mes(-14, 3), documentos: [] },
      { _id: 'col-2', nome: 'João Mendes', cpf: '234.567.890-11', funcao: 'Mestre de Obras', tipo: 'mensalista', salarioMensal: 7200, telefone: '(19) 99911-0002', status: 'ativo', obraAtual: 'obra-1', dataAdmissao: mes(-20, 10), documentos: [] },
      { _id: 'col-3', nome: 'Pedro Costa', cpf: '345.678.901-22', funcao: 'Pedreiro', tipo: 'diarista', valorDiaria: 240, telefone: '(19) 99911-0003', status: 'ativo', obraAtual: 'obra-3', dataAdmissao: mes(-9, 15), documentos: [] },
      { _id: 'col-4', nome: 'Maria Santos', cpf: '456.789.012-33', funcao: 'Servente', tipo: 'diarista', valorDiaria: 160, telefone: '(19) 99911-0004', status: 'ativo', obraAtual: 'obra-1', dataAdmissao: mes(-6, 1), documentos: [] },
      { _id: 'col-5', nome: 'Lucas Ferreira', cpf: '567.890.123-44', funcao: 'Eletricista', tipo: 'diarista', valorDiaria: 270, telefone: '(19) 99911-0005', status: 'ativo', obraAtual: 'obra-1', dataAdmissao: mes(-11, 20), documentos: [] }
    ],
    cheques: [
      { _id: 'chq-1', numeroFolha: '000123', banco: 'Banco do Brasil', agencia: '1234-5', conta: '56789-0', favorecido: 'Depósito Central Materiais', cpfCnpjFavorecido: '08.765.432/0001-21', centroCusto: 'obra-1', dataVencimento: dia(7), valor: 12400, status: 'em_dia', forma: 'nominal', observacao: 'Material de acabamento', contaBancaria: 'conta-1' },
      { _id: 'chq-2', numeroFolha: '000124', banco: 'Banco do Brasil', agencia: '1234-5', conta: '56789-0', favorecido: 'Locadora Vale do Rio do Peixe', cpfCnpjFavorecido: '22.333.444/0001-55', centroCusto: 'obra-2', dataVencimento: dia(-2), valor: 9800, status: 'em_atraso', forma: 'nominal', observacao: 'Locação de escavadeira', contaBancaria: 'conta-1' },
      { _id: 'chq-3', numeroFolha: '000118', banco: 'Banco do Brasil', agencia: '1234-5', conta: '56789-0', favorecido: 'Aços Serra', cpfCnpjFavorecido: '11.222.333/0001-44', centroCusto: 'obra-3', dataVencimento: mes(-1, 25), dataPagamento: mes(-1, 25), valor: 21500, status: 'pago', forma: 'nominal', observacao: '', contaBancaria: 'conta-1' }
    ],
    acordos: [
      { _id: 'aco-1', fornecedor: 'Depósito Central Materiais', fornecedorVinculado: 'for-1', centroCusto: 'obra-1', valorTotalDebito: 58700, valorTotalAcordo: 52900, valorPago: 17633.34, status: 'ativo', observacoes: 'Acordo de faturas atrasadas com desconto de 10%.' }
    ],
    'debitos-originais': [
      { _id: 'deb-1', acordo: 'aco-1', descricao: 'Fatura 8812 — materiais', numeroDocumento: '8812', valor: 31200, dataVencimento: mes(-2, 10), centroCusto: 'obra-1', status: 'acordado' },
      { _id: 'deb-2', acordo: 'aco-1', descricao: 'Fatura 8930 — materiais', numeroDocumento: '8930', valor: 27500, dataVencimento: mes(-1, 10), centroCusto: 'obra-1', status: 'acordado' }
    ],
    'parcelas-acordo': [
      { _id: 'par-1', acordo: 'aco-1', numero: 1, numeroDocumento: 'ACO-1/6', valor: 8816.67, dataVencimento: mes(-1, 15), dataPagamento: mes(-1, 15), status: 'pago', contaBancaria: 'conta-1' },
      { _id: 'par-2', acordo: 'aco-1', numero: 2, numeroDocumento: 'ACO-2/6', valor: 8816.67, dataVencimento: dia(-1), dataPagamento: dia(-1), status: 'pago', contaBancaria: 'conta-1' },
      { _id: 'par-3', acordo: 'aco-1', numero: 3, numeroDocumento: 'ACO-3/6', valor: 8816.67, dataVencimento: mes(1, 15), status: 'pendente' },
      { _id: 'par-4', acordo: 'aco-1', numero: 4, numeroDocumento: 'ACO-4/6', valor: 8816.67, dataVencimento: mes(2, 15), status: 'pendente' },
      { _id: 'par-5', acordo: 'aco-1', numero: 5, numeroDocumento: 'ACO-5/6', valor: 8816.67, dataVencimento: mes(3, 15), status: 'pendente' },
      { _id: 'par-6', acordo: 'aco-1', numero: 6, numeroDocumento: 'ACO-6/6', valor: 8816.65, dataVencimento: mes(4, 15), status: 'pendente' }
    ],
    reembolsos: [
      { _id: 'ree-1', beneficiario: 'Marina Costa', documento: '321.654.987-00', centroCusto: 'obra-1', valorTotal: 1875.4, valorPago: 900, status: 'parcial', observacoes: 'Despesas de visita técnica e combustível.' }
    ],
    'itens-reembolso': [
      { _id: 'itr-1', reembolso: 'ree-1', descricao: 'Combustível — visitas às obras', categoria: 'Combustível', valor: 640.4, dataDespesa: dia(-9), beneficiario: 'Marina Costa', centroCusto: 'obra-1', status: 'aprovado' },
      { _id: 'itr-2', reembolso: 'ree-1', descricao: 'Pedágios e estacionamento', categoria: 'Transporte', valor: 235, dataDespesa: dia(-8), beneficiario: 'Marina Costa', centroCusto: 'obra-1', status: 'aprovado' },
      { _id: 'itr-3', reembolso: 'ree-1', descricao: 'Impressão de projetos (plotagem)', categoria: 'Escritório', valor: 1000, dataDespesa: dia(-4), beneficiario: 'Marina Costa', centroCusto: 'obra-3', status: 'pendente' }
    ],
    'pagamentos-reembolso': [
      { _id: 'pgr-1', reembolso: 'ree-1', valor: 900, dataPagamento: dia(-2), contaBancaria: 'conta-1', empresaPagadora: 'emp-1', formaPagamento: 'pix', observacoes: 'Pagamento parcial.' }
    ],
    'recebiveis-obra': [
      { _id: 'rec-1', obra: 'obra-1', contrato: 'con-1', dataMedicao: dia(-36), numeroNF: 'NF-e 1042', valorMedicao: 231250, valorRecebido: 231250, dataRecebimento: dia(-18), status: 'recebido_total', observacoes: 'Medição nº 3' },
      { _id: 'rec-2', obra: 'obra-1', contrato: 'con-1', dataMedicao: dia(-12), numeroNF: 'NF-e 1087', valorMedicao: 231250, valorRecebido: 0, status: 'aguardando', observacoes: 'Medição nº 4 — vencida há 6 dias' },
      { _id: 'rec-3', obra: 'obra-3', contrato: 'con-3', dataMedicao: dia(-3), numeroNF: 'NF-e 1091', valorMedicao: 298000, valorRecebido: 0, status: 'aguardando', observacoes: 'Medição nº 7' },
      { _id: 'rec-4', obra: 'obra-2', contrato: 'con-2', dataMedicao: dia(-8), numeroNF: 'NF-e 1089', valorMedicao: 186000, valorRecebido: 93000, dataRecebimento: dia(-1), status: 'recebido_parcial', observacoes: 'Medição nº 2 — 50% recebido' }
    ],
    'contas-bancarias': [
      { _id: 'conta-1', nome: 'Conta movimento', banco: 'Banco do Brasil', agencia: '1234-5', numeroConta: '56789-0', tipo: 'corrente', saldoInicial: 250000, saldoAtual: 412380.55, ativa: true },
      { _id: 'conta-2', nome: 'Conta obras públicas', banco: 'Caixa Econômica', agencia: '0987', numeroConta: '12345-6', tipo: 'corrente', saldoInicial: 80000, saldoAtual: 96540.1, ativa: true }
    ],
    'movimentos-bancarios': [
      { _id: 'mvb-1', contaBancaria: 'conta-1', lancamento: 'lan-4', tipo: 'credito', valor: 231250, data: mes(-1, 18), descricao: 'Medição nº 3 — Escola Monteiro Lobato' },
      { _id: 'mvb-2', contaBancaria: 'conta-1', lancamento: 'lan-10', tipo: 'debito', valor: 8450, data: mes(-1, 20), descricao: 'EPIs e uniformes' },
      { _id: 'mvb-3', contaBancaria: 'conta-2', tipo: 'credito', valor: 93000, data: dia(-1), descricao: 'Recebimento parcial — Pavimentação Rua das Flores' }
    ],
    orcamentos: [
      { _id: 'orc-1', obra: 'obra-4', cliente: 'cli-4', descricao: 'Portaria, muro e iluminação — Condomínio Serra Azul', status: 'aprovado', desconto: 0, acrescimo: 0, dataCriacao: dia(-20), validadeDias: 30, itens: [
        { descricao: 'Muro perimetral em bloco', unidade: 'm', quantidade: 320, custoUnitario: 685, subtotal: 219200 },
        { descricao: 'Portaria com guarita', unidade: 'vb', quantidade: 1, custoUnitario: 148000, subtotal: 148000 },
        { descricao: 'Iluminação externa LED', unidade: 'vb', quantidade: 1, custoUnitario: 92800, subtotal: 92800 }
      ] },
      { _id: 'orc-2', obra: 'obra-1', cliente: 'cli-1', descricao: 'Aditivo — rampa de acessibilidade e corrimãos', status: 'enviado', desconto: 0, acrescimo: 0, dataCriacao: dia(-6), validadeDias: 15, itens: [
        { descricao: 'Rampa de acessibilidade', unidade: 'vb', quantidade: 1, custoUnitario: 64000, subtotal: 64000 },
        { descricao: 'Corrimãos em inox', unidade: 'm', quantidade: 120, custoUnitario: 250, subtotal: 30000 }
      ] }
    ],
    'usuario-whatsapp': [
      { _id: 'uwa-1', numero: '(19) 99876-1122', numeroNormalizado: '5519998761122', nome: 'Administrador Demo', perfil: 'admin', permissoes: ['financeiro', 'obras', 'alertas'], receberAlertasProativos: true, alertasSomenteCriticos: false, ativo: true, ultimoAcesso: dia(-1) }
    ],
    lembretes: [
      { _id: 'lem-1', titulo: 'Medição nº 4 da Escola Monteiro Lobato vencida', data: dia(-6), categoria: 'financeiro', prioridade: 'critico', status: 'pendente', referenciaId: 'lan-1', autoGerado: true },
      { _id: 'lem-2', titulo: 'UBS Jardim Primavera entrega em 18 dias', data: dia(18), categoria: 'obras', prioridade: 'critico', status: 'pendente', referenciaId: 'obra-3', autoGerado: true },
      { _id: 'lem-3', titulo: 'Cimento abaixo do estoque mínimo', data: dia(0), categoria: 'obras', prioridade: 'atencao', status: 'pendente', referenciaId: 'mat-1', autoGerado: true },
      { _id: 'lem-4', titulo: 'Certidão federal vence em 12 dias', data: dia(12), categoria: 'juridico', prioridade: 'atencao', status: 'pendente', autoGerado: true },
      { _id: 'lem-5', titulo: 'ASO de Pedro Costa vence em 9 dias', data: dia(9), categoria: 'rh', prioridade: 'atencao', status: 'pendente', referenciaId: 'col-3', autoGerado: true }
    ],
    historicoAssistente: [
      { _id: 'hist-1', pergunta: 'Quais contas vencem esta semana?', resposta: 'Na demonstração: cimento (2 dias), combustível (amanhã) e folha de pagamento (4 dias).', data: dia(-1), canal: 'web' }
    ]
  };
}
