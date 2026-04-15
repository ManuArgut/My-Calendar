// ── Tasks View ──────────────────────────────────────────

async function loadTasks() {
    const status = document.getElementById('filter-status').value;
    const priority = document.getElementById('filter-priority').value;

    let url = '/api/tasks?';
    if (status) url += `status=${status}&`;
    if (priority) url += `priority=${priority}&`;

    try {
        const tasks = await api(url);
        renderTasks(tasks);
        updateSummary(tasks);
    } catch (e) {
        console.error('Failed to load tasks:', e);
    }
}

function updateSummary(tasks) {
    const total = tasks.length;
    const done = tasks.filter(t => t.status === 'done').length;
    const pending = tasks.filter(t => t.status === 'pending').length;
    const inProgress = tasks.filter(t => t.status === 'in_progress').length;
    document.getElementById('task-summary').textContent = `${total} total · ${done} done · ${inProgress} in progress · ${pending} pending`;
}

function renderTasks(tasks) {
    const container = document.getElementById('task-list');
    const empty = document.getElementById('task-empty');

    if (tasks.length === 0) {
        container.innerHTML = '';
        empty.classList.remove('hidden');
        return;
    }
    empty.classList.add('hidden');

    container.innerHTML = tasks.map(task => {
        const isDone = task.status === 'done';
        const priorityClass = `badge-${task.priority}`;
        const statusIcon = isDone ? '✓' : '';
        const statusColors = {
            pending: 'border-slate-300 dark:border-slate-600',
            in_progress: 'border-blue-400 bg-blue-50 dark:bg-blue-900/20',
            done: 'border-green-400 bg-green-500 text-white',
        };
        const checkClass = statusColors[task.status] || statusColors.pending;
        const dueDateStr = task.due_date ? formatDate(task.due_date) : '';
        const isOverdue = task.due_date && task.status !== 'done' && new Date(task.due_date) < new Date();

        return `
            <div class="bg-card-light dark:bg-card-dark rounded-lg border border-border-light dark:border-border-dark p-3 flex items-center gap-3 hover:shadow-md transition-all slide-up ${isDone ? 'opacity-60' : ''}">
                <button class="w-6 h-6 rounded-full border-2 ${checkClass} flex items-center justify-center text-xs font-bold flex-shrink-0 transition-colors hover:border-blue-500"
                        onclick="cycleStatus(${task.id}, '${task.status}')">
                    ${statusIcon}
                </button>
                <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-2 flex-wrap">
                        <span class="font-semibold text-sm ${isDone ? 'line-through' : ''} truncate">${task.title}</span>
                        <span class="badge ${priorityClass} text-[0.65rem]">${task.priority}</span>
                        <span class="category-dot" style="background: ${getCategoryColor(task.category)}"></span>
                    </div>
                    <div class="flex items-center gap-3 mt-1 text-xs text-slate-400 dark:text-slate-500">
                        ${dueDateStr ? `<span class="${isOverdue ? 'text-red-500 font-semibold' : ''}">${isOverdue ? '⚠ ' : ''}${dueDateStr}</span>` : ''}
                        ${task.description ? `<span class="truncate">${task.description}</span>` : ''}
                    </div>
                </div>
                <div class="flex items-center gap-1 flex-shrink-0">
                    <button onclick="openTaskModal(${JSON.stringify(task).replace(/"/g, '&quot;')})" class="btn btn-ghost p-1.5" title="Edit">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                    </button>
                    <button onclick="deleteTask(${task.id})" class="btn btn-ghost p-1.5 text-red-400 hover:text-red-600" title="Delete">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

async function cycleStatus(id, current) {
    const next = { pending: 'in_progress', in_progress: 'done', done: 'pending' };
    try {
        await api(`/api/tasks/${id}/status?status=${next[current]}`, { method: 'PATCH' });
        showToast(`Status: ${next[current].replace('_', ' ')}`);
        loadTasks();
    } catch (e) {
        showToast(e.message, 'error');
    }
}

// ── Task Modal ──────────────────────────────────────────
function openTaskModal(task = null) {
    const isEdit = !!task;
    const title = isEdit ? 'Edit Task' : 'New Task';

    const html = `
        <div class="p-6">
            <div class="flex items-center justify-between mb-5">
                <h3 class="text-lg font-bold">${title}</h3>
                <button onclick="closeModal()" class="btn btn-ghost p-1">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
            </div>
            <form id="task-form" class="space-y-4" onsubmit="saveTask(event); return false;">
                <div>
                    <label class="form-label">Title</label>
                    <input type="text" name="title" class="form-input" required value="${isEdit ? task.title : ''}" maxlength="200">
                </div>
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="form-label">Due Date</label>
                        <input type="date" name="due_date" class="form-input" value="${isEdit && task.due_date ? task.due_date : ''}">
                    </div>
                    <div>
                        <label class="form-label">Priority</label>
                        <select name="priority" class="form-input">
                            ${['low','medium','high'].map(p => 
                                `<option value="${p}" ${isEdit && task.priority === p ? 'selected' : ''}>${p.charAt(0).toUpperCase() + p.slice(1)}</option>`
                            ).join('')}
                        </select>
                    </div>
                </div>
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="form-label">Status</label>
                        <select name="status" class="form-input">
                            ${['pending','in_progress','done'].map(s => 
                                `<option value="${s}" ${isEdit && task.status === s ? 'selected' : ''}>${s.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>`
                            ).join('')}
                        </select>
                    </div>
                    <div>
                        <label class="form-label">Category</label>
                        <select name="category" class="form-input">
                            ${['personal','work','health','social','finance'].map(c => 
                                `<option value="${c}" ${isEdit && task.category === c ? 'selected' : ''}>${c.charAt(0).toUpperCase() + c.slice(1)}</option>`
                            ).join('')}
                        </select>
                    </div>
                </div>
                <div>
                    <label class="form-label">Description</label>
                    <textarea name="description" class="form-input" rows="2" maxlength="1000">${isEdit ? (task.description || '') : ''}</textarea>
                </div>
                <div class="flex justify-end gap-2 pt-2">
                    <button type="button" onclick="closeModal()" class="btn btn-ghost">Cancel</button>
                    <button type="submit" class="btn btn-primary">${isEdit ? 'Update' : 'Create'}</button>
                </div>
                <input type="hidden" name="task_id" value="${isEdit ? task.id : ''}">
            </form>
        </div>
    `;
    openModal(html);
}

async function saveTask(e) {
    e.preventDefault();
    const form = document.getElementById('task-form');
    const fd = new FormData(form);
    const id = fd.get('task_id');

    const data = {
        title: fd.get('title'),
        description: fd.get('description'),
        due_date: fd.get('due_date') || null,
        priority: fd.get('priority'),
        status: fd.get('status'),
        category: fd.get('category'),
    };

    try {
        if (id) {
            await api(`/api/tasks/${id}`, { method: 'PUT', body: data });
            showToast('Task updated');
        } else {
            await api('/api/tasks', { method: 'POST', body: data });
            showToast('Task created');
        }
        closeModal();
        loadTasks();
    } catch (e) {
        showToast(e.message, 'error');
    }
}

async function deleteTask(id) {
    if (!confirm('Delete this task?')) return;
    try {
        await api(`/api/tasks/${id}`, { method: 'DELETE' });
        showToast('Task deleted');
        loadTasks();
    } catch (e) {
        showToast(e.message, 'error');
    }
}

// Initialize
loadTasks();
