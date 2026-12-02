import React, { useState, useEffect } from 'react';
import { Power, RotateCcw, Calendar, X, Info, Wallet, CreditCard, Receipt } from 'lucide-react';
import { formatDateBR, formatMoney } from '../../utils/formatters';

export default function ActiveToggleModal({
  modalState,
  onClose,
  onConfirmAccount,
  onConfirmCard,
  onConfirmTransaction,
  accountBalances = {},
}) {
  const { isOpen, entityType, action, item, seriesCount, futureCount, pastDisabledCount, futureDisabledCount } = modalState || {};
  const todayIso = new Date().toISOString().slice(0, 10);

  const [mode, setMode] = useState('prospective'); // 'prospective' | 'retroactive' | 'single'
  const [deactivateScope, setDeactivateScope] = useState('future'); // 'single' | 'future' | 'all'
  const [customStartDate, setCustomStartDate] = useState(todayIso);
  const [adjustedBalanceInput, setAdjustedBalanceInput] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setCustomStartDate(todayIso);
    setAdjustedBalanceInput('');
    if (action === 'deactivate') {
      setDeactivateScope('future');
    } else if (entityType === 'transaction') {
      setMode(pastDisabledCount > 0 ? 'prospective' : 'retroactive');
    } else {
      // account or card reactivation
      const wasDisabledBeforeToday = Boolean(item?.disabledAt && item.disabledAt < todayIso);
      setMode(wasDisabledBeforeToday ? 'prospective' : 'retroactive');
    }
  }, [isOpen, entityType, action, item, todayIso, pastDisabledCount]);

  if (!isOpen || !item) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (entityType === 'account') {
      let parsedCents = null;
      if (mode === 'prospective' && adjustedBalanceInput.trim() !== '') {
        const normalized = adjustedBalanceInput.replace(/\./g, '').replace(',', '.');
        const val = parseFloat(normalized);
        if (!Number.isNaN(val)) {
          parsedCents = Math.round(val * 100);
        }
      }
      onConfirmAccount({
        mode,
        customStartDate,
        adjustedBalanceCents: parsedCents,
      });
    } else if (entityType === 'card') {
      onConfirmCard({
        mode,
        customStartDate,
      });
    } else if (entityType === 'transaction') {
      if (action === 'deactivate') {
        onConfirmTransaction({ scope: deactivateScope });
      } else {
        onConfirmTransaction({ mode, customStartDate });
      }
    }
  };

  const isAccountOrCard = entityType === 'account' || entityType === 'card';
  const EntityIcon = entityType === 'account' ? Wallet : entityType === 'card' ? CreditCard : Receipt;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/80">
          <div className="flex items-center space-x-2.5">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              action === 'deactivate'
                ? 'bg-amber-100 text-amber-700'
                : 'bg-emerald-100 text-emerald-700'
            }`}>
              {action === 'deactivate' ? <Power className="w-5 h-5" /> : <RotateCcw className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                {entityType === 'account' && 'Reativar Conta Bancária'}
                {entityType === 'card' && 'Reativar Cartão de Crédito'}
                {entityType === 'transaction' && (action === 'deactivate' ? 'Desativar Lançamento' : 'Reativar Lançamento')}
              </h3>
              <p className="text-xs text-slate-500 flex items-center space-x-1">
                <EntityIcon className="w-3.5 h-3.5" />
                <span className="truncate max-w-[300px]">{item.name || item.description}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 rounded-lg transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* ===================== REATIVAR CONTA OU CARTÃO ===================== */}
          {isAccountOrCard && (
            <>
              {item.disabledAt && (
                <div className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-600 flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>
                    Desativado em <strong>{formatDateBR(item.disabledAt)}</strong>. Escolha como a contabilidade deve tratar o período em que ficou inativo:
                  </span>
                </div>
              )}

              <div className="space-y-2.5">
                <label
                  className={`flex items-start space-x-3 p-3.5 rounded-xl border-2 cursor-pointer transition ${
                    mode === 'prospective'
                      ? 'border-blue-500 bg-blue-50/50'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="reactivateMode"
                    value="prospective"
                    checked={mode === 'prospective'}
                    onChange={() => setMode('prospective')}
                    className="mt-1 accent-blue-600"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-900">Recomeçar a partir da reativação</p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      O período em que ficou desativado continua <strong>fora da contabilidade</strong>. Passa a contar novamente apenas a partir da data abaixo.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start space-x-3 p-3.5 rounded-xl border-2 cursor-pointer transition ${
                    mode === 'retroactive'
                      ? 'border-emerald-500 bg-emerald-50/50'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="reactivateMode"
                    value="retroactive"
                    checked={mode === 'retroactive'}
                    onChange={() => setMode('retroactive')}
                    className="mt-1 accent-emerald-600"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-900">Considerar retroativamente</p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Volta a contabilizar <strong>tudo como se nunca tivesse sido desativado</strong>, incluindo movimentações do período em que ficou inativo.
                    </p>
                  </div>
                </label>
              </div>

              {mode === 'prospective' && (
                <div className="bg-blue-50/60 border border-blue-200 rounded-xl p-4 space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Voltar a contabilizar a partir de:
                    </label>
                    <input
                      type="date"
                      value={customStartDate}
                      onChange={(e) => setCustomStartDate(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>

                  {entityType === 'account' && (
                    <div className="pt-2 border-t border-blue-200/70">
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Ajustar saldo atual da conta (opcional):
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        placeholder={`Atual calculado: ${formatMoney(accountBalances[item.id] || 0)}`}
                        value={adjustedBalanceInput}
                        onChange={(e) => setAdjustedBalanceInput(e.target.value)}
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                      <p className="text-[11px] text-slate-500 mt-1 flex items-start space-x-1">
                        <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-blue-500" />
                        <span>
                          Deixe em branco para manter o cálculo automático, ou informe o saldo real atual do banco (ex: 1500,00) para sincronizar.
                        </span>
                      </p>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {/* ===================== DESATIVAR LANÇAMENTO EM SÉRIE ===================== */}
          {entityType === 'transaction' && action === 'deactivate' && (
            <>
              <div className="text-xs bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 text-amber-900">
                Este lançamento faz parte de uma série ({seriesCount} ocorrências) — <strong>{formatMoney(item.amountCents)}</strong> em <strong>{formatDateBR(item.dueDate || item.date)}</strong>. Ele não será apagado, apenas ficará inativo fora da contabilidade.
              </div>

              <div className="space-y-2">
                <label
                  className={`flex items-start space-x-3 p-3 rounded-xl border-2 cursor-pointer transition ${
                    deactivateScope === 'single' ? 'border-amber-500 bg-amber-50/50' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="deactivateScope"
                    value="single"
                    checked={deactivateScope === 'single'}
                    onChange={() => setDeactivateScope('single')}
                    className="mt-1 accent-amber-600"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900">Apenas este lançamento</p>
                    <p className="text-xs text-slate-600">Desconsidera somente esta ocorrência específica.</p>
                  </div>
                </label>

                <label
                  className={`flex items-start space-x-3 p-3 rounded-xl border-2 cursor-pointer transition ${
                    deactivateScope === 'future' ? 'border-amber-500 bg-amber-50/50' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="deactivateScope"
                    value="future"
                    checked={deactivateScope === 'future'}
                    onChange={() => setDeactivateScope('future')}
                    className="mt-1 accent-amber-600"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900">Este e todos os próximos ({futureCount})</p>
                    <p className="text-xs text-slate-600">Pausa daqui para frente, preservando o histórico dos meses anteriores.</p>
                  </div>
                </label>

                <label
                  className={`flex items-start space-x-3 p-3 rounded-xl border-2 cursor-pointer transition ${
                    deactivateScope === 'all' ? 'border-amber-500 bg-amber-50/50' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="deactivateScope"
                    value="all"
                    checked={deactivateScope === 'all'}
                    onChange={() => setDeactivateScope('all')}
                    className="mt-1 accent-amber-600"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900">Toda a série ({seriesCount})</p>
                    <p className="text-xs text-slate-600">Desconsidera todas as ocorrências (passadas e futuras) da contabilidade.</p>
                  </div>
                </label>
              </div>
            </>
          )}

          {/* ===================== REATIVAR LANÇAMENTO EM SÉRIE ===================== */}
          {entityType === 'transaction' && action === 'reactivate' && (
            <>
              <div className="text-xs bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 text-emerald-900">
                Este lançamento faz parte de uma série ({seriesCount} ocorrências).
                {item.disabledAt && (
                  <> Pausado em <strong>{formatDateBR(item.disabledAt)}</strong>.</>
                )}{' '}
                Escolha como deseja reativar:
              </div>

              <div className="space-y-2">
                <label
                  className={`flex items-start space-x-3 p-3 rounded-xl border-2 cursor-pointer transition ${
                    mode === 'prospective' ? 'border-blue-500 bg-blue-50/50' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="txReactivateMode"
                    value="prospective"
                    checked={mode === 'prospective'}
                    onChange={() => setMode('prospective')}
                    className="mt-1 accent-blue-600"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900">Recomeçar daqui para frente</p>
                    <p className="text-xs text-slate-600">
                      Reativa apenas os lançamentos a partir da data escolhida ({futureDisabledCount} futuro{futureDisabledCount !== 1 ? 's' : ''}). Os meses em que ficou pausado continuam fora da contabilidade.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start space-x-3 p-3 rounded-xl border-2 cursor-pointer transition ${
                    mode === 'retroactive' ? 'border-emerald-500 bg-emerald-50/50' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="txReactivateMode"
                    value="retroactive"
                    checked={mode === 'retroactive'}
                    onChange={() => setMode('retroactive')}
                    className="mt-1 accent-emerald-600"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900">Considerar retroativamente (toda a série)</p>
                    <p className="text-xs text-slate-600">
                      Reativa todos os lançamentos desativados da série ({pastDisabledCount + futureDisabledCount}), como se nunca tivesse sido pausado.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start space-x-3 p-3 rounded-xl border-2 cursor-pointer transition ${
                    mode === 'single' ? 'border-slate-500 bg-slate-50' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="txReactivateMode"
                    value="single"
                    checked={mode === 'single'}
                    onChange={() => setMode('single')}
                    className="mt-1 accent-slate-700"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900">Apenas esta ocorrência</p>
                    <p className="text-xs text-slate-600">
                      Reativa somente o lançamento de {formatDateBR(item.dueDate || item.date)}.
                    </p>
                  </div>
                </label>
              </div>

              {mode === 'prospective' && (
                <div className="bg-blue-50/60 border border-blue-200 rounded-xl p-3.5">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Reativar ocorrências a partir de:
                  </label>
                  <input
                    type="date"
                    value={customStartDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              )}
            </>
          )}

          {/* Footer Buttons */}
          <div className="flex items-center justify-end space-x-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={`px-5 py-2 text-sm font-bold text-white rounded-xl shadow-sm transition active:scale-95 cursor-pointer ${
                action === 'deactivate'
                  ? 'bg-amber-600 hover:bg-amber-700'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              {action === 'deactivate' ? 'Confirmar Desativação' : 'Confirmar Reativação'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
