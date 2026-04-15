// ── Goals View ──────────────────────────────────────────

async function loadGoals() {
    const status = document.getElementById('filter-goal-status').value;
    let url = '/api/goals?';
    if (status) url += `status=${status}&`;

    try {
        const goals = await api(url);
        renderGoals(goals);
        updateGoalSummary(goals);
    } catch (e) {
        console.error('Failed to load goals:', e);
    }
}

function updateGoalSummary(goals) {
    const active = goals.filter(g => g.status === 'active').length;
    const completed = goals.filter(g => g.status === 'completed').length;
    document.getElementById('goal-summary').textContent = `${goals.length} total · ${active} active · ${completed} completed`;
}

function renderGoals(goals) {
    const container = document.getElementById('goal-list');
    const empty = document.getElementById('goal-empty');

    if (goals.length === 0) {
        container.innerHTML = '';
        empty.classList.remove('hidden');
        return;
    }
    empty.classList.add('hidden');

    container.innerHTML = goals.map(goal => {
        const progressColor = goal.progress >= 75 ? '#10B981' : goal.progress >= 40 ? '#F59E0B' : '#3B82F6';
        const statusBadge = {
            active: '<span class="status-chip bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">Active</span>',
            completed: '<span class="status-chip bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400">Completed</span>',
            paused: '<span class="status-chip bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400">Paused</span>',
        };
        const targetStr = goal.target_date ? formatDate(goal.target_date) : 'No deadline';

        const milestonesHtml = (goal.milestones || []).map(m => `
            <div class="flex items-center gap-2 py-1.5 ${m.is_completed ? 'opacity-60' : ''}">
                <button class="w-5 h-5 rounded border-2 flex items-center justify-center text-xs flex-shrink-0 transition-colors
                    ${m.is_completed ? 'border-green-400 bg-green-500 text-white' : 'border-slate-300 dark:border-slate-600 hover:border-blue-500'}"
                    onclick="toggleMilestone(${goal.id}, ${m.id}, ${!m.is_completed})">
                    ${m.is_completed ? '✓' : ''}
                </button>
                <span class="text-sm ${m.is_completed ? 'line-through' : ''} flex-1 truncate">${m.title}</span>
                ${m.target_date ? `<span class="text-xs text-slate-400 flex-shrink-0">${formatDate(m.target_date)}</span>` : ''}
            </div>
        `).join('');

        return `
            <div class="bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-5 slide-up">
                <div class="flex items-start justify-between mb-3">
                    <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-2 mb-1 flex-wrap">
                            <h3 class="font-bold text-base truncate">${goal.title}</h3>
                            ${statusBadge[goal.status] || ''}
                        </div>
                        <p class="text-xs text-slate-400 dark:text-slate-500">${targetStr} · <span class="category-dot" style="background: ${getCategoryColor(goal.category)}; display:inline-block; vertical-align:middle;"></span> ${goal.category}</p>
                    </div>
                    <div class="flex items-center gap-1 flex-shrink-0 ml-2">
                        <button onclick='openGoalModal(${JSON.stringify(goal).replace(/'/g, "&#39;")})' class="btn btn-ghost p-1.5" title="Edit">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                        </button>
                        <button onclick="deleteGoal(${goal.id})" class="btn btn-ghost p-1.5 text-red-400 hover:text-red-600" title="Delete">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                        </button>
                    </div>
                </div>

                ${goal.description ? `<p class="text-sm text-slate-500 dark:text-slate-400 mb-3">${goal.description}</p>` : ''}

                <!-- Progress Bar -->
                <div class="mb-3">
                    <div class="flex items-center justify-between text-xs mb-1">
                        <span class="font-semibold" style="color: ${progressColor}">${goal.progress}%</span>
                        <span class="text-slate-400">${(goal.milestones || []).filter(m => m.is_completed).length}/${(goal.milestones || []).length} milestones</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${goal.progress}%; background: ${progressColor}"></div>
                    </div>
                </div>

                <!-- Milestones -->
                ${(goal.milestones || []).length > 0 ? `
                    <details class="mt-2">
                        <summary class="text-xs font-semibold text-slate-400 dark:text-slate-500 cursor-pointer hover:text-slate-600 dark:hover:text-slate-300 select-none">
                            Milestones
                        </summary>
                        <div class="mt-2 pl-1 border-l-2 border-border-light dark:border-border-dark ml-2">
                            ${milestonesHtml}
                        </div>
                    </details>
                ` : ''}

                <!-- Add Milestone -->
                <div class="mt-3 pt-3 border-t border-border-light dark:border-border-dark">
                    <form class="flex gap-2" onsubmit="addMilestone(event, ${goal.id})">
                        <input type="text" placeholder="Add milestone..." class="form-input text-sm flex-1" name="milestone_title" required maxlength="200">
                        <input type="date" class="form-input text-sm w-auto" name="milestone_date">
                        <button type="submit" class="btn btn-primary py-1 px-3 text-sm">+</button>
                    </form>
                </div>
            </div>
        `;
    }).join('');
}

