import React, { useState } from 'react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';
import { 
  AlertCircle, 
  Wallet, 
  Plane, 
  Hotel, 
  Utensils, 
  Sparkles, 
  TrendingUp, 
  Plus, 
  Download,
  Receipt,
  CreditCard,
  Layers,
  Lightbulb,
  X,
  CheckCircle2,
  Filter,
  Check,
  TrendingDown,
  Zap,
  ArrowRight,
  Users,
  Send,
  ArrowRightLeft
} from 'lucide-react';

const CATEGORY_META = {
  Transport: { color: '#6366f1', icon: Plane, bg: 'bg-accent dark:bg-glass-hover', text: 'text-accent', target: 1200 },
  Accommodation: { color: '#8b5cf6', icon: Hotel, bg: 'bg-purple-500/10 dark:bg-purple-500/20', text: 'text-purple-600 dark:text-purple-400', target: 1800 },
  Activities: { color: '#f59e0b', icon: Sparkles, bg: 'bg-amber-500/10 dark:bg-glass-hover', text: 'text-accent', target: 900 },
  Meals: { color: '#10b981', icon: Utensils, bg: 'bg-emerald-500/10 dark:bg-emerald-500/20', text: 'text-accent', target: 600 },
};

const INITIAL_EXPENSES = [];

const INITIAL_TRAVELERS = [];

