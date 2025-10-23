<template>
  <div class="account-form" :data-account-id="localAccount.id">
    <div class="form-row">
      <label>Метка:</label>
      <input
        v-model="rawLabelString"
        @blur="applyLabelInput"
        @input="applyLabelInput"
        type="text"
        placeholder="Введите метки через ;"
        maxlength="50"
        :class="{ 'form-input': true, error: !!labelError }"
      />
      <small class="hint">
        Введите текстовые метки, разделенные знаком ;. Осталось символов:
        {{ labelCharsLeft }}
      </small>
      <small v-if="labelError" class="error-message">{{ labelError }}</small>
    </div>

    <div class="form-row">
      <label>Тип записи:</label>
      <select
        v-model="localAccount.type"
        @change="handleTypeChange"
        class="form-select"
      >
        <option value="LDAP">LDAP</option>
        <option value="Локальная">Локальная</option>
      </select>
    </div>

    <div class="form-row">
      <label>Логин:</label>
      <input
        v-model="localAccount.login"
        @blur="validateAndSave"
        @input="handleInput"
        type="text"
        maxlength="100"
        :class="{ 'form-input': true, error: !!loginError }"
        @focus="clearLoginError"
        @keydown="clearLoginError"
        autocomplete="off"
      />
      <small v-if="loginError" class="error-message">{{ loginError }}</small>
    </div>

    <div class="form-row" v-if="localAccount.type === 'Локальная'">
      <label>Пароль:</label>
      <input
        :value="localAccount.password || ''"
        @input="handlePasswordInput"
        @blur="validateAndSave"
        type="password"
        maxlength="100"
        :class="{ 'form-input': true, error: !!passwordError }"
        @focus="clearPasswordError"
        @keydown="clearPasswordError"
        autocomplete="off"
      />
      <small v-if="passwordError" class="error-message">{{
        passwordError
      }}</small>
    </div>

    <button
      @click="removeAccount"
      class="delete-btn"
      :disabled="!localAccount.id"
    >
      Удалить
    </button>
  </div>
</template>

