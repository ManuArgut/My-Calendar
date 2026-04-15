// ── Weekly View ──────────────────────────────────────────
const HOUR_START = 6;
const HOUR_END = 23;
let currentWeekStart = null;

function init() {
    const today = new Date();
    currentWeekStart = getWeekDates(today)[0];
    render();
}

function navigateWeek(offset) {
    const d = new Date(currentWeekStart);
    d.setDate(d.getDate() + offset * 7);
    currentWeekStart = d;
    render();
}

function goToToday() {
    currentWeekStart = getWeekDates(new Date())[0];
    render();
}

async function render() {
    const weekDates = getWeekDates(currentWeekStart);
    renderTitle(weekDates);
    renderHeaders(weekDates);
    renderGrid(weekDates);
    await loadEvents(weekDates);
}

function renderTitle(weekDates) {
    const start = weekDates[0];
    const end = weekDates[6];
    const opts = { month: 'short', day: 'numeric' };
    const startStr = start.toLocaleDateString('en-US', opts);
    const endStr = end.toLocaleDateString('en-US', { ...opts, year: 'numeric' });
    document.getElementById('week-title').textContent = `${startStr} – ${endStr}`;
}

function renderHeaders(weekDates) {
    const container = document.getElementById('day-headers');
    container.innerHTML = '';
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    weekDates.forEach((date, i) => {
        const div = document.createElement('div');
        div.className = 'text-center py-2 text-xs font-medium';
        const dayNum = date.getDate();
        const todayClass = isToday(date) ? 'today-header' : '';
        div.innerHTML = `
            <div class="text-slate-400 dark:text-slate-500 uppercase">${days[i]}</div>
            <div class="${todayClass} mt-0.5 text-sm font-bold mx-auto">${dayNum}</div>
        `;
        container.appendChild(div);
    });
}

function renderGrid(weekDates) {
    const grid = document.getElementById('calendar-grid');
    grid.innerHTML = '';

    for (let hour = HOUR_START; hour < HOUR_END; hour++) {
        // Time label
        const label = document.createElement('div');
        label.className = 'time-slot';
        const h = hour > 12 ? hour - 12 : hour;
        const ampm = hour >= 12 ? 'PM' : 'AM';
        label.innerHTML = `<span class="time-label">${h} ${ampm}</span>`;
        grid.appendChild(label);

        // Day columns
        weekDates.forEach((date, dayIdx) => {
            const cell = document.createElement('div');
            cell.className = `time-slot day-column ${isToday(date) ? 'today-column' : ''}`;
            cell.dataset.day = dayIdx;
            cell.dataset.hour = hour;
            cell.addEventListener('click', () => {
                const dt = new Date(date);
                dt.setHours(hour, 0, 0, 0);
                openEventModal(null, dt);
            });
            grid.appendChild(cell);

            // Current time indicator
            if (isToday(date) && hour === new Date().getHours()) {
                const now = new Date();
                const minuteOffset = (now.getMinutes() / 60) * 60;
                const indicator = document.createElement('div');
                indicator.className = 'current-time-line';
                indicator.style.top = minuteOffset + 'px';
                cell.appendChild(indicator);
            }
        });
    }
}

async function loadEvents(weekDates) {
    const start = weekDates[0];
    const end = new Date(weekDates[6]);
    end.setHours(23, 59, 59);

    try {
        const events = await api(`/api/events?start=${start.toISOString()}&end=${end.toISOString()}`);
        renderEvents(events, weekDates);
    } catch (e) {
        console.error('Failed to load events:', e);
    }
}

function renderEvents(events, weekDates) {
    // Remove existing event blocks
    document.querySelectorAll('.event-block').forEach(el => el.remove());

    events.forEach(ev => {
        const evStart = new Date(ev.start_datetime);
        const evEnd = ev.end_datetime ? new Date(ev.end_datetime) : new Date(evStart.getTime() + 60 * 60 * 1000);

        // Find which day column
        const dayIdx = weekDates.findIndex(d => isSameDay(d, evStart));
        if (dayIdx === -1) return;

        const startHour = evStart.getHours() + evStart.getMinutes() / 60;
        const endHour = evEnd.getHours() + evEnd.getMinutes() / 60;
        const duration = Math.max(endHour - startHour, 0.25);

        if (startHour < HOUR_START || startHour >= HOUR_END) return;

        const top = (startHour - HOUR_START) * 60;
        const height = Math.max(duration * 60, 20);

        // Find the correct cell
        const cells = document.querySelectorAll(`.day-column[data-day="${dayIdx}"]`);
        if (!cells.length) return;

        // We'll place the event in the first cell's parent grid context by using absolute positioning
        // Actually, find the cell for the start hour
        const targetCell = document.querySelector(`.day-column[data-day="${dayIdx}"][data-hour="${Math.floor(evStart.getHours())}"]`);
        if (!targetCell) return;

        const block = document.createElement('div');
        block.className = 'event-block';
        block.style.backgroundColor = ev.color + '20';
        block.style.borderLeft = `3px solid ${ev.color}`;
        block.style.color = ev.color;
        block.style.top = (evStart.getMinutes() / 60) * 60 + 'px';
        block.style.height = height + 'px';

        const timeStr = formatTime(ev.start_datetime);
        const recurIcon = ev.is_recurring ? ' 🔄' : '';
        block.innerHTML = `
            <div class="event-title">${ev.title}${recurIcon}</div>
            <div class="event-time">${timeStr}${ev.location ? ' · ' + ev.location : ''}</div>
        `;

        block.addEventListener('click', (e) => {
            e.stopPropagation();
            openEventModal(ev);
        });

        targetCell.style.position = 'relative';
        targetCell.appendChild(block);
    });
}