export default function TripBudgetScreen({ activeTripId, formatMoney, currency = '$' }) {
  let user = { name: 'Traveler' };
  try {
    const stored = localStorage.getItem('user');
    if (stored && stored !== 'undefined') {
      user = JSON.parse(stored);
    }
  } catch(e){}

  const [budgetLimit, setBudgetLimit] = useState(5000);
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [expenses, setExpenses] = useState(INITIAL_EXPENSES);
  const [currentTravelers, setCurrentTravelers] = useState(INITIAL_TRAVELERS);
  const [currentTripId, setCurrentTripId] = useState(activeTripId);

  React.useEffect(() => {
    const fetchBudgetInfo = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!activeTripId) return;
        
        const tripRes = await fetch(`http://localhost:5000/api/trips/${activeTripId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (tripRes.ok) {
          const tripData = await tripRes.json();
          setBudgetLimit(tripData.TotalBudget || 5000);
          setCurrentTripId(tripData.TripID);
          if (tripData.collaborators && tripData.collaborators.length > 0) {
            setCurrentTravelers(tripData.collaborators.map(c => ({
              name: c.Name,
              avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'
            })));
            setNewPaidBy(tripData.collaborators[0].Name);
          } else {
            setCurrentTravelers([{ name: user?.name || 'Traveler' }]);
            setNewPaidBy(user?.name || 'Traveler');
          }
        }

        const expRes = await fetch(`http://localhost:5000/api/finance/trips/${activeTripId}/expenses`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (expRes.ok) {
          const expData = await expRes.json();
          setExpenses(expData.map(e => ({
            id: e.ExpenseID,
            title: e.Title,
            category: e.Category.charAt(0).toUpperCase() + e.Category.slice(1),
            amount: Number(e.Amount),
            date: new Date(e.ExpenseDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            method: 'Card',
            paidBy: e.PaidByName
          })));
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchBudgetInfo();
  }, [activeTripId]);
  const [dailyCap, setDailyCap] = useState(450);
  const [activeTableTab, setActiveTableTab] = useState('categories'); // 'categories' | 'ledger' | 'split'
  const [appliedSavings, setAppliedSavings] = useState([]);
  const [settledTransfers, setSettledTransfers] = useState([]);

  // Form states for new expense
  const [newTitle, setNewTitle] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newCategory, setNewCategory] = useState('Activities');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newPaidBy, setNewPaidBy] = useState(user?.name?.split(' ')[0] || 'Me');

  // Compute category totals
  const categoryTotals = expenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
    return acc;
  }, { Transport: 0, Accommodation: 0, Activities: 0, Meals: 0 });

  const totalSpent = Object.values(categoryTotals).reduce((a, b) => a + b, 0);
  const tripDurationDays = 10;
  const averagePerDay = Math.round(totalSpent / tripDurationDays);
  const percentUsed = Math.min(Math.round((totalSpent / budgetLimit) * 100), 150);
  const isOverBudget = totalSpent > budgetLimit;
  const remainingBudget = budgetLimit - totalSpent;

  // Split bill calculations
  const defaultTraveler = user?.name?.split(' ')[0] || 'Me';
  const totalTravelers = currentTravelers.length;
  const fairSharePerPerson = totalSpent / Math.max(1, totalTravelers);

  const initialTravelerMap = currentTravelers.reduce((acc, t) => {
    acc[t.name] = 0;
    return acc;
  }, {});

  const travelerPaidMap = expenses.reduce((acc, exp) => {
    acc[exp.paidBy] = (acc[exp.paidBy] || 0) + exp.amount;
    return acc;
  }, initialTravelerMap);

  const balances = Object.keys(travelerPaidMap).map(name => {
    const paid = travelerPaidMap[name];
    const net = paid - fairSharePerPerson;
    return { name, paid, net };
  });

  // Chart data for category donut
  const pieData = Object.keys(categoryTotals).map(cat => ({
    name: cat,
    value: categoryTotals[cat],
    color: CATEGORY_META[cat]?.color || '#94a3b8'
  }));

  // Daily spend data computed dynamically
  const dailySpendMap = {};
  expenses.forEach(exp => {
    dailySpendMap[exp.date] = (dailySpendMap[exp.date] || 0) + exp.amount;
  });

  const dailySpendData = Object.keys(dailySpendMap).length > 0 ? Object.keys(dailySpendMap).map(day => ({
    day,
    spend: dailySpendMap[day],
    cap: dailyCap,
    isOverCap: dailySpendMap[day] > dailyCap
  })) : [{ day: 'N/A', spend: 0, cap: dailyCap, isOverCap: false }];

  const overBudgetDaysCount = dailySpendData.filter(d => d.isOverCap).length;

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!newTitle || !newAmount) return;
    if (!currentTripId) {
      alert('Please select a trip from the Dashboard first.');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const payload = {
        title: newTitle,
        category: newCategory.toLowerCase(),
        amount: parseFloat(newAmount),
        expenseDate: newDate,
        paidByName: newPaidBy || (currentTravelers[0]?.name || 'Me')
      };

      const res = await fetch(`http://localhost:5000/api/finance/trips/${currentTripId}/expenses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        const newExp = {
          id: data.expenseId,
          title: newTitle,
          category: newCategory,
          amount: parseFloat(newAmount),
          date: new Date(newDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          method: 'Card',
          paidBy: payload.paidByName
        };
        setExpenses([newExp, ...expenses]);
        setShowAddModal(false);
        setNewTitle('');
        setNewAmount('');
      } else {
        console.error('Failed to add expense');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleExport = () => {
    const headers = ['Date', 'Title', 'Category', 'Amount', 'Paid By', 'Method'];
    const csvContent = [
      headers.join(','),
      ...expenses.map(e => `${e.date},"${e.title}",${e.category},${e.amount},${e.paidBy},${e.method}`)
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'trip_budget_export.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleBudgetChange = async (newVal) => {
    setBudgetLimit(newVal);
    if (!currentTripId) return;
    try {
      const token = localStorage.getItem('token');
      await fetch(`http://localhost:5000/api/trips/${currentTripId}/budget`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ totalBudget: newVal })
      });
    } catch(err) { console.error(err); }
  };

  const handleApplyAISaving = (savingId, discountAmount, targetCategory) => {
    if (appliedSavings.includes(savingId)) return;
    setExpenses(prev => prev.map(exp => {
      if (exp.category === targetCategory && exp.amount > discountAmount) {
        return { ...exp, amount: exp.amount - discountAmount };
      }
      return exp;
    }));
    setAppliedSavings([...appliedSavings, savingId]);
  };

  const handleSettleTransfer = (id) => {
    setSettledTransfers([...settledTransfers, id]);
  };

  const filteredExpenses = selectedCategory === 'All' 
    ? expenses 
    : expenses.filter(e => e.category === selectedCategory);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-glass backdrop-blur-3xl p-6 rounded-3xl border border-border backdrop-blur-3xl shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-accent uppercase tracking-widest mb-1">
            <Wallet className="w-3.5 h-3.5" /> Comprehensive Trip Financials
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-text-primary">
            Budget & Cost Breakdown
          </h1>
          <p className="text-sm text-text-muted mt-1">
            Real-time multi-currency expense tracker with automated split calculator & category intelligence.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-accent via-indigo-500 to-accent text-white text-sm font-semibold shadow-lg shadow-accent/25 hover:shadow-accent/20/40 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Expense</span>
          </button>

          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-glass hover:bg-glass dark:hover:bg-glass text-text-muted text-sm font-semibold border border-border/60 dark:border-border/60 transition-colors"
          >
            <Download className="w-4 h-4 text-text-muted" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Hero Financial HUD Cards */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Main Budget Card */}
        <div className="md:col-span-8 rounded-3xl p-8 bg-bg-card border border-border shadow-xl relative overflow-hidden">
          
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-bg-card/10 text-accent backdrop-blur-md mb-2">
                <Receipt className="w-3.5 h-3.5" /> Total Estimated Cost
              </span>
              <div className="text-5xl sm:text-6xl font-black tracking-tight mt-1 text-text-primary">
                {formatMoney(totalSpent)}
              </div>
              <div className="text-xs text-accent/80 mt-1">
                Converted across {expenses.length} logged items ({currency})
              </div>
            </div>

            <div className="bg-bg-card/5 backdrop-blur-md p-4 rounded-2xl border border-border text-right sm:min-w-[170px]">
              <div className="text-xs text-accent font-medium">Target Ceiling</div>
              <div className="text-2xl font-black text-text-primary mt-0.5">{formatMoney(budgetLimit)}</div>
              <button
                onClick={() => setIsEditingBudget(!isEditingBudget)}
                className="text-[11px] text-accent hover:text-white font-semibold underline mt-1"
              >
                {isEditingBudget ? 'Close adjust' : 'Adjust Target'}
              </button>
            </div>
          </div>

          {/* Inline Target Budget Slider Adjustment */}
          {isEditingBudget && (
            <div className="mt-6 p-4 rounded-2xl bg-bg-card/10 backdrop-blur-md border border-border/15 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex items-center justify-between text-xs font-bold mb-2">
                <span>Set Trip Target Budget ({currency}):</span>
                <span className="text-accent font-mono text-sm">{formatMoney(budgetLimit)}</span>
              </div>
              <input
                type="range"
                min={2000}
                max={10000}
                step={250}
                value={budgetLimit}
                onChange={(e) => setBudgetLimit(Number(e.target.value))}
                onMouseUp={(e) => handleBudgetChange(Number(e.target.value))}
                onTouchEnd={(e) => handleBudgetChange(Number(e.target.value))}
                className="w-full h-2 bg-accent rounded-lg appearance-none cursor-pointer accent-indigo-400"
              />
            </div>
          )}

          {/* Progress Bar with Luxury Details */}
          <div className="mt-8 space-y-2 relative z-10">
            <div className="flex justify-between text-xs font-semibold text-accent">
              <span className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${isOverBudget ? 'bg-rose-400 animate-ping' : 'bg-emerald-400'}`} />
                {percentUsed}% of total budget consumed
              </span>
              <span>
                {remainingBudget >= 0 ? `${formatMoney(remainingBudget)} left` : `${formatMoney(Math.abs(remainingBudget))} OVER BUDGET`}
              </span>
            </div>

            <div className="w-full bg-glass rounded-full h-3.5 p-0.5 border border-border">
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  isOverBudget 
                    ? 'bg-gradient-to-r from-amber-400 via-rose-500 to-red-600' 
                    : 'bg-accent'
                }`}
                style={{ width: `${Math.min(percentUsed, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Daily Average & Burn Rate Card */}
        <div className="md:col-span-4 flex flex-col justify-between p-7 rounded-3xl bg-bg-card border border-border shadow-xl backdrop-blur-3xl shadow-xl">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-text-muted dark:text-text-muted uppercase tracking-wider">Burn Rate</span>
              <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-accent">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>

            <div className="mt-3">
              <div className="text-xs text-text-muted font-medium">Average Cost per Day</div>
              <div className="text-4xl font-black text-text-primary mt-1">
                {formatMoney(averagePerDay)}
                <span className="text-xs font-medium text-text-muted"> / day</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-border space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-text-muted">Trip Length</span>
                <span className="font-bold text-text-primary">{tripDurationDays} Days Total</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-text-muted">Daily Cap Threshold</span>
                <span className="font-bold text-accent">{formatMoney(dailyCap)} / day</span>
              </div>
            </div>
          </div>

          <div className="mt-6 p-3.5 rounded-2xl bg-glass-hover border border-border flex items-start gap-2.5">
            <Lightbulb className="w-4 h-4 text-accent shrink-0 mt-0.5" />
            <p className="text-[11px] text-text-muted leading-relaxed font-medium">
              <strong>Smart Cap Alert:</strong> {overBudgetDaysCount} day{overBudgetDaysCount > 1 ? 's' : ''} exceeded your target threshold of {formatMoney(dailyCap)}.
            </p>
          </div>
        </div>
      </div>

      {/* Alert Banner for Overbudget state */}
      {isOverBudget && (
        <div className="p-5 rounded-3xl bg-rose-500/10 border border-rose-500/30 text-rose-900 dark:text-rose-200 flex items-start gap-4 shadow-lg animate-in slide-in-from-top-2 duration-300">
          <div className="p-3 rounded-2xl bg-rose-500 text-white shrink-0 shadow-md shadow-rose-500/30">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h3 className="text-base font-bold flex items-center gap-2">
              Trip Budget Alert: Over Limit by {formatMoney(Math.abs(remainingBudget))}
            </h3>
            <p className="text-xs text-rose-700 dark:text-rose-300/90 mt-1 leading-relaxed">
              Your overall travel cost has crossed the target cap. You can apply our AI cost-saving optimizations below or increase your total budget limit.
            </p>
          </div>
          <button
            onClick={() => handleBudgetChange(totalSpent + 500)}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shrink-0 transition-colors shadow-sm"
          >
            Auto-Adjust Budget
          </button>
        </div>
      )}

      {/* Charts Section: Pie/Donut + Daily Spend Bar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Donut Chart: Category Breakdown */}
        <div className="md:col-span-5 p-7 rounded-3xl bg-bg-card border border-border shadow-xl backdrop-blur-3xl shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-bold text-text-primary flex items-center gap-2">
                <Layers className="w-4 h-4 text-accent" />
                Category Distribution
              </h2>
              <span className="text-xs font-bold text-text-muted">4 Categories</span>
            </div>
            <p className="text-xs text-text-muted mb-6">
              Interactive allocation of all transport, stay, activities & dining.
            </p>

            <div className="h-64 w-full relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    innerRadius={70}
                    outerRadius={95}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val) => [formatMoney(val), 'Amount']}
                    contentStyle={{
                      backgroundColor: 'var(--bg-card)',
                      borderRadius: '16px',
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-primary)',
                      fontSize: '12px',
                      boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
                    }}
                    itemStyle={{ color: 'var(--text-primary)', fontWeight: 'bold' }}
                    labelStyle={{ color: 'var(--text-muted)', marginBottom: '4px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[11px] font-semibold text-text-muted uppercase tracking-wider">Total</span>
                <span className="text-xl font-black text-text-primary">{formatMoney(totalSpent)}</span>
              </div>
            </div>
          </div>

          {/* Interactive Category Chips */}
          <div className="grid grid-cols-2 gap-2.5 mt-6 pt-4 border-t border-border">
            {Object.keys(categoryTotals).map(cat => {
              const meta = CATEGORY_META[cat];
              const Icon = meta.icon;
              const amt = categoryTotals[cat];
              const pct = ((amt / (totalSpent || 1)) * 100).toFixed(0);
              const isSelected = selectedCategory === cat;

              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(isSelected ? 'All' : cat)}
                  className={`p-3 rounded-2xl text-left border transition-all ${
                    isSelected
                      ? 'border-indigo-500 bg-accent dark:bg-accent shadow-md ring-2 ring-accent/20'
                      : 'border-border bg-glass/50 dark:bg-bg-card/40 hover:bg-glass-hover'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-text-muted">
              <div className={`p-1 rounded-lg ${meta.bg} ${meta.text}`}>
                        <Icon className="w-3 h-3" />
                      </div>
                      <span>{cat}</span>
                    </div>
                    <span className="text-[10px] font-extrabold text-text-muted">{pct}%</span>
                  </div>
                  <div className="text-sm font-black text-text-primary">{formatMoney(amt)}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Daily Spending Bar / Spike Chart */}
        <div className="md:col-span-7 p-7 rounded-3xl bg-bg-card border border-border shadow-xl backdrop-blur-3xl shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div>
                <h2 className="text-lg font-bold text-text-primary flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-accent" />
                  Daily Spending Across Itinerary
                </h2>
                <p className="text-xs text-text-muted">
                  Highlighted red spikes denote days exceeding your {formatMoney(dailyCap)} daily limit.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold">
                <span className="flex items-center gap-1 text-text-muted">
                  <span className="w-2.5 h-2.5 rounded-full bg-accent" /> Normal
                </span>
                <span className="flex items-center gap-1 text-rose-500">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Over Cap
                </span>
              </div>
            </div>

            <div className="h-72 w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailySpendData} margin={{ top: 15, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.15)" />
                  <XAxis 
                    dataKey="day" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }} 
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 11, fill: '#94a3b8' }} 
                    tickFormatter={(v) => `${formatMoney(v)}`} 
                  />
                  <Tooltip
                    cursor={{ fill: 'var(--glass-hover)', radius: 8 }}
                    contentStyle={{
                      backgroundColor: 'var(--bg-card)',
                      borderRadius: '16px',
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-primary)',
                      fontSize: '12px',
                    }}
                    itemStyle={{ color: 'var(--text-primary)', fontWeight: 'bold' }}
                    labelStyle={{ color: 'var(--text-muted)', marginBottom: '4px' }}
                    formatter={(val) => [formatMoney(val), 'Cost']}
                  />
                  <Bar dataKey="spend" radius={[8, 8, 8, 8]}>
                    {dailySpendData.map((entry, index) => (
                      <Cell
                        key={`bar-${index}`}
                        fill={entry.isOverCap ? '#f43f5e' : 'var(--accent)'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-4 p-4 rounded-2xl bg-glass flex items-center justify-between text-xs">
            <span className="text-text-muted font-medium">Highest Expense Day</span>
            <span className="font-bold text-rose-500">Day 2: Paris Hotel Check-in ({formatMoney(1400)})</span>
          </div>
        </div>

      </div>

      {/* AI SMART BUDGET ADVISOR & COST SAVER */}
      <div className="p-7 rounded-3xl bg-bg-card border border-border text-white border border-border shadow-2xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-400/20 text-amber-300">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">GlobeTrotter AI Cost Optimizer</h3>
              <p className="text-xs text-accent">Algorithmic suggestions to trim costs without losing luxury.</p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            Potential Savings: {formatMoney(260)}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div className="p-4 rounded-2xl bg-bg-card/5 border border-border flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-amber-300">Rail Booking Optimization</div>
              <div className="text-xs text-text-muted mt-0.5">Switch TGV to Off-Peak 2nd Class Quiet Coach (Save {formatMoney(70)})</div>
            </div>
            <button
              onClick={() => handleApplyAISaving('s1', 70, 'Transport')}
              disabled={appliedSavings.includes('s1')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                appliedSavings.includes('s1') 
                  ? 'bg-emerald-600 text-white cursor-default' 
                  : 'bg-bg-card text-text-muted hover:bg-glass active:scale-95'
              }`}
            >
              {appliedSavings.includes('s1') ? 'Applied ✓' : 'Apply Saving'}
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-bg-card/5 border border-border flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-amber-300">Dining & Tasting Bundling</div>
              <div className="text-xs text-text-muted mt-0.5">Combine Lyon Bouchon + Wine Pass combo (Save {formatMoney(60)})</div>
            </div>
            <button
              onClick={() => handleApplyAISaving('s2', 60, 'Meals')}
              disabled={appliedSavings.includes('s2')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                appliedSavings.includes('s2') 
                  ? 'bg-emerald-600 text-white cursor-default' 
                  : 'bg-bg-card text-text-muted hover:bg-glass active:scale-95'
              }`}
            >
              {appliedSavings.includes('s2') ? 'Applied ✓' : 'Apply Saving'}
            </button>
          </div>
        </div>
      </div>

      {/* CORE SPEC TABLE: CATEGORY BREAKDOWN TABLE + LINE-ITEM LEDGER + SPLIT BILL CALCULATOR */}
      <div className="p-7 rounded-3xl bg-bg-card border border-border shadow-xl backdrop-blur-3xl shadow-xl">
        
        {/* Table View Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-text-primary">
              Financial Breakdown & Group Split
            </h2>
            <p className="text-xs text-text-muted mt-0.5">
              Switch between category analytics, line receipts, and automated bill settlements.
            </p>
          </div>

          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-glass overflow-x-auto">
            <button
              onClick={() => setActiveTableTab('categories')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeTableTab === 'categories'
                  ? 'bg-bg-card text-accent shadow-md scale-[1.02]'
                  : 'text-text-muted dark:text-text-muted hover:text-text-primary'
              }`}
            >
              Category Summary Table
            </button>
            <button
              onClick={() => setActiveTableTab('ledger')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeTableTab === 'ledger'
                  ? 'bg-bg-card text-accent shadow-md scale-[1.02]'
                  : 'text-text-muted dark:text-text-muted hover:text-text-primary'
              }`}
            >
              Expense Ledger ({expenses.length})
            </button>
            <button
              onClick={() => setActiveTableTab('split')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeTableTab === 'split'
                  ? 'bg-bg-card text-accent shadow-md scale-[1.02]'
                  : 'text-text-muted dark:text-text-muted hover:text-text-primary'
              }`}
            >
              <Users className="w-3.5 h-3.5 text-accent" />
              <span>Split Bill & Settle (3)</span>
            </button>
          </div>
        </div>

        {/* 1. CATEGORY BREAKDOWN TABLE */}
        {activeTableTab === 'categories' && (
          <div className="overflow-x-auto -mx-7 px-7 animate-in fade-in duration-200">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border/80 dark:border-border text-text-muted text-xs uppercase font-bold tracking-wider">
                  <th className="pb-3">Category</th>
                  <th className="pb-3">Total Amount ({currency})</th>
                  <th className="pb-3">% of Total Spend</th>
                  <th className="pb-3">Target Allowance</th>
                  <th className="pb-3">Budget Progress</th>
                  <th className="pb-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {Object.keys(categoryTotals).map((cat) => {
                  const meta = CATEGORY_META[cat];
                  const Icon = meta.icon;
                  const amt = categoryTotals[cat];
                  const pct = ((amt / (totalSpent || 1)) * 100).toFixed(1);
                  const isUnder = amt <= meta.target;

                  return (
                    <tr key={cat} className="hover:bg-glass-hover transition-colors">
                      <td className="py-4 font-bold text-text-primary flex items-center gap-3">
                        <div className={`p-2 rounded-xl ${meta.bg} ${meta.text}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <span>{cat}</span>
                      </td>
                      <td className="py-4 font-black text-text-primary text-base">
                        {formatMoney(amt)}
                      </td>
                      <td className="py-4 font-semibold text-text-muted">
                        {pct}%
                      </td>
                      <td className="py-4 text-xs font-semibold text-text-muted">
                        {formatMoney(meta.target)}
                      </td>
                      <td className="py-4 w-48">
                        <div className="w-full bg-glass h-2 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ 
                              width: `${Math.min((amt / meta.target) * 100, 100)}%`,
                              backgroundColor: meta.color 
                            }}
                          />
                        </div>
                      </td>
                      <td className="py-4 text-right">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border ${
                          isUnder 
                            ? 'bg-emerald-500/10 text-accent border-emerald-500/20' 
                            : 'bg-amber-500/10 text-accent border-amber-500/20'
                        }`}>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {isUnder ? 'Within Target' : 'Near Limit'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* 2. LINE-ITEM EXPENSE LEDGER */}
        {activeTableTab === 'ledger' && (
          <div className="overflow-x-auto -mx-7 px-7 animate-in fade-in duration-200">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs text-text-muted font-bold flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" /> Filter Category:
              </span>
              {['All', 'Transport', 'Accommodation', 'Activities', 'Meals'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                    selectedCategory === cat
                      ? 'bg-accent text-white'
                      : 'bg-glass text-text-muted dark:text-text-muted'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border/80 dark:border-border text-text-muted text-xs uppercase font-bold tracking-wider">
                  <th className="pb-3">Expense Item</th>
                  <th className="pb-3">Category</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Paid By</th>
                  <th className="pb-3">Amount ({currency})</th>
                  <th className="pb-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredExpenses.map((item) => {
                  const meta = CATEGORY_META[item.category] || CATEGORY_META.Activities;
                  const Icon = meta.icon;

                  return (
                    <tr key={item.id} className="hover:bg-glass-hover transition-colors">
                      <td className="py-4 font-semibold text-text-primary flex items-center gap-3">
                        <div className={`p-2 rounded-xl ${meta.bg} ${meta.text}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <span>{item.title}</span>
                      </td>
                      <td className="py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold ${meta.bg} ${meta.text}`}>
                          {item.category}
                        </span>
                      </td>
                      <td className="py-4 text-xs text-text-muted font-medium">{item.date}</td>
                      <td className="py-4">
                        <div className="flex items-center gap-1.5 text-xs text-text-primary font-bold">
                          <div className="w-5 h-5 rounded-full bg-accent dark:bg-accent text-accent flex items-center justify-center text-[10px]">
                            {item.paidBy[0]}
                          </div>
                          <span>{item.paidBy}</span>
                        </div>
                      </td>
                      <td className="py-4 font-black text-text-primary">
                        {formatMoney(item.amount)}
                      </td>
                      <td className="py-4 text-right">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-accent border border-emerald-500/20">
                          <CheckCircle2 className="w-3 h-3" /> Settled
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* 3. WOW FACTOR: TRIP SPLIT BILL CALCULATOR & DEBT SETTLEMENT */}
        {activeTableTab === 'split' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            
            {/* Top Fair Share Banner */}
            <div className="p-6 rounded-2xl bg-glass border border-border/80 dark:border-border/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-extrabold text-accent uppercase">Fair Equal Share</span>
                <div className="text-2xl font-black text-text-primary mt-0.5">
                  {formatMoney(fairSharePerPerson)} <span className="text-xs font-medium text-text-muted">/ per traveler</span>
                </div>
                <div className="text-xs text-text-muted mt-1">Total {formatMoney(totalSpent)} split evenly among 3 travelers</div>
              </div>

              <div className="flex items-center gap-2">
                {INITIAL_TRAVELERS.map((t, idx) => (
                  <div key={idx} className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-bg-card border border-border shadow-sm">
                    <img src={t.avatar} alt={t.name} className="w-6 h-6 rounded-full object-cover" />
                    <span className="text-xs font-bold text-text-muted">{t.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Individual Balances Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {balances.map((b) => {
                const isCreditor = b.net > 0;
                return (
                  <div key={b.name} className="p-5 rounded-2xl border border-border bg-bg-card shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-sm text-text-primary">{b.name}</span>
                      <span className="text-xs text-text-muted">Paid {formatMoney(b.paid)}</span>
                    </div>
                    <div className="text-xs text-text-muted">Net Balance:</div>
                    <div className={`text-xl font-black mt-0.5 ${isCreditor ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {isCreditor ? `+${formatMoney(b.net)} (Gets back)` : `-${formatMoney(Math.abs(b.net))} (Owes)`}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Smart Debt Simplification Transfers */}
            <div className="pt-2">
              <h4 className="text-xs font-black uppercase text-text-muted mb-3 tracking-wider flex items-center gap-1.5">
                <ArrowRightLeft className="w-3.5 h-3.5 text-accent" /> Simplified Settlement Transfers
              </h4>
              
              <div className="space-y-3">
                {[
                  { id: 'tr1', from: 'Sarah', to: 'Alex', amount: 686.67 },
                  { id: 'tr2', from: 'Jordan', to: 'Alex', amount: 166.67 },
                ].map((transfer) => {
                  const isSettled = settledTransfers.includes(transfer.id);
                  return (
                    <div
                      key={transfer.id}
                      className="p-4 rounded-2xl bg-accent dark:bg-accent border border-indigo-100 dark:border-indigo-900/40 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-bg-card shadow-sm text-accent font-bold text-xs">
                          {transfer.from} ➔ {transfer.to}
                        </div>
                        <div>
                          <div className="text-sm font-black text-text-primary">
                            {formatMoney(transfer.amount)}
                          </div>
                          <div className="text-xs text-text-muted">Direct settlement transfer</div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleSettleTransfer(transfer.id)}
                        disabled={isSettled}
                        className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
                          isSettled
                            ? 'bg-emerald-600 text-white cursor-default'
                            : 'bg-text-primary text-bg-main hover:opacity-90 shadow-md active:scale-95'
                        }`}
                      >
                        {isSettled ? 'Settled ✓' : 'Settle Now'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

      </div>

      {/* Add Expense Interactive Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-glass/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl bg-bg-card border border-border shadow-2xl p-7 relative animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-glass-hover text-text-muted"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-accent font-bold text-xs uppercase mb-1">
              <Plus className="w-4 h-4" /> New Transaction
            </div>
            <h2 className="text-2xl font-black text-text-primary">Log Trip Expense</h2>
            <p className="text-xs text-text-muted mt-1 mb-6">
              Instant automatic recalculation across daily charts, split bills, and budget limits.
            </p>

            <form onSubmit={handleAddExpense} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-text-muted block mb-1">Expense Title / Vendor</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Swiss Fondue Dinner"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-glass/70 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-text-muted block mb-1">Amount ({currency})</label>
                  <input
                    type="number"
                    required
                    placeholder="120"
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-glass/70 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-text-muted block mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-glass/70 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    <option value="Transport">Transport</option>
                    <option value="Accommodation">Accommodation</option>
                    <option value="Activities">Activities</option>
                    <option value="Meals">Meals</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 relative z-40">
                <div className="relative z-40">
                  <label className="text-xs font-bold text-text-muted block mb-1">Date</label>
                  <input
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-glass/70 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                </div>
                <div className="relative z-50">
                  <label className="text-xs font-bold text-text-muted block mb-1">Paid By</label>
                  <select
                    value={newPaidBy}
                    onChange={(e) => setNewPaidBy(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-glass/70 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-accent relative z-50"
                  >
                    {currentTravelers.map((t) => (<option key={t.name} value={t.name}>{t.name}</option>))}
                  </select>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 relative z-10">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-5 py-2.5 rounded-xl text-sm font-bold text-text-primary hover:bg-glass-hover"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-text-primary text-bg-main hover:opacity-90 text-sm font-bold shadow-lg shadow-accent/25"
                >
                  Save & Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