async function toggleMilestone(goalId, milestoneId, completed) {
    try {
        await api(`/api/goals/${goalId}/milestones/${milestoneId}`, {
            method: 'PUT',
            body: { is_completed: completed },
        });
        showToast(completed ? 'Milestone completed!' : 'Milestone reopened');
        loadGoals();
    } catch (e) {
        showToast(e.message, 'error');
    }
}

async function addMilestone(e, goalId) {
    e.preventDefault();
    const form = e.target;
    const title = form.milestone_title.value;
    const targetDate = form.milestone_date.value || null;

    try {
        await api(`/api/goals/${goalId}/milestones`, {
            method: 'POST',
            body: { title, target_date: targetDate },
        });
        showToast('Milestone added');
        loadGoals();
    } catch (e) {
        showToast(e.message, 'error');
    }
}

// ── Goal Modal ──────────────────────────────────────────
function openGoalModal(goal = null) {
    const isEdit = !!goal;
    const title = isEdit ? 'Edit Goal' : 'New Goal';

    const html = `
        <div class="p-6">
            <div class="flex items-center justify-between mb-5">
                <h3 class="text-lg font-bold">${title}</h3>
                <button onclick="closeModal()" class="btn btn-ghost p-1">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
            </div>
            <form id="goal-form" class="space-y-4" onsubmit="saveGoal(event); return false;">
                <div>
                    <label class="form-label">Title</label>
                    <input type="text" name="title" class="form-input" required value="${isEdit ? goal.title : ''}" maxlength="200">
                </div>
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="form-label">Target Date</label>
                        <input type="date" name="target_date" class="form-input" value="${isEdit && goal.target_date ? goal.target_date : ''}">
                    </div>
                    <div>
                        <label class="form-label">Status</label>
                        <select name="status" class="form-input">
                            ${['active','completed','paused'].map(s => 
                                `<option value="${s}" ${isEdit && goal.status === s ? 'selected' : ''}>${s.charAt(0).toUpperCase() + s.slice(1)}</option>`
                            ).join('')}
                        </select>
                    </div>
                </div>
                <div>
                    <label class="form-label">Category</label>
                    <select name="category" class="form-input">
                        ${['personal','work','health','social','finance'].map(c => 
                            `<option value="${c}" ${isEdit && goal.category === c ? 'selected' : ''}>${c.charAt(0).toUpperCase() + c.slice(1)}</option>`
                        ).join('')}
                    </select>
                </div>
                <div>
                    <label class="form-label">Description</label>
                    <textarea name="description" class="form-input" rows="2" maxlength="1000">${isEdit ? (goal.description || '') : ''}</textarea>
                </div>
                <div class="flex justify-end gap-2 pt-2">
                    <button type="button" onclick="closeModal()" class="btn btn-ghost">Cancel</button>
                    <button type="submit" class="btn btn-primary">${isEdit ? 'Update' : 'Create'}</button>
                </div>
                <input type="hidden" name="goal_id" value="${isEdit ? goal.id : ''}">
            </form>
        </div>
    `;
    openModal(html);
}

async function saveGoal(e) {
    e.preventDefault();
    const form = document.getElementById('goal-form');
    const fd = new FormData(form);
    const id = fd.get('goal_id');

    const data = {
        title: fd.get('title'),
        description: fd.get('description'),
        target_date: fd.get('target_date') || null,
        status: fd.get('status'),
        category: fd.get('category'),
    };

    try {
        if (id) {
            await api(`/api/goals/${id}`, { method: 'PUT', body: data });
            showToast('Goal updated');
        } else {
            await api('/api/goals', { method: 'POST', body: data });
            showToast('Goal created');
        }
        closeModal();
        loadGoals();
    } catch (e) {
        showToast(e.message, 'error');
    }
}

async function deleteGoal(id) {
    if (!confirm('Delete this goal and all its milestones?')) return;
    try {
        await api(`/api/goals/${id}`, { method: 'DELETE' });
        showToast('Goal deleted');
        loadGoals();
    } catch (e) {
        showToast(e.message, 'error');
    }
}

// Initialize
loadGoals();
