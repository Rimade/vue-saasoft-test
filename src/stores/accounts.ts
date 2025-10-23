import { defineStore } from 'pinia';

export interface Label {
  text: string;
}

export interface Account {
  id: string;
  label: Label[];
  type: 'LDAP' | 'Локальная';
  login: string;
  password: string | null;
}

export const useAccountsStore = defineStore('accounts', {
  state: () => ({
    accounts: [] as Account[]
  }),

  getters: {
    getAllAccounts: state => state.accounts
  },

  actions: {
    addAccount(account: Omit<Account, 'id'>) {
      const newAccount = {
        ...account,
        id: Date.now().toString() + Math.random().toString(36).slice(2)
      };
      this.accounts.push(newAccount);

      this.saveToStorage();
    },

    updateAccount(id: string, updatedAccount: Partial<Account>) {
      const index = this.accounts.findIndex(acc => acc.id === id);
      if (index !== -1 && this.accounts[index]) {
        const original = this.accounts[index];
        if (!original) return;

        this.accounts[index] = {
          id: original.id,
          label:
            updatedAccount.label !== undefined
              ? updatedAccount.label
              : original.label,
          type:
            updatedAccount.type !== undefined
              ? updatedAccount.type
              : original.type,
          login:
            updatedAccount.login !== undefined
              ? updatedAccount.login
              : original.login,
          password:
            updatedAccount.password !== undefined
              ? updatedAccount.password
              : original.password
        };
        this.saveToStorage();
      }
    },

    deleteAccount(id: string) {
      this.accounts = this.accounts.filter(account => account.id !== id);
      this.saveToStorage();
    },

    initializeFromStorage() {
      const savedAccounts = localStorage.getItem('accounts');
      if (savedAccounts) {
        try {
          const parsed = JSON.parse(savedAccounts);
          if (Array.isArray(parsed)) {
            this.accounts = parsed.map(a => ({
              id:
                a.id ||
                Date.now().toString() + Math.random().toString(36).slice(2),
              label: Array.isArray(a.label)
                ? a.label
                : typeof a.label === 'string'
                  ? a.label
                      .split(';')
                      .filter((text: string) => text.trim())
                      .map((text: string) => ({ text: text.trim() }))
                  : [],
              type:
                a.type === 'LDAP' || a.type === 'Локальная' ? a.type : 'LDAP',
              login: typeof a.login === 'string' ? a.login : '',
              password:
                a.password === null || typeof a.password === 'string'
                  ? a.password
                  : ''
            }));
          } else {
            this.accounts = [];
          }
        } catch (e) {
          console.error('Error loading accounts from localStorage', e);
          this.accounts = [];
        }
      }

      // Remove test account addition as per requirements
    },

    saveToStorage() {
      try {
        localStorage.setItem('accounts', JSON.stringify(this.accounts));
      } catch (e) {
        console.error('Could not save accounts to localStorage', e);
      }
    }
  }
});
