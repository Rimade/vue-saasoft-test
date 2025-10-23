<template>
  <div class="accounts-manager">
    <h1>Управление учетными записями</h1>

    <div class="add-btn-container">
      <button
        @click="addAccount"
        class="add-account-btn"
        title="Добавить учетную запись"
      >
        +
      </button>
    </div>

    <div class="accounts-list" v-if="accountsList.length > 0">
      <AccountForm
        v-for="account in accountsList"
        :key="account.id"
        :data-account-id="account.id"
        :initialAccount="account"
        @update="updateAccount"
        @delete="deleteAccount"
      />
    </div>
    <div v-else class="empty-state">
      <p>
        Нет учетных записей. Нажмите кнопку "+" для добавления первой записи.
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { onMounted, nextTick, computed } from 'vue';
  import AccountForm from './AccountForm.vue';
  import { useAccountsStore } from '../stores/accounts';

  const store = useAccountsStore();

  const accountsList = computed(() => store.accounts);

  onMounted(() => {
    store.initializeFromStorage();
  });

  const addAccount = async () => {
    const newAccount = {
      label: [],
      type: 'LDAP' as const,
      login: '',
      password: null
    };

    store.addAccount(newAccount);

    await nextTick();

    const lastAccount = accountsList.value[accountsList.value.length - 1];
    if (lastAccount) {
      setTimeout(() => {
        const accountElement = document.querySelector(
          `[data-account-id="${lastAccount.id}"]`
        ) as HTMLElement;
        if (accountElement) {
          accountElement.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest'
          });
          accountElement.classList.add('highlight', 'new');
          setTimeout(() => {
            accountElement.classList.remove('highlight', 'new');
          }, 1500);
        }
      }, 100);
    }
  };

  const updateAccount = (account: any, valid: boolean = true) => {
    if (account && account.id && valid) {
      store.updateAccount(account.id, account);
    }
  };

  const deleteAccount = (id: string) => {
    if (id) {
      store.deleteAccount(id);
    }
  };
</script>

<style scoped>
  .accounts-manager {
    max-width: 600px;
    margin: 0 auto;
    padding: 20px;
    background-color: #f8f9fa;
    min-height: 100vh;
    box-sizing: border-box;
  }

  .accounts-manager h1 {
    text-align: center;
    margin-bottom: 20px;
    color: #2c3e50;
    font-size: 28px;
    font-weight: 600;
    text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
  }

  .add-btn-container {
    display: flex;
    justify-content: center;
    margin-bottom: 20px;
  }

  .add-account-btn {
    width: 60px;
    height: 60px;
    font-size: 28px;
    border-radius: 50%;
    border: none;
    background-color: #3498db;
    color: white;
    cursor: pointer;
    font-weight: bold;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .add-account-btn:hover {
    background-color: #2980b9;
    transform: translateY(-3px);
    box-shadow: 0 6px 12px rgba(0, 0, 0, 0.2);
  }

  .add-account-btn:active {
    transform: scale(0.95);
  }

  .accounts-list {
    margin-top: 20px;
  }

  .empty-state {
    text-align: center;
    padding: 40px 20px;
    color: #7f8c8d;
    background-color: #f8f9fa;
    border-radius: 8px;
    border: 1px dashed #ddd;
    box-shadow: inset 0 0 10px rgba(0, 0, 0, 0.05);
  }

  .highlight {
    animation: highlightAnimation 1.5s ease-in-out;
  }

  @keyframes highlightAnimation {
    0% {
      background-color: rgba(241, 196, 15, 0.3);
      transform: scale(1.02);
    }
    100% {
      background-color: transparent;
      transform: scale(1);
    }
  }

  /* Добавим анимацию для новых элементов */
  .new {
    animation: fadeIn 0.5s ease-in;
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
</style>
