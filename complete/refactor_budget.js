const fs = require('fs');
let code = fs.readFileSync('f2/src/components/M3_budget.jsx', 'utf8');

const newTop = `export default function TripBudgetScreen({ activeTripId, formatMoney, currency = '$' }) {
  const [budgetLimit, setBudgetLimit] = useState(5000);
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [expenses, setExpenses] = useState([]);
  const [travelers, setTravelers] = useState([]);
  const [dailyCap, setDailyCap] = useState(450);
  const [activeTableTab, setActiveTableTab] = useState('categories'); // 'categories' | 'ledger' | 'split'
  const [appliedSavings, setAppliedSavings] = useState([]);
  const [settledTransfers, setSettledTransfers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentTripId, setCurrentTripId] = useState(activeTripId);

  // Form states for new expense
  const [newTitle, setNewTitle] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newCategory, setNewCategory] = useState('Activities');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newPaidBy, setNewPaidBy] = useState('');

  let user = { name: 'Traveler' };
  try {
    const stored = localStorage.getItem('user');
    if (stored && stored !== 'undefined') {
      user = JSON.parse(stored);
    }
  } catch(e){}

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        let tripId = activeTripId;
        
        // If no active trip, fetch trips and pick the first one
        if (!tripId) {
          const tRes = await fetch('http://localhost:5000/api/trips', { headers: { 'Authorization': \`Bearer \${token}\` } });
          const tData = await tRes.json();
          if (Array.isArray(tData) && tData.length > 0) tripId = tData[0].TripID;
        }
        
        if (tripId) {
          setCurrentTripId(tripId);
          
          // Fetch Trip Details & Collaborators
          const dRes = await fetch(\`http://localhost:5000/api/trips/\${tripId}\`, { headers: { 'Authorization': \`Bearer \${token}\` } });
          if (dRes.ok) {
            const dData = await dRes.json();
            setBudgetLimit(parseFloat(dData.TotalBudget) || 5000);
            
            // For now just add the current user, in future we add collabs
            setTravelers([{ name: user.name, id: user.id }]);
            if (!newPaidBy) setNewPaidBy(user.name);
          }

          // Fetch Expenses
          const eRes = await fetch(\`http://localhost:5000/api/finance/trips/\${tripId}/expenses\`, { headers: { 'Authorization': \`Bearer \${token}\` } });
          if (eRes.ok) {
            const eData = await eRes.json();
            if (Array.isArray(eData)) {
              const formattedExpenses = eData.map(e => ({
                id: e.ExpenseID,
                title: e.Title,
                category: e.Category.charAt(0).toUpperCase() + e.Category.slice(1),
                amount: parseFloat(e.Amount),
                date: new Date(e.ExpenseDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                method: 'Card',
                paidBy: e.PaidByName || user.name
              }));
              setExpenses(formattedExpenses);
            }
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [activeTripId]);

  const handleExport = () => {
    const headers = ['Date', 'Title', 'Category', 'Amount', 'Paid By', 'Method'];
    const csvContent = [
      headers.join(','),
      ...expenses.map(e => \`\${e.date},"\${e.title}",\${e.category},\${e.amount},\${e.paidBy},\${e.method}\`)
    ].join('\\n');
    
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
`;

const regex = /export default function TripBudgetScreen[\s\S]*?const travelerPaidMap = expenses\.reduce\(\(acc, exp\) => \{/;
const replacement = newTop + '\n  const categoryTotals = expenses.reduce((acc, exp) => {\n    acc[exp.category] = (acc[exp.category] || 0) + exp.amount;\n    return acc;\n  }, { Transport: 0, Accommodation: 0, Activities: 0, Meals: 0 });\n\n  const totalSpent = Object.values(categoryTotals).reduce((a, b) => a + b, 0);\n  const tripDurationDays = 10;\n  const averagePerDay = Math.round(totalSpent / tripDurationDays) || 0;\n  const percentUsed = budgetLimit > 0 ? Math.min(Math.round((totalSpent / budgetLimit) * 100), 150) : 0;\n  const isOverBudget = totalSpent > budgetLimit;\n  const remainingBudget = budgetLimit - totalSpent;\n\n  const totalTravelers = travelers.length || 1;\n  const fairSharePerPerson = totalSpent / totalTravelers;\n\n  const travelerPaidMap = expenses.reduce((acc, exp) => {';

code = code.replace(regex, replacement);

// Also fix the Download button
code = code.replace(/<button[^>]*>\s*<Download[^>]*\/>\s*<span>Export<\/span>\s*<\/button>/, '<button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 bg-glass border border-border rounded-xl text-sm font-medium text-text-primary hover:bg-glass-hover transition-colors"><Download className="w-4 h-4" /><span>Export</span></button>');

// Replace INITIAL_TRAVELERS in the dropdown mapping to travelers
code = code.replace(/INITIAL_TRAVELERS\.map\(\(t, i\)/g, 'travelers.map((t, i)');

fs.writeFileSync('f2/src/components/M3_budget.jsx', code);
console.log('done');
