import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { format } from 'date-fns';

const useStore = create(
  persist(
    (set, get) => ({
      // ─── Navigation ───────────────────────────────────────────────
      activeView: 'chat',
      setActiveView: (view) => set({ activeView: view }),

      // ─── Settings ─────────────────────────────────────────────────
      settings: {
        apiKey: '',
        provider: 'openrouter', // 'openrouter' | 'nvidia'
        model: 'meta-llama/llama-3.1-8b-instruct:free',
        aiName: 'ARIA',
        userName: 'User',
        theme: 'dark',
        notifications: true,
      },
      updateSettings: (updates) =>
        set((s) => ({ settings: { ...s.settings, ...updates } })),

      // ─── Chat ──────────────────────────────────────────────────────
      conversations: [],
      activeConvId: null,
      isAiTyping: false,

      newConversation: () => {
        const id = Date.now().toString();
        const conv = {
          id,
          title: 'New Chat',
          messages: [],
          createdAt: new Date().toISOString(),
        };
        set((s) => ({
          conversations: [conv, ...s.conversations],
          activeConvId: id,
        }));
        return id;
      },

      deleteConversation: (id) =>
        set((s) => ({
          conversations: s.conversations.filter((c) => c.id !== id),
          activeConvId: s.activeConvId === id ? null : s.activeConvId,
        })),

      addMessage: (convId, message) =>
        set((s) => ({
          conversations: s.conversations.map((c) => {
            if (c.id !== convId) return c;
            const updated = [...c.messages, message];
            const title =
              c.title === 'New Chat' && message.role === 'user'
                ? message.content.slice(0, 40)
                : c.title;
            return { ...c, messages: updated, title };
          }),
        })),

      setAiTyping: (val) => set({ isAiTyping: val }),

      getActiveConv: () => {
        const s = get();
        return s.conversations.find((c) => c.id === s.activeConvId) || null;
      },

      // ─── Reminders ────────────────────────────────────────────────
      reminders: [],

      addReminder: (reminder) =>
        set((s) => ({
          reminders: [
            { id: Date.now().toString(), done: false, ...reminder },
            ...s.reminders,
          ],
        })),

      toggleReminder: (id) =>
        set((s) => ({
          reminders: s.reminders.map((r) =>
            r.id === id ? { ...r, done: !r.done } : r
          ),
        })),

      deleteReminder: (id) =>
        set((s) => ({
          reminders: s.reminders.filter((r) => r.id !== id),
        })),

      editReminder: (id, updates) =>
        set((s) => ({
          reminders: s.reminders.map((r) =>
            r.id === id ? { ...r, ...updates } : r
          ),
        })),

      // ─── Finance ──────────────────────────────────────────────────
      transactions: [],
      savingsGoals: [],

      addTransaction: (tx) =>
        set((s) => ({
          transactions: [
            {
              id: Date.now().toString(),
              date: format(new Date(), 'yyyy-MM-dd'),
              ...tx,
            },
            ...s.transactions,
          ],
        })),

      deleteTransaction: (id) =>
        set((s) => ({
          transactions: s.transactions.filter((t) => t.id !== id),
        })),

      addSavingsGoal: (goal) =>
        set((s) => ({
          savingsGoals: [
            { id: Date.now().toString(), current: 0, ...goal },
            ...s.savingsGoals,
          ],
        })),

      updateSavingsGoal: (id, amount) =>
        set((s) => ({
          savingsGoals: s.savingsGoals.map((g) =>
            g.id === id
              ? { ...g, current: Math.min(g.current + amount, g.target) }
              : g
          ),
        })),

      deleteSavingsGoal: (id) =>
        set((s) => ({
          savingsGoals: s.savingsGoals.filter((g) => g.id !== id),
        })),

      getFinanceSummary: () => {
        const { transactions } = get();
        const income = transactions
          .filter((t) => t.type === 'income')
          .reduce((a, t) => a + t.amount, 0);
        const expense = transactions
          .filter((t) => t.type === 'expense')
          .reduce((a, t) => a + t.amount, 0);
        return { income, expense, balance: income - expense };
      },

      // ─── Alarms ───────────────────────────────────────────────────
      alarms: [],
      activeAlarm: null,

      addAlarm: (alarm) =>
        set((s) => ({
          alarms: [
            {
              id: Date.now().toString(),
              enabled: true,
              days: [],
              sound: 'digital',
              ...alarm,
            },
            ...s.alarms,
          ],
        })),

      toggleAlarm: (id) =>
        set((s) => ({
          alarms: s.alarms.map((a) =>
            a.id === id ? { ...a, enabled: !a.enabled } : a
          ),
        })),

      deleteAlarm: (id) =>
        set((s) => ({
          alarms: s.alarms.filter((a) => a.id !== id),
        })),

      setActiveAlarm: (alarm) => set({ activeAlarm: alarm }),
      dismissActiveAlarm: () => set({ activeAlarm: null }),

      // ─── Quests (Habits) ──────────────────────────────────────────
      quests: [],
      userXP: 0,
      userLevel: 1,

      addQuest: (quest) =>
        set((s) => ({
          quests: [
            {
              id: Date.now().toString(),
              xp: 50,
              streak: 0,
              completedToday: false,
              lastCompleted: null,
              category: 'general',
              ...quest,
            },
            ...s.quests,
          ],
        })),

      completeQuest: (id) =>
        set((s) => {
          const today = format(new Date(), 'yyyy-MM-dd');
          const quests = s.quests.map((q) => {
            if (q.id !== id || q.completedToday) return q;
            const wasYesterday =
              q.lastCompleted === format(new Date(Date.now() - 86400000), 'yyyy-MM-dd');
            return {
              ...q,
              completedToday: true,
              lastCompleted: today,
              streak: wasYesterday ? q.streak + 1 : 1,
            };
          });
          const quest = s.quests.find((q) => q.id === id);
          const xpGain = quest && !quest.completedToday ? quest.xp : 0;
          const newXP = s.userXP + xpGain;
          const newLevel = Math.floor(newXP / 500) + 1;
          return { quests, userXP: newXP, userLevel: newLevel };
        }),

      deleteQuest: (id) =>
        set((s) => ({
          quests: s.quests.filter((q) => q.id !== id),
        })),

      resetDailyQuests: () => {
        const today = format(new Date(), 'yyyy-MM-dd');
        set((s) => ({
          quests: s.quests.map((q) => {
            if (q.lastCompleted !== today) {
              return { ...q, completedToday: false };
            }
            return q;
          }),
        }));
      },

      // ─── Mood / Vibe ──────────────────────────────────────────────
      moodLog: [],
      todayMood: null,

      logMood: (mood, note = '') => {
        const entry = {
          id: Date.now().toString(),
          mood,
          note,
          date: format(new Date(), 'yyyy-MM-dd'),
          time: format(new Date(), 'HH:mm'),
        };
        set((s) => ({
          moodLog: [entry, ...s.moodLog.slice(0, 29)],
          todayMood: mood,
        }));
      },
    }),
    {
      name: 'zentry-storage',
      partialize: (s) => ({
        settings: s.settings,
        conversations: s.conversations,
        reminders: s.reminders,
        transactions: s.transactions,
        savingsGoals: s.savingsGoals,
        alarms: s.alarms,
        quests: s.quests,
        userXP: s.userXP,
        userLevel: s.userLevel,
        moodLog: s.moodLog,
        todayMood: s.todayMood,
      }),
    }
  )
);

export default useStore;
