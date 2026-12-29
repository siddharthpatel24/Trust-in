import React, { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { Home, Users, TrendingUp, Calendar,Sparkles, Droplets } from 'lucide-react';
import { useTheme } from './contexts/ThemeContext';
import { getCurrentUser } from './utils/userManager';
import GlassCard from './components/GlassCard';
import GradientButton from './components/GradientButton';
import ThemeToggle from './components/ThemeToggle';
import UserSetup from './components/UserSetup';
import UserProfile from './components/UserProfile';
import DeleteAllExpenses from './components/DeleteAllExpenses';
import BudgetCard from './components/BudgetCard';
import AddExpenseForm from './components/AddExpenseForm';
import ExpenseList from './components/ExpenseList';
import RoommateManager from './components/RoommateManager';
import CleaningSchedule from './components/CleaningSchedule';
import LoadingSpinner from './components/LoadingSpinner';
// 
import { budgetService, expenseService, roommateService } from './firebase/firestore';
import toast from 'react-hot-toast';
import SnowOverlay from "./components/SnowOverlay";

interface Expense {
  id: string;
  title: string;
  amount: number;
  date: string;
  createdAt: string;
}

function App() {
  const { isDark } = useTheme();
  const [currentUser, setCurrentUser] = useState(getCurrentUser());
  const [budget, setBudget] = useState<number | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [roommates, setRoommates] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'expenses' | 'roommates' | 'cleaning' >('expenses');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let budgetUnsubscribe: (() => void) | undefined;
    let expensesUnsubscribe: (() => void) | undefined;
    let roommatesUnsubscribe: (() => void) | undefined;

    const setupRealtimeListeners = async () => {
      try {
        setIsLoading(true);

        // Set up real-time listener for budget
        budgetUnsubscribe = budgetService.onBudgetChange((budgetData) => {
          setBudget(budgetData ? budgetData.amount : null);
        });

        // Set up real-time listener for expenses
        expensesUnsubscribe = expenseService.onExpensesChange((expenseData) => {
          setExpenses(expenseData);
        });

        // Set up real-time listener for roommates
        roommatesUnsubscribe = roommateService.onRoommatesChange((roommateData) => {
          setRoommates(roommateData);
        });

        setIsLoading(false);
      } catch (error) {
        console.error('Error setting up real-time listeners:', error);
        setIsLoading(false);
      }
    };

    if (currentUser) {
      setupRealtimeListeners();
    } else {
      setIsLoading(false);
    }

    // Cleanup listeners on unmount
    return () => {
      if (budgetUnsubscribe) budgetUnsubscribe();
      if (expensesUnsubscribe) expensesUnsubscribe();
      if (roommatesUnsubscribe) roommatesUnsubscribe();
    };
  }, [currentUser]);

  // Calculate total expenses
  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);

  // Show user setup if no user exists
  if (!currentUser) {
    return <UserSetup onUserCreated={(user) => setCurrentUser(user)} />;
  }

  const handleDataUpdate = () => {
    // This function can be used to trigger manual updates if needed
    // The real-time listeners will automatically update the data
  };

  const handleCalculateSplit = () => {
    if (roommates.length === 0) {
      toast.error('Add roommates first to calculate split');
      return;
    }
    
    const splitAmount = totalExpenses / roommates.length;
    toast.success(`Each person should pay ₹${splitAmount.toFixed(2)}`);
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  const tabs = [
    { id: 'expenses', label: 'Expenses', icon: Home },
    { id: 'roommates', label: 'Roommates', icon: Users },
    // { id: 'water-duty', label: 'Water Duty', icon: Droplets },
    { id: 'cleaning', label: 'Cleaning', icon: Calendar },
   
  ];

  return (
    <div className={`min-h-screen transition-all duration-700 relative overflow-hidden ${
      isDark 
        ? 'bg-gradient-to-br from-emerald-950 via-slate-950 to-red-950' 
        : 'bg-gradient-to-br from-red-50/70 via-slate-50 to-emerald-50/80'
    }`}>
      {/* Animated Aurora Background */}
      {/* <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute top-0 left-0 w-[40rem] h-[40rem] rounded-full blur-3xl opacity-30 animate-aurora ${
          isDark ? 'bg-rose-600' : 'bg-teal-900'
        }`} />
        <div className={`absolute bottom-0 right-0 w-[35rem] h-[35rem] rounded-full blur-3xl opacity-25 animate-pulse-slow ${
          isDark ? 'bg-amber-600' : 'bg-amber-300'
        }`} />
        <div className={`absolute top-1/3 right-1/4 w-[30rem] h-[30rem] rounded-full blur-3xl opacity-20 animate-float ${
          isDark ? 'bg-teal-600' : 'bg-teal-300'
        }`} />
        <div className={`absolute bottom-1/4 left-1/4 w-[25rem] h-[25rem] rounded-full blur-3xl opacity-15 animate-spin-slow ${
          isDark ? 'bg-pink-600' : 'bg-pink-300'
        }`} />
      </div> */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
  {/* Holly Red - Top Left */}
  <div className={`absolute top-0 left-0 w-[40rem] h-[40rem] rounded-full blur-3xl opacity-25 animate-aurora ${
    isDark ? 'bg-red-600 mix-blend-screen' : 'bg-red-300/80'
  }`} />

  {/* Evergreen Pine - Bottom Right */}
  <div className={`absolute bottom-0 right-0 w-[35rem] h-[35rem] rounded-full blur-3xl opacity-25 animate-pulse-slow ${
    isDark ? 'bg-emerald-600 mix-blend-screen' : 'bg-emerald-300/80'
  }`} />

  {/* Warm Candlelight Gold - Upper Right */}
  <div className={`absolute top-1/3 right-1/4 w-[30rem] h-[30rem] rounded-full blur-3xl opacity-20 animate-float ${
    isDark ? 'bg-amber-400 mix-blend-screen' : 'bg-amber-200/80'
  }`} />

  {/* Icy Winter Frost - Lower Left */}
  <div className={`absolute bottom-1/4 left-1/4 w-[25rem] h-[25rem] rounded-full blur-3xl opacity-20 animate-spin-slow ${
    isDark ? 'bg-sky-300 mix-blend-screen' : 'bg-sky-200/90'
  }`} />
</div>
        <SnowOverlay />
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: isDark ? 'rgba(6, 30, 24, 0.92)' : 'rgba(255, 252, 245, 0.95)',
            color: isDark ? '#f8fafc' : '#064e3b',
            backdropFilter: 'blur(16px)',
            boxShadow: isDark ? '0 25px 50px rgba(251, 191, 36, 0.18)' : '0 25px 50px rgba(185, 28, 28, 0.12)',
            borderRadius: '16px',
            border: isDark ? '1px solid rgba(251, 191, 36, 0.3)' : '1px solid rgba(16, 185, 129, 0.3)'
          }
        }}
      />
      
      {/* Version Banner */}
      <div className={`sticky top-0 z-50 backdrop-blur-md border-b transition-all duration-300 ${
        isDark 
          ? 'bg-emerald-950/40 border-amber-400/20' 
          : 'bg-white/50 border-emerald-200/50'
      }`}>
       
      </div>

     

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8 animate-scale-in">
        {/* Tab Navigation */}
        <div className="mb-8">
          <GlassCard className="p-2">
            <div className="flex space-x-2 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-2xl font-medium transition-all duration-300 whitespace-nowrap relative overflow-hidden group ${
                    activeTab === tab.id
                      ? `bg-gradient-to-r from-red-700 via-red-600 to-amber-600 text-white shadow-lg ${
                          isDark ? 'shadow-amber-500/25' : 'shadow-red-600/25'
                        }`
                      : `${isDark ? 'text-emerald-100/80 hover:text-amber-200 hover:bg-emerald-500/15' : 'text-emerald-900 hover:text-red-700 hover:bg-red-50/60'}`
                  }`}
                >
                  {activeTab !== tab.id && (
                    <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 via-amber-500/10 to-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" />
                  )}
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline relative z-10">{tab.label}</span>
                </button>
              );
            })}
            </div>
          </GlassCard>
        </div>

        <div className="space-y-8">
          {/* Expenses Tab */}
          {activeTab === 'expenses' && (
            <>
              {/* User Profile */}
              <UserProfile onUserUpdated={() => setCurrentUser(getCurrentUser())} />

              {/* Budget Overview */}
              <BudgetCard
                budget={budget}
                totalExpenses={totalExpenses}
                onBudgetUpdate={handleDataUpdate}
              />

              {/* Add Expense Form */}
              <AddExpenseForm onExpenseAdded={handleDataUpdate} />

              {/* Expenses List */}
              <ExpenseList
                expenses={expenses}
                onExpenseUpdated={handleDataUpdate}
              />

              {/* Delete All Expenses */}
              {expenses.length > 0 && (
                <DeleteAllExpenses
                  onExpensesDeleted={handleDataUpdate}
                  expenseCount={expenses.length}
                />
              )}
            </>
          )}

          {/* Roommates Tab */}
          {activeTab === 'roommates' && (
            <RoommateManager
              totalExpenses={totalExpenses}
              onDataUpdate={handleDataUpdate}
            />
          )}

         

          {/* Cleaning Tab */}
          {activeTab === 'cleaning' && (
            <CleaningSchedule />
          )}

      
        </div>
      </main>

      
    </div>
  );
}

export default App;