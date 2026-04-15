// ── Agenda View ─────────────────────────────────────────

async function loadAgenda() {
    const category = document.getElementById('filter-category').value;
    const eventType = document.getElementById('filter-type').value;

    const now = new Date();
    const end = new Date(now);
    end.setDate(end.getDate() + 30); // Next 30 days

    let url = `/api/events?start=${now.toISOString()}&end=${end.toISOString()}`;
    if (category) url += `&category=${category}`;
    if (eventType) url += `&event_type=${eventType}`;

    try {
        const [events, tasks] = await Promise.all([
            api(url),
            api('/api/tasks?status=pending').catch(() => []),
        ]);

        // Merge events and tasks into a unified list
        const items = [];

        events.forEach(ev => {
            items.push({
                type: 'event',
                title: ev.title,
                datetime: new Date(ev.start_datetime),
                end_datetime: ev.end_datetime ? new Date(ev.end_datetime) : null,
                category: ev.category,
                color: ev.color,
                location: ev.location,
                event_type: ev.event_type,
                is_recurring: ev.is_recurring,
                id: ev.id,
                description: ev.description,
            });
        });

        // Add tasks with due dates (unless filtering by event type)
        if (!eventType) {
            tasks.forEach(task => {
                if (task.due_date) {
                    items.push({
                        type: 'task',
                        title: task.title,
                        datetime: new Date(task.due_date + 'T00:00:00'),
                        category: task.category,
                        priority: task.priority,
                        status: task.status,
                        id: task.id,
                        description: task.description,
                    });
                }
            });
        }

        // Sort by date
        items.sort((a, b) => a.datetime - b.datetime);

        renderAgenda(items);
    } catch (e) {
        console.error('Failed to load agenda:', e);
    }
}

function renderAgenda(items) {
    const container = document.getElementById('agenda-list');
    const empty = document.getElementById('agenda-empty');

    if (items.length === 0) {
        container.innerHTML = '';
        empty.classList.remove('hidden');
        return;
    }
    empty.classList.add('hidden');

    // Group by date
    const groups = {};
    items.forEach(item => {
        const key = formatDateISO(item.datetime);
        if (!groups[key]) groups[key] = { date: item.datetime, items: [] };
        groups[key].items.push(item);
    });

    container.innerHTML = Object.entries(groups).map(([dateKey, group]) => {
        const dateLabel = formatDate(group.date);
        const todayLabel = isToday(group.date) ? ' <span class="text-blue-500 text-xs font-semibold ml-1">TODAY</span>' : '';

        const itemsHtml = group.items.map(item => {
            if (item.type === 'event') {
                return renderAgendaEvent(item);
            } else {
                return renderAgendaTask(item);
            }
        }).join('');

        return `
            <div class="slide-up">
                <h3 class="text-sm font-bold text-slate-500 dark:text-slate-400 mb-2">${dateLabel}${todayLabel}</h3>
                <div class="space-y-2">${itemsHtml}</div>
            </div>
        `;
    }).join('');
}

function renderAgendaEvent(ev) {
    const time = formatTime(ev.datetime);
    const endTime = ev.end_datetime ? ' – ' + formatTime(ev.end_datetime) : '';
    const recurIcon = ev.is_recurring ? '<span class="text-xs opacity-60 ml-1">🔄</span>' : '';
    const typeLabel = ev.event_type === 'routine' ? '<span class="text-xs opacity-50 ml-1">Routine</span>' : '';

    return `
        <div class="bg-card-light dark:bg-card-dark rounded-lg border border-border-light dark:border-border-dark p-3 flex items-start gap-3 hover:shadow-md transition-shadow cursor-pointer" onclick="window.location.href='/weekly'">
            <div class="category-dot mt-1.5" style="background: ${ev.color}"></div>
            <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2">
                    <span class="font-semibold text-sm truncate">${ev.title}</span>
                    ${recurIcon}${typeLabel}
                </div>
                <div class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    ${time}${endTime}${ev.location ? ' · ' + ev.location : ''}
                </div>
                ${ev.description ? `<div class="text-xs text-slate-400 dark:text-slate-500 mt-1 truncate">${ev.description}</div>` : ''}
            </div>
            <span class="badge badge-${ev.category === 'work' ? 'high' : ev.category === 'health' ? 'low' : 'medium'} text-[0.65rem]">${ev.category}</span>
        </div>
    `;
}

function renderAgendaTask(task) {
    const priorityClass = `badge-${task.priority}`;
    return `
        <div class="bg-card-light dark:bg-card-dark rounded-lg border border-border-light dark:border-border-dark p-3 flex items-start gap-3 hover:shadow-md transition-shadow">
            <button class="mt-1 w-5 h-5 rounded border-2 border-slate-300 dark:border-slate-600 flex items-center justify-center hover:border-blue-500 transition-colors flex-shrink-0"
                    onclick="completeAgendaTask(${task.id}, this)">
            </button>
            <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2">
                    <span class="font-semibold text-sm truncate">${task.title}</span>
                    <span class="text-xs opacity-40">Task</span>
                </div>
                ${task.description ? `<div class="text-xs text-slate-400 dark:text-slate-500 mt-1 truncate">${task.description}</div>` : ''}
            </div>
            <span class="badge ${priorityClass} text-[0.65rem]">${task.priority}</span>
        </div>
    `;
}

async function completeAgendaTask(id, btn) {
    try {
        await api(`/api/tasks/${id}/status?status=done`, { method: 'PATCH' });
        btn.closest('.bg-card-light, .dark\\:bg-card-dark').style.opacity = '0.5';
        showToast('Task completed');
        setTimeout(loadAgenda, 500);
    } catch (e) {
        showToast(e.message, 'error');
    }
}

// Initialize
loadAgenda();
