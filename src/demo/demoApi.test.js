// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { demoAdapter, resetarDemoDb, DEMO_TOKEN } from './demoApi.js';

const chamar = (method, url, data) => demoAdapter({ method, url, data, headers: {} });

describe('demoApi (modo demonstração sem backend)', () => {
  beforeEach(() => {
    sessionStorage.clear();
    resetarDemoDb();
  });

  it('login demo aceita qualquer credencial e devolve token + usuário admin', async () => {
    const { data, status } = await chamar('post', '/auth/login', { email: 'x@y.z', senha: 'qualquer' });
    expect(status).toBe(200);
    expect(data.token).toBe(DEMO_TOKEN);
    expect(data.user.role).toBe('admin');
    const me = await chamar('get', '/auth/me');
    expect(me.data.user.email).toBe(data.user.email);
  });

  it('CRUD persiste na sessão (sessionStorage)', async () => {
    const antes = await chamar('get', '/clientes');
    const criado = await chamar('post', '/clientes', { nome: 'Prefeitura de Teste', cidade: 'Itapira', uf: 'SP' });
    expect(criado.status).toBe(201);
    expect(criado.data._id).toBeTruthy();

    const depois = await chamar('get', '/clientes');
    expect(depois.data.length).toBe(antes.data.length + 1);
    expect(depois.data.some((c) => c.nome === 'Prefeitura de Teste')).toBe(true);
    expect(sessionStorage.getItem('construcerp-demo-db-v1')).toContain('Prefeitura de Teste');

    await chamar('put', `/clientes/${criado.data._id}`, { nome: 'Prefeitura de Teste Editada' });
    const editado = await chamar('get', `/clientes/${criado.data._id}`);
    expect(editado.data.nome).toBe('Prefeitura de Teste Editada');

    await chamar('delete', `/clientes/${criado.data._id}`);
    const fim = await chamar('get', '/clientes');
    expect(fim.data.length).toBe(antes.data.length);
  });

  it('dashboard/resumo traz indicadores coerentes com a seed', async () => {
    const { data } = await chamar('get', '/dashboard/resumo');
    expect(data.totalObras).toBeGreaterThanOrEqual(3);
    expect(data.totalClientes).toBeGreaterThanOrEqual(3);
    expect(data.aPagar).toBeGreaterThan(0);
    expect(data.aReceber).toBeGreaterThan(0);
    expect(data.saldoPrevisto).toBe(data.aReceber - data.aPagar);
    expect(Array.isArray(data.obrasRecentes)).toBe(true);
    expect(data.obrasRecentes[0].cliente.nome).toBeTruthy();
    expect(Array.isArray(data.materiaisAbaixoLista)).toBe(true);
  });

  it('baixar lançamento marca como pago e mexe no saldo da conta', async () => {
    const contasAntes = await chamar('get', '/contas-bancarias');
    const saldoAntes = contasAntes.data.contas[0].saldoAtual;
    const contaId = contasAntes.data.contas[0]._id;

    const financeiro = await chamar('get', '/financeiro?tipo=pagar&status=pendente');
    const alvo = financeiro.data[0];
    const baixa = await chamar('post', `/financeiro/${alvo._id}/baixar`, { contaBancaria: contaId, dataPagamento: '2026-12-14' });
    expect(baixa.data.status).toBe('pago');

    const contasDepois = await chamar('get', '/contas-bancarias');
    expect(contasDepois.data.contas[0].saldoAtual).toBeCloseTo(saldoAntes - alvo.valor, 2);

    const movimentos = await chamar('get', `/contas-bancarias/${contaId}/movimentos`);
    expect(movimentos.data.some((m) => m.descricao === alvo.descricao)).toBe(true);
  });

  it('endpoint desconhecido não quebra: GET vazio, POST ecoa com _id', async () => {
    const lista = await chamar('get', '/recurso-inexistente');
    expect(lista.data).toEqual([]);
    const criado = await chamar('post', '/recurso-inexistente', { nome: 'x' });
    expect(criado.data._id).toBeTruthy();
    expect(criado.data.nome).toBe('x');
  });
});
