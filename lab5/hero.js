class HeroRecord {
    constructor(nickname, level, consent) {
        this.nickname = nickname;
        this.level = level;
        this.consent = consent;
    }

    printToConsole() {
        console.table({
            'Имя или прозвище': this.nickname,
            'Уровень героя': this.level,
            'Согласие на отправку': this.consent ? 'Да' : 'Нет',
        });
    }
}

const form = document.querySelector('.hero-form');
const statusMessage = document.querySelector('#hero-status');
const submitButton = form.querySelector('.hero-form__submit');

const nicknameInput = document.querySelector('#nickname');
const levelInput = document.querySelector('#level');
const consentInput = document.querySelector('#consent');

function validateForm() {
    const nickname = nicknameInput.value.trim();
    const level = Number(levelInput.value);

    const nicknameValid = nickname.length >= 1 && nickname.length <= 50;
    const levelValid = Number.isInteger(level) && level >= 1 && level <= 100;
    const consentValid = consentInput.checked;

    document.querySelector('#nickname-hint').textContent =
        nicknameValid ? '' : 'Введите имя героя (от 1 до 50 символов).';

    document.querySelector('#level-hint').textContent =
        levelValid ? '' : 'Введите целое число от 1 до 100.';

    document.querySelector('#consent-hint').textContent =
        consentValid ? '' : 'Необходимо дать согласие на отправку.';

    return nicknameValid && levelValid && consentValid;
}

form.addEventListener('input', () => {
    statusMessage.textContent = '';
    validateForm();
});

form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!validateForm()) {
        return;
    }

    const fields = new FormData(form);
    const hero = new HeroRecord(
        fields.get('nickname').trim(),
        Number(fields.get('level')),
        fields.get('consent') === 'yes',
    );

    hero.printToConsole();

    submitButton.disabled = true;
    statusMessage.textContent = 'Отправляем анкету…';

    try {
        const response = await fetch(form.action, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(hero),
        });

        if (!response.ok) {
            throw new Error('Ошибка HTTP: ' + response.status);
        }

        const result = await response.json();
        statusMessage.textContent = result.message;
    } catch {
        statusMessage.textContent = 'Не удалось отправить анкету. Проверь, запущен ли сервер.';
    } finally {
        submitButton.disabled = false;
    }
});
