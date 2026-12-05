const CREATURES_URL = 'http://127.0.0.1:8000/api/creatures';
const REFRESH_INTERVAL = 5 * 60 * 1000;

const tableBody = document.querySelector('#creature-body');
const statusMessage = document.querySelector('#bestiary-status');
let isLoading = false;

function renderCreatures(creatures) {
    const rows = document.createDocumentFragment();

    for (const creature of creatures) {
        const row = document.createElement('tr');
        const values = [creature.name, creature.advice, creature.danger];
        const alignments = ['left', 'center', 'right'];

        for (let i = 0; i < values.length; i++) {
            const cell = document.createElement('td');
            cell.className = 'creature-table__cell creature-table__cell--' + alignments[i];
            cell.textContent = values[i];
            row.append(cell);
        }

        rows.append(row);
    }

    tableBody.replaceChildren(rows);
}

async function loadCreatures() {
    if (isLoading) {
        return;
    }

    isLoading = true;
    statusMessage.classList.remove('bestiary__status--error');
    statusMessage.textContent = 'Загрузка бестиария…';

    try {
        const response = await fetch(CREATURES_URL, {
            method: 'GET',
            cache: 'no-store',
            signal: AbortSignal.timeout(10000),
        });

        if (!response.ok) {
            throw new Error('Ошибка HTTP: ' + response.status);
        }

        const data = await response.json();

        if (!Array.isArray(data.creatures)) {
            throw new Error('Неверный формат данных');
        }

        renderCreatures(data.creatures);
        statusMessage.textContent = data.creatures.length
            ? 'Обновлено в ' + new Date().toLocaleTimeString('ru-RU') + '. Следующее обновление через 5 минут.'
            : 'В бестиарии пока нет записей.';
    } catch (error) {
        statusMessage.classList.add('bestiary__status--error');
        statusMessage.textContent = 'Не удалось загрузить бестиарий: ' + error.message
            + '. Проверь, запущен ли сервер.';
    } finally {
        isLoading = false;
    }
}

loadCreatures();
setInterval(loadCreatures, REFRESH_INTERVAL);
