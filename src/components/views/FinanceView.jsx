import { useState, useMemo } from 'react';
import {
  Plus, Trash2, TrendingUp, TrendingDown, DollarSign,
  PiggyBank, X, Target, ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import useStore from '../../store/useStore';
import { format, startOfMonth, endOfMonth, isWithinInterval, parseISO } from 'date-fns';
import clsx from 'clsx';

const EXPENSE_CATS = ['Food', 'Transport', 'Entertainment', 'Health', 'Shopping', 'Bills', 'Education', 'Other'];
const INCOME_CATS = ['Salary', 'Freelance', 'Investment', 'Business', 'Gift', 'Other'];

function formatRp(num) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(num);
}

function MiniBar({ value, max, color }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <div className="w-full h-1.5 bg-void-700 rounded-full overflow-hidden">
      <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

function TransactionForm({ onClose }) {
  const addTransaction = useStore((s) => s.addTransaction);
  const [type, setType] = useState('expense');
  const [form, setForm] = useState({
    amount: '',
    category: 'Food',
    note: '',
    date: format(new Date(), 'yyyy-MM-dd'),
  });

  const cats = type === 'expense' ? EXPENSE_CATS : INCOME_CATS;

  const handleSubmit = () => {
    const amount = parseFloat(form.amount.replace(/[^0-9.]/g, ''));
    if (!amount || amount <= 0) return;
    addTransaction({ ...form, type, amount });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="glass-strong rounded-2xl p-6 w-full max-w-sm mx-4 border border-iris-600/25 animate-fade-in">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-white text-lg">Add Transaction</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-white"><X size={18} /></button>
        </div>

        {/* Type toggle */}
        <div className="flex gap-2 mb-4 bg-void-800 rounded-xl p-1">
          {['expense', 'income'].map((t) => (
            <button
              key={t}
              onClick={() => { setType(t); setForm((f) => ({ ...f, category: t === 'expense' ? 'Food' : 'Salary' })); }}
              className={clsx(
                'flex-1 py-2 rounded-lg text-sm font-medium transition-all capitalize',
                type === t
                  ? t === 'expense'
                    ? 'bg-red-600/40 text-red-300 border border-red-600/30'
                    : 'bg-green-600/40 text-green-300 border border-green-600/30'
                  : 'text-slate-500 hover:text-white'
              )}
            >
              {t === 'expense' ? '↓ Expense' : '↑ Income'}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-xs text-slate-500 mb-1 block">Amount (Rp)</label>
            <input
              type="number"
              className="input-field text-lg font-mono"
              placeholder="0"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              autoFocus
            />
          </div>

          <div>
            <label className="text-xs text-slate-500 mb-1 block">Category</label>
            <div className="flex flex-wrap gap-1.5">
              {cats.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setForm({ ...form, category: cat })}
                  className={clsx(
                    'text-xs px-2.5 py-1 rounded-lg border transition-all',
                    form.category === cat
                      ? type === 'expense'
                        ? 'bg-red-600/20 text-red-300 border-red-600/30'
                        : 'bg-green-600/20 text-green-300 border-green-600/30'
                      : 'text-slate-500 border-slate-700 hover:text-white'
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <input
            className="input-field"
            placeholder="Note (optional)"
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
          />

          <input
            type="date"
            className="input-field"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
          />
        </div>

        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="btn-ghost flex-1 justify-center">Cancel</button>
          <button onClick={handleSubmit} className="btn-primary flex-1 justify-center">Add</button>
        </div>
      </div>
    </div>
  );
}

function SavingsModal({ onClose }) {
  const addSavingsGoal = useStore((s) => s.addSavingsGoal);
  const [form, setForm] = useState({ name: '', target: '' });

  const handleSubmit = () => {
    const target = parseFloat(form.target);
    if (!form.name.trim() || !target) return;
    addSavingsGoal({ name: form.name, target });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="glass-strong rounded-2xl p-6 w-full max-w-sm mx-4 border border-iris-600/25 animate-fade-in">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-white">New Savings Goal</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-white"><X size={18} /></button>
        </div>
        <div className="space-y-3">
          <input className="input-field" placeholder="Goal name (e.g. Laptop)" value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} autoFocus />
          <input type="number" className="input-field" placeholder="Target amount (Rp)"
            value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} />
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="btn-ghost flex-1 justify-center">Cancel</button>
          <button onClick={handleSubmit} className="btn-primary flex-1 justify-center">Create Goal</button>
        </div>
      </div>
    </div>
  );
}

export default function FinanceView() {
  const [showTxForm, setShowTxForm] = useState(false);
  const [showSavings, setShowSavings] = useState(false);
  const [tab, setTab] = useState('overview'); // overview | transactions | savings

  const transactions = useStore((s) => s.transactions);
  const savingsGoals = useStore((s) => s.savingsGoals);
  const deleteTransaction = useStore((s) => s.deleteTransaction);
  const updateSavingsGoal = useStore((s) => s.updateSavingsGoal);
  const deleteSavingsGoal = useStore((s) => s.deleteSavingsGoal);

  const { income, expense, balance } = useMemo(() => {
    const now = new Date();
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);
    const monthTxs = transactions.filter((t) => {
      try { return isWithinInterval(parseISO(t.date), { start: monthStart, end: monthEnd }); }
      catch { return false; }
    });
    const income = monthTxs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = monthTxs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    return { income, expense, balance: income - expense };
  }, [transactions]);

  // Category breakdown for expenses
  const expenseByCategory = useMemo(() => {
    const now = new Date();
    const monthExpenses = transactions.filter((t) => {
      try {
        return t.type === 'expense' &&
          isWithinInterval(parseISO(t.date), { start: startOfMonth(now), end: endOfMonth(now) });
      } catch { return false; }
    });
    const cats = {};
    monthExpenses.forEach((t) => {
      cats[t.category] = (cats[t.category] || 0) + t.amount;
    });
    return Object.entries(cats).sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [transactions]);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-6 border-b border-iris-600/15 glass shrink-0">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <DollarSign size={20} className="text-neon-green" />
              Finance
            </h2>
            <p className="text-sm text-slate-500">{format(new Date(), 'MMMM yyyy')}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setShowSavings(true)} className="btn-ghost text-sm py-1.5 px-3">
              <PiggyBank size={14} /> Goals
            </button>
            <button onClick={() => setShowTxForm(true)} className="btn-primary text-sm">
              <Plus size={14} /> Add
            </button>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-3">
          <div className="glass rounded-xl p-3 border border-green-500/20">
            <div className="flex items-center gap-1.5 mb-1">
              <ArrowUpRight size={13} className="text-neon-green" />
              <span className="text-xs text-slate-500">Income</span>
            </div>
            <p className="font-bold text-neon-green text-sm">{formatRp(income)}</p>
          </div>
          <div className="glass rounded-xl p-3 border border-red-500/20">
            <div className="flex items-center gap-1.5 mb-1">
              <ArrowDownRight size={13} className="text-red-400" />
              <span className="text-xs text-slate-500">Expense</span>
            </div>
            <p className="font-bold text-red-400 text-sm">{formatRp(expense)}</p>
          </div>
          <div className={clsx('glass rounded-xl p-3 border', balance >= 0 ? 'border-iris-500/20' : 'border-red-500/20')}>
            <div className="flex items-center gap-1.5 mb-1">
              <DollarSign size={13} className={balance >= 0 ? 'text-iris-400' : 'text-red-400'} />
              <span className="text-xs text-slate-500">Balance</span>
            </div>
            <p className={clsx('font-bold text-sm', balance >= 0 ? 'text-iris-300' : 'text-red-400')}>
              {formatRp(balance)}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mt-4 bg-void-800 rounded-xl p-1">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'transactions', label: 'Transactions' },
            { id: 'savings', label: 'Savings' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={clsx(
                'flex-1 py-1.5 rounded-lg text-xs font-medium transition-all',
                tab === t.id ? 'bg-iris-600/30 text-iris-300 border border-iris-600/20' : 'text-slate-500 hover:text-white'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">
        {/* ── OVERVIEW ── */}
        {tab === 'overview' && (
          <div className="space-y-4 animate-fade-in">
            {/* Spending rate */}
            {income > 0 && (
              <div className="card">
                <p className="text-xs text-slate-500 mb-2">Spending rate this month</p>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-white font-medium">{((expense / income) * 100).toFixed(1)}% spent</span>
                  <span className="text-slate-500">{((1 - expense / income) * 100).toFixed(1)}% saved</span>
                </div>
                <MiniBar value={expense} max={income} color={expense > income ? 'bg-red-500' : 'bg-gradient-to-r from-iris-600 to-neon-green'} />
              </div>
            )}

            {/* Expense breakdown */}
            {expenseByCategory.length > 0 && (
              <div className="card">
                <p className="text-sm font-semibold text-white mb-3">Top Expenses</p>
                <div className="space-y-2.5">
                  {expenseByCategory.map(([cat, amt]) => (
                    <div key={cat}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-300">{cat}</span>
                        <span className="text-red-400 font-mono">{formatRp(amt)}</span>
                      </div>
                      <MiniBar value={amt} max={expenseByCategory[0][1]} color="bg-red-500/60" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Savings goals preview */}
            {savingsGoals.length > 0 && (
              <div className="card">
                <p className="text-sm font-semibold text-white mb-3">Savings Goals</p>
                <div className="space-y-3">
                  {savingsGoals.slice(0, 3).map((g) => {
                    const pct = Math.min((g.current / g.target) * 100, 100);
                    return (
                      <div key={g.id}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-slate-300">{g.name}</span>
                          <span className="text-neon-green font-mono">{pct.toFixed(0)}%</span>
                        </div>
                        <MiniBar value={g.current} max={g.target} color="bg-gradient-to-r from-iris-600 to-neon-green" />
                        <div className="flex justify-between text-xs text-slate-600 mt-0.5">
                          <span>{formatRp(g.current)}</span>
                          <span>{formatRp(g.target)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {transactions.length === 0 && (
              <div className="flex flex-col items-center py-10 text-center">
                <DollarSign size={40} className="text-slate-700 mb-3" />
                <p className="text-slate-500">No transactions yet</p>
                <button onClick={() => setShowTxForm(true)} className="text-iris-400 text-sm mt-2">
                  Add your first transaction →
                </button>
              </div>
            )}
          </div>
        )}

        {/* ── TRANSACTIONS ── */}
        {tab === 'transactions' && (
          <div className="space-y-2 animate-fade-in">
            {transactions.length === 0 && (
              <p className="text-slate-500 text-center py-10">No transactions yet</p>
            )}
            {transactions.map((t) => (
              <div key={t.id} className="card flex items-center gap-3 group">
                <div className={clsx(
                  'w-9 h-9 rounded-xl flex items-center justify-center shrink-0',
                  t.type === 'income' ? 'bg-green-500/15' : 'bg-red-500/15'
                )}>
                  {t.type === 'income'
                    ? <TrendingUp size={15} className="text-neon-green" />
                    : <TrendingDown size={15} className="text-red-400" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-white truncate">{t.category}</span>
                    {t.note && <span className="text-xs text-slate-500 truncate">· {t.note}</span>}
                  </div>
                  <span className="text-xs text-slate-600">{t.date}</span>
                </div>
                <span className={clsx(
                  'font-mono font-semibold text-sm shrink-0',
                  t.type === 'income' ? 'text-neon-green' : 'text-red-400'
                )}>
                  {t.type === 'income' ? '+' : '-'}{formatRp(t.amount)}
                </span>
                <button
                  onClick={() => deleteTransaction(t.id)}
                  className="opacity-0 group-hover:opacity-100 text-red-500/60 hover:text-red-400 transition-all ml-1"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* ── SAVINGS ── */}
        {tab === 'savings' && (
          <div className="space-y-3 animate-fade-in">
            <button onClick={() => setShowSavings(true)} className="btn-ghost w-full justify-center border border-dashed border-iris-600/20 py-3">
              <Plus size={15} /> New Savings Goal
            </button>
            {savingsGoals.length === 0 && (
              <p className="text-slate-500 text-center py-6">Set a savings goal and track your progress!</p>
            )}
            {savingsGoals.map((g) => {
              const pct = Math.min((g.current / g.target) * 100, 100);
              const [addAmt, setAddAmt] = useState('');
              return (
                <div key={g.id} className="card group">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold text-white text-sm">{g.name}</p>
                      <p className="text-xs text-slate-500">
                        {formatRp(g.current)} / {formatRp(g.target)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={clsx(
                        'text-sm font-bold',
                        pct >= 100 ? 'text-neon-green' : 'text-iris-300'
                      )}>
                        {pct.toFixed(0)}%
                      </span>
                      <button
                        onClick={() => deleteSavingsGoal(g.id)}
                        className="opacity-0 group-hover:opacity-100 text-red-500/60 hover:text-red-400 transition-all"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                  <MiniBar value={g.current} max={g.target} color={pct >= 100 ? 'bg-neon-green' : 'bg-gradient-to-r from-iris-600 to-iris-400'} />
                  {pct < 100 && (
                    <div className="flex gap-2 mt-3">
                      <input
                        type="number"
                        className="input-field flex-1 text-xs py-1.5"
                        placeholder="Add amount (Rp)"
                        value={addAmt}
                        onChange={(e) => setAddAmt(e.target.value)}
                      />
                      <button
                        onClick={() => {
                          const amt = parseFloat(addAmt);
                          if (amt > 0) { updateSavingsGoal(g.id, amt); setAddAmt(''); }
                        }}
                        className="btn-primary text-xs py-1.5 px-3"
                      >
                        + Add
                      </button>
                    </div>
                  )}
                  {pct >= 100 && (
                    <div className="mt-2 text-center text-xs text-neon-green font-medium">
                      🎉 Goal achieved!
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showTxForm && <TransactionForm onClose={() => setShowTxForm(false)} />}
      {showSavings && <SavingsModal onClose={() => setShowSavings(false)} />}
    </div>
  );
}
