import React from 'react';
import {
  Plus,
  Edit2,
  Power,
  Trash2,
  Receipt,
  CreditCard,
  ArrowLeftRight,
  PiggyBank,
  ArrowRight,
  X,
} from 'lucide-react';
import { formatMoney, formatDateBR } from '../../utils/formatters';
import { useFinance } from '../../contexts/FinanceContext';

export default function AccountsTab({
  visibleAccounts: propVisibleAccounts,
  accountBalances: propAccountBalances,
  visibleCards: propVisibleCards,
  cardStats: propCardStats,
  setModalState,
  openTransactionModal,
  toggleArchiveAccount,
  handleDeleteAccount,
  toggleArchiveCard,
  handleDeleteCard,
  onNavigateToAccountStatement,
  onNavigateToCardStatement,
  setActiveTab: propSetActiveTab,
}) {
  const finance = useFinance();

  const visibleAccounts = propVisibleAccounts || finance.visibleAccounts || [];
  const accountBalances = propAccountBalances || finance.accountBalances || {};
  const visibleCards = propVisibleCards || finance.visibleCards || [];
  const cardStats = propCardStats || finance.cardStats || {};
  const setActiveTab = propSetActiveTab || finance.setActiveTab;
  const isAccountActive = finance.isAccountActive || ((a) => a && a.isActive !== false && !a.archived);
  const isCardActive = finance.isCardActive || ((c) => c && c.isActive !== false && !c.archived);
  const handleToggleAccount = finance.requestToggleAccountActive || toggleArchiveAccount;
  const handleToggleCard = finance.requestToggleCardActive || toggleArchiveCard;
  const removeAccountInactivePeriod = finance.removeAccountInactivePeriod;
  const removeCardInactivePeriod = finance.removeCardInactivePeriod;

  return (
    <div className="space-y-8">
      {/* ===================== CONTAS BANCÁRIAS E CARTEIRAS ===================== */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Contas Bancárias e Carteiras</h2>
            <p className="text-xs text-slate-500">Cadastre e edite contas correntes e carteiras operacionais</p>
          </div>
          <div className="flex items-center space-x-2">
            {openTransactionModal && (
              <button
                type="button"
                onClick={() => openTransactionModal(null, 'TRANSFER')}
                className="bg-sky-600 hover:bg-sky-700 text-white px-3.5 py-2 rounded-lg text-sm font-semibold flex items-center space-x-1.5 cursor-pointer shadow-sm transition active:scale-95"
                title="Transferir saldo entre contas (Pix / TED)"
              >
                <ArrowLeftRight className="w-4 h-4" />
                <span>Transferir / Pix</span>
              </button>
            )}
            <button
              onClick={() => setModalState({ isOpen: true, type: 'account', mode: 'create', data: null })}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center space-x-1 cursor-pointer shadow-sm transition active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Nova Conta</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleAccounts.map((acc) => {
            const active = isAccountActive(acc);
            return (
              <div
                key={acc.id}
                className={`rounded-2xl border p-5 shadow-sm flex flex-col justify-between transition ${
                  active
                    ? 'bg-white border-slate-200'
                    : 'bg-slate-50/80 border-dashed border-slate-300 opacity-75'
                }`}
              >
                <div>
                  <div className="flex justify-between items-start mb-2 gap-2">
                    <div className="flex items-center space-x-2">
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0"
                        style={{ backgroundColor: active ? acc.color : '#94a3b8' }}
                      />
                      <h3 className={`font-bold text-base ${active ? 'text-slate-900' : 'text-slate-500 line-through'}`}>
                        {acc.name}
                      </h3>
                    </div>
                    {!active && (
                      <span className="text-[10px] bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full font-bold uppercase shrink-0">
                        Inativa
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">{acc.bank} • Titular: <strong>{acc.holder}</strong></p>
                  {!active && (
                    <p className="text-[11px] text-amber-700 mt-1.5 font-medium">
                      Desconsiderada na contabilidade{acc.disabledAt ? ` desde ${formatDateBR(acc.disabledAt)}` : ''}
                    </p>
                  )}
                  {Array.isArray(acc.inactivePeriods) && acc.inactivePeriods.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {acc.inactivePeriods.map((p, idx) => (
                        <span
                          key={`${p.from}-${p.to}-${idx}`}
                          className="inline-flex items-center space-x-1 text-[10px] bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-full"
                          title="Período em que a conta ficou pausada (fora da contabilidade)"
                        >
                          <span>Pausada: {formatDateBR(p.from)}–{formatDateBR(p.to)}</span>
                          {removeAccountInactivePeriod && (
                            <button
                              type="button"
                              onClick={() => removeAccountInactivePeriod(acc.id, idx)}
                              className="text-slate-400 hover:text-rose-600 cursor-pointer"
                              title="Remover pausa e voltar a contabilizar este período"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">
                      {active ? 'Saldo Atual' : 'Saldo (Fora do Total)'}
                    </span>
                    <p className={`text-lg font-bold ${active ? 'text-slate-900' : 'text-slate-400 line-through'}`}>
                      {formatMoney(accountBalances[acc.id] || 0)}
                    </p>
                  </div>
                  <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
                    {openTransactionModal && active && (
                      <button
                        type="button"
                        onClick={() => openTransactionModal({ accountId: acc.id }, 'TRANSFER')}
                        className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200 flex items-center space-x-1 transition active:scale-95 cursor-pointer shadow-2xs"
                        title={`Fazer transferência / Pix a partir de ${acc.name}`}
                      >
                        <ArrowLeftRight className="w-3.5 h-3.5 text-sky-600" />
                        <span>Pix</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onNavigateToAccountStatement && onNavigateToAccountStatement(acc.id)}
                      className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 flex items-center space-x-1 transition active:scale-95 cursor-pointer shadow-2xs"
                      title="Ver Extrato completo com saldo progressivo"
                    >
                      <Receipt className="w-3.5 h-3.5 text-blue-600" />
                      <span>Extrato</span>
                    </button>
                    <button
                      onClick={() => setModalState({ isOpen: true, type: 'account', mode: 'edit', data: acc })}
                      className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer"
                      title="Editar"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleAccount && handleToggleAccount(acc.id)}
                      className={`p-1.5 rounded-lg transition cursor-pointer ${
                        active
                          ? 'text-slate-500 hover:text-amber-600 hover:bg-amber-50'
                          : 'text-emerald-600 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200'
                      }`}
                      title={active ? 'Desativar conta (desconsiderar da contabilidade)' : 'Reativar conta'}
                    >
                      <Power className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteAccount(acc)}
                      className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                      title="Excluir Definitivamente"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ===================== BANNER: INVESTIMENTOS & COFRINHOS ===================== */}
      <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-blue-50 border border-emerald-200/80 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start space-x-3.5">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <PiggyBank className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">Cofrinhos & Reservas de Emergência</h3>
              <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full uppercase">
                Aba Investimentos
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1 max-w-xl">
              Suas caixinhas, cofrinhos com rendimento 100% CDI e metas de reserva agora contam com um módulo exclusivo de <strong>Investimentos</strong>, com acompanhamento de metas, aportes, resgates e extratos completos.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab && setActiveTab('savings')}
          className="bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition active:scale-95 shadow-sm whitespace-nowrap self-start sm:self-auto cursor-pointer flex items-center space-x-1.5"
        >
          <span>Acessar Investimentos</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* ===================== CARTÕES DE CRÉDITO ===================== */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Cartões de Crédito</h2>
            <p className="text-xs text-slate-500">Gerencie limites totais, disponíveis e datas de vencimento</p>
          </div>
          <button
            onClick={() => setModalState({ isOpen: true, type: 'card', mode: 'create', data: null })}
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center space-x-1 cursor-pointer shadow-sm transition active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Cartão</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleCards.map((card) => {
            const stats = cardStats[card.id] || { committedCents: 0, availableCents: card.limitCents };
            const active = isCardActive(card);
            return (
              <div
                key={card.id}
                className={`rounded-2xl border p-5 shadow-sm flex flex-col justify-between transition ${
                  active
                    ? 'bg-white border-slate-200'
                    : 'bg-slate-50/80 border-dashed border-slate-300 opacity-75'
                }`}
              >
                <div>
                  <div className="flex justify-between items-start mb-2 gap-2">
                    <div className="flex items-center space-x-2">
                      <h3 className={`font-bold text-base ${active ? 'text-slate-900' : 'text-slate-500 line-through'}`}>
                        {card.name}
                      </h3>
                      {!active && (
                        <span className="text-[10px] bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full font-bold uppercase shrink-0">
                          Inativo
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-400 shrink-0">Fecha dia {card.closingDay} | Vence dia {card.dueDay}</span>
                  </div>
                  <p className="text-xs text-slate-500">{card.bank} ({card.flag})</p>
                  {!active && (
                    <p className="text-[11px] text-amber-700 mt-1.5 font-medium">
                      Desconsiderado na contabilidade{card.disabledAt ? ` desde ${formatDateBR(card.disabledAt)}` : ''}
                    </p>
                  )}
                  {Array.isArray(card.inactivePeriods) && card.inactivePeriods.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {card.inactivePeriods.map((p, idx) => (
                        <span
                          key={`${p.from}-${p.to}-${idx}`}
                          className="inline-flex items-center space-x-1 text-[10px] bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-full"
                          title="Período em que o cartão ficou pausado (fora da contabilidade)"
                        >
                          <span>Pausado: {formatDateBR(p.from)}–{formatDateBR(p.to)}</span>
                          {removeCardInactivePeriod && (
                            <button
                              type="button"
                              onClick={() => removeCardInactivePeriod(card.id, idx)}
                              className="text-slate-400 hover:text-rose-600 cursor-pointer"
                              title="Remover pausa e voltar a contabilizar este período"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 space-y-1 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>Limite Total:</span>
                    <strong className={!active ? 'line-through text-slate-400' : ''}>{formatMoney(card.limitCents)}</strong>
                  </div>
                  <div className={`flex justify-between ${active ? 'text-rose-600' : 'text-slate-400 line-through'}`}>
                    <span>Comprometido:</span>
                    <strong>{formatMoney(stats.committedCents)}</strong>
                  </div>
                  <div className={`flex justify-between font-bold ${active ? 'text-emerald-600' : 'text-slate-400 line-through'}`}>
                    <span>Disponível:</span>
                    <span>{formatMoney(stats.availableCents)}</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onNavigateToCardStatement && onNavigateToCardStatement(card.id)}
                    className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 flex items-center space-x-1 transition active:scale-95 cursor-pointer shadow-2xs"
                    title="Ver Fatura deste Cartão"
                  >
                    <CreditCard className="w-3.5 h-3.5 text-purple-600" />
                    <span>Ver Fatura</span>
                  </button>
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => setModalState({ isOpen: true, type: 'card', mode: 'edit', data: card })}
                      className="p-1.5 text-slate-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition cursor-pointer"
                      title="Editar"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleCard && handleToggleCard(card.id)}
                      className={`p-1.5 rounded-lg transition cursor-pointer ${
                        active
                          ? 'text-slate-500 hover:text-amber-600 hover:bg-amber-50'
                          : 'text-emerald-600 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200'
                      }`}
                      title={active ? 'Desativar cartão (desconsiderar da contabilidade)' : 'Reativar cartão'}
                    >
                      <Power className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCard(card)}
                      className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                      title="Excluir Definitivamente"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