<script setup lang="ts">
  import { reactive, watch, computed, ref } from 'vue';

  interface Account {
    id: string;
    label: { text: string }[];
    type: 'LDAP' | 'Локальная';
    login: string;
    password: string | null;
  }

  interface Props {
    initialAccount: Account;
  }

  interface Emits {
    (e: 'update', account: Account, valid: boolean): void;
    (e: 'delete', id: string): void;
  }

  const props = defineProps<Props>();
  const emit = defineEmits<Emits>();

  const localAccount = reactive<Account>({ ...props.initialAccount });

  const loginError = ref('');
  const passwordError = ref('');
  const labelError = ref('');

  // Сырые метки, как вводит пользователь
  const rawLabelString = ref(localAccount.label.map(l => l.text).join(';'));

  // Количество оставшихся символов для метки
  const labelCharsLeft = computed(() => 50 - rawLabelString.value.length);

  // Реагируем на изменение initialAccount снаружи — пересобираем исходники для localAccount и строки меток
  watch(
    () => props.initialAccount,
    newVal => {
      Object.assign(localAccount, newVal);
      rawLabelString.value = newVal.label.map(l => l.text).join(';');
      loginError.value = '';
      passwordError.value = '';
      labelError.value = '';
    },
    { deep: true }
  );

  // Apply raw label string to localAccount.label, handle length limitation and user feedback
  function applyLabelInput() {
    const value = rawLabelString.value;
    if (value.length > 50) {
      labelError.value = 'Общая длина меток не должна превышать 50 символов';
      // Обрезаем до лимита, чтобы пользователь видел что реально сохраняется
      rawLabelString.value = value.slice(0, 50);
      return;
    }

    // Всегда обновляем labels в localAccount
    const processed = value
      .split(';')
      .map(text => text.trim())
      .filter(text => text)
      .map(text => ({ text }));

    localAccount.label = processed;

    labelError.value = '';
    validateFields(false);
    emitUpdate();
  }

  const handleTypeChange = () => {
    loginError.value = '';
    passwordError.value = '';
    labelError.value = '';

    if (localAccount.type === 'LDAP') localAccount.password = null;
    validateAndSave();
  };

  const handlePasswordInput = (event: Event) => {
    const target = event.target as HTMLInputElement;
    localAccount.password = target.value || null;
    validateFields(false);
    emitUpdate();
  };

  const handleInput = () => {
    validateFields(false);
    emitUpdate();
  };

  const validateFields = (showErrors = true) => {
    let valid = true;

    if (!localAccount.login.trim()) {
      if (showErrors) loginError.value = 'Логин обязателен';
      valid = false;
    } else if (!/^\S.*\S$|^\S$/.test(localAccount.login.trim())) {
      // login не должен быть только из пробелов (на всякий случай)
      if (showErrors)
        loginError.value = 'Логин не должен состоять только из пробелов';
      valid = false;
    } else {
      loginError.value = '';
    }

    if (localAccount.type === 'Локальная') {
      if (localAccount.password === null || !localAccount.password.trim()) {
        if (showErrors)
          passwordError.value =
            'Пароль обязателен для локальной учетной записи';
        valid = false;
      } else if (!/^\S.*\S$|^\S$/.test(localAccount.password.trim())) {
        if (showErrors)
          passwordError.value = 'Пароль не должен состоять только из пробелов';
        valid = false;
      } else {
        passwordError.value = '';
      }
    } else {
      passwordError.value = '';
    }

    const labelStringVal = localAccount.label
      .map(label => label.text)
      .join(';');
    if (labelStringVal.length > 50) {
      if (showErrors)
        labelError.value = 'Общая длина меток не должна превышать 50 символов';
      valid = false;
    } else {
      labelError.value = '';
    }

    return valid;
  };

  const validateAndSave = () => {
    const valid = validateFields(true);

    if (valid) {
      emit(
        'update',
        {
          ...localAccount
        },
        valid
      );
    }
  };

  const clearLoginError = () => {
    loginError.value = '';
  };
  const clearPasswordError = () => {
    passwordError.value = '';
  };

  const emitUpdate = () => {
    const valid = validateFields(false);
    if (valid) {
      emit(
        'update',
        {
          ...localAccount
        },
        valid
      );
    }
  };

  const removeAccount = () => {
    if (localAccount.id) emit('delete', localAccount.id);
  };
</script>

<style scoped>
  .account-form {
    border: 1px solid #ddd;
    padding: 20px;
    margin: 15px 0;
    border-radius: 8px;
    background-color: #f9f9f9;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }

  .form-row {
    margin-bottom: 15px;
  }

  .form-row label {
    display: block;
    margin-bottom: 5px;
    font-weight: 600;
    color: #333;
  }

  .form-input,
  .form-select {
    width: 100%;
    padding: 10px;
    border: 1px solid #ddd;
    border-radius: 4px;
    box-sizing: border-box;
    font-size: 14px;
    transition: border-color 0.3s;
  }

  .form-input:focus,
  .form-select:focus {
    outline: none;
    border-color: #3498db;
    box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.2);
  }

  .form-input.error,
  .form-select.error {
    border-color: #e74c3c;
  }

  .form-row small.hint {
    display: block;
    margin-top: 5px;
    color: #7f8c8d;
    font-size: 0.85em;
  }

  .form-row small.error-message {
    display: block;
    margin-top: 5px;
    color: #e74c3c;
    font-size: 0.85em;
    font-weight: 600;
  }

  .delete-btn {
    background-color: #e74c3c;
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 4px;
    cursor: pointer;
    font-weight: 600;
    transition:
      background-color 0.3s,
      transform 0.2s;
    width: 100%;
    margin-top: 10px;
  }

  .delete-btn[disabled] {
    background-color: #ddd !important;
    color: #bbb !important;
    cursor: not-allowed;
  }

  .delete-btn:hover:not(:disabled) {
    background-color: #c0392b;
    transform: translateY(-2px);
  }

  .delete-btn:active:not(:disabled) {
    transform: translateY(0);
  }

  .account-form.new {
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