// ── Event Modal ─────────────────────────────────────────
function openEventModal(event = null, prefillDate = null) {
    const isEdit = !!event;
    const title = isEdit ? 'Edit Event' : 'New Event';
    const defaultStart = prefillDate || new Date();
    const defaultEnd = new Date(defaultStart.getTime() + 60 * 60 * 1000);

    const html = `
        <div class="p-6">
            <div class="flex items-center justify-between mb-5">
                <h3 class="text-lg font-bold">${title}</h3>
                <button onclick="closeModal()" class="btn btn-ghost p-1">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
            </div>
            <form id="event-form" class="space-y-4" onsubmit="saveEvent(event); return false;">
                <div>
                    <label class="form-label">Title</label>
                    <input type="text" name="title" class="form-input" required value="${isEdit ? event.title : ''}" maxlength="200">
                </div>
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="form-label">Start</label>
                        <input type="datetime-local" name="start_datetime" class="form-input" required value="${isEdit ? formatDateTimeLocal(new Date(event.start_datetime)) : formatDateTimeLocal(defaultStart)}">
                    </div>
                    <div>
                        <label class="form-label">End</label>
                        <input type="datetime-local" name="end_datetime" class="form-input" value="${isEdit && event.end_datetime ? formatDateTimeLocal(new Date(event.end_datetime)) : formatDateTimeLocal(defaultEnd)}">
                    </div>
                </div>
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="form-label">Category</label>
                        <select name="category" class="form-input">
                            ${['personal','work','health','social','finance'].map(c => 
                                `<option value="${c}" ${isEdit && event.category === c ? 'selected' : ''}>${c.charAt(0).toUpperCase() + c.slice(1)}</option>`
                            ).join('')}
                        </select>
                    </div>
                    <div>
                        <label class="form-label">Type</label>
                        <select name="event_type" class="form-input">
                            <option value="event" ${isEdit && event.event_type === 'event' ? 'selected' : ''}>Event</option>
                            <option value="routine" ${isEdit && event.event_type === 'routine' ? 'selected' : ''}>Routine</option>
                        </select>
                    </div>
                </div>
                <div>
                    <label class="form-label">Location</label>
                    <input type="text" name="location" class="form-input" value="${isEdit ? (event.location || '') : ''}" maxlength="200">
                </div>
                <div>
                    <label class="form-label">Color</label>
                    <input type="color" name="color" class="w-10 h-8 rounded cursor-pointer border-0" value="${isEdit ? event.color : '#3B82F6'}">
                </div>
                <div>
                    <label class="form-label">Description</label>
                    <textarea name="description" class="form-input" rows="2" maxlength="1000">${isEdit ? (event.description || '') : ''}</textarea>
                </div>
                <div>
                    <label class="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" name="is_recurring" class="w-4 h-4 rounded" ${isEdit && event.is_recurring ? 'checked' : ''} onchange="document.getElementById('recurrence-opts').classList.toggle('hidden', !this.checked)">
                        <span class="text-sm font-medium">Recurring</span>
                    </label>
                    <div id="recurrence-opts" class="${isEdit && event.is_recurring ? '' : 'hidden'} mt-3 grid grid-cols-2 gap-3">
                        <div>
                            <label class="form-label">Repeat</label>
                            <select name="recurrence_rule" class="form-input">
                                ${['daily','weekly','monthly','weekdays'].map(r => 
                                    `<option value="${r}" ${isEdit && event.recurrence_rule === r ? 'selected' : ''}>${r.charAt(0).toUpperCase() + r.slice(1)}</option>`
                                ).join('')}
                            </select>
                        </div>
                        <div>
                            <label class="form-label">Until</label>
                            <input type="date" name="recurrence_end" class="form-input" value="${isEdit && event.recurrence_end ? event.recurrence_end : ''}">
                        </div>
                    </div>
                </div>
                <div class="flex items-center justify-between pt-2">
                    ${isEdit ? `<button type="button" onclick="deleteEvent(${event.id})" class="btn btn-danger btn-sm text-sm">Delete</button>` : '<div></div>'}
                    <div class="flex gap-2">
                        <button type="button" onclick="closeModal()" class="btn btn-ghost">Cancel</button>
                        <button type="submit" class="btn btn-primary">${isEdit ? 'Update' : 'Create'}</button>
                    </div>
                </div>
                <input type="hidden" name="event_id" value="${isEdit ? event.id : ''}">
            </form>
        </div>
    `;
    openModal(html);
}

async function saveEvent(originalEvent) {
    const form = document.getElementById('event-form');
    const fd = new FormData(form);
    const id = fd.get('event_id');

    const data = {
        title: fd.get('title'),
        description: fd.get('description'),
        start_datetime: fd.get('start_datetime'),
        end_datetime: fd.get('end_datetime') || null,
        category: fd.get('category'),
        color: fd.get('color'),
        location: fd.get('location'),
        event_type: fd.get('event_type'),
        is_recurring: fd.get('is_recurring') === 'on',
        recurrence_rule: fd.get('is_recurring') === 'on' ? fd.get('recurrence_rule') : null,
        recurrence_end: fd.get('is_recurring') === 'on' && fd.get('recurrence_end') ? fd.get('recurrence_end') : null,
    };

    try {
        if (id) {
            await api(`/api/events/${id}`, { method: 'PUT', body: data });
            showToast('Event updated');
        } else {
            await api('/api/events', { method: 'POST', body: data });
            showToast('Event created');
        }
        closeModal();
        render();
    } catch (e) {
        showToast(e.message, 'error');
    }
}

async function deleteEvent(id) {
    if (!confirm('Delete this event?')) return;
    try {
        await api(`/api/events/${id}`, { method: 'DELETE' });
        showToast('Event deleted');
        closeModal();
        render();
    } catch (e) {
        showToast(e.message, 'error');
    }
}

// Initialize
init();
