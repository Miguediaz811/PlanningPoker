import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const { SUPABASE_URL, SUPABASE_ANON_KEY } = window.CONFIG || {};
const ui = {
  alert: document.getElementById('alert'),
  configWarning: document.getElementById('config-warning'),
  tabs: Array.from(document.querySelectorAll('.tab-btn-new')),
  panels: {
    team: document.getElementById('tab-team'),
    sprints: document.getElementById('tab-sprints'),
    stories: document.getElementById('tab-stories'),
    estimate: document.getElementById('tab-estimate'),
  },
  teamForm: document.getElementById('form-team'),
  teamName: document.getElementById('team-name'),
  teamsList: document.getElementById('teams-list'),
  memberForm: document.getElementById('form-member'),
  memberName: document.getElementById('member-name'),
  membersList: document.getElementById('members-list'),
  sprintForm: document.getElementById('form-sprint'),
  sprintName: document.getElementById('sprint-name'),
  sprintStart: document.getElementById('sprint-start'),
  sprintEnd: document.getElementById('sprint-end'),
  sprintsList: document.getElementById('sprints-list'),
  storyForm: document.getElementById('form-story'),
  storySprint: document.getElementById('story-sprint'),
  storyTitle: document.getElementById('story-title'),
  storyPriority: document.getElementById('story-priority'),
  storyDesc: document.getElementById('story-description'),
  storiesList: document.getElementById('stories-list'),
  estimateSprint: document.getElementById('estimate-sprint'),
  estimateStory: document.getElementById('estimate-story'),
  storyDetail: document.getElementById('story-detail'),
  votesGrid: document.getElementById('votes-grid'),
  btnReveal: document.getElementById('btn-reveal'),
  btnResetVotes: document.getElementById('btn-reset-votes'),
  stats: document.getElementById('stats'),
  consensus: document.getElementById('consensus'),
  // Modales
  modalConfirm: document.getElementById('modal-confirm'),
  modalConfirmTitle: document.getElementById('modal-confirm-title'),
  modalConfirmMessage: document.getElementById('modal-confirm-message'),
  modalConfirmCancel: document.getElementById('modal-confirm-cancel'),
  modalConfirmOk: document.getElementById('modal-confirm-ok'),
  // Modales de edición
  modalEditTeam: document.getElementById('modal-edit-team'),
  formEditTeam: document.getElementById('form-edit-team'),
  editTeamId: document.getElementById('edit-team-id'),
  editTeamName: document.getElementById('edit-team-name'),
  modalEditTeamCancel: document.getElementById('modal-edit-team-cancel'),
  modalEditMember: document.getElementById('modal-edit-member'),
  formEditMember: document.getElementById('form-edit-member'),
  editMemberId: document.getElementById('edit-member-id'),
  editMemberName: document.getElementById('edit-member-name'),
  modalEditMemberCancel: document.getElementById('modal-edit-member-cancel'),
  modalEditSprint: document.getElementById('modal-edit-sprint'),
  formEditSprint: document.getElementById('form-edit-sprint'),
  editSprintId: document.getElementById('edit-sprint-id'),
  editSprintName: document.getElementById('edit-sprint-name'),
  editSprintStart: document.getElementById('edit-sprint-start'),
  editSprintEnd: document.getElementById('edit-sprint-end'),
  modalEditSprintCancel: document.getElementById('modal-edit-sprint-cancel'),
  modalEditStory: document.getElementById('modal-edit-story'),
  formEditStory: document.getElementById('form-edit-story'),
  editStoryId: document.getElementById('edit-story-id'),
  editStorySprint: document.getElementById('edit-story-sprint'),
  editStoryTitle: document.getElementById('edit-story-title'),
  editStoryPriority: document.getElementById('edit-story-priority'),
  editStoryDescription: document.getElementById('edit-story-description'),
  modalEditStoryCancel: document.getElementById('modal-edit-story-cancel'),
};

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  ui.configWarning.classList.remove('hidden');
}
const supabase = createClient(SUPABASE_URL || 'https://example.com', SUPABASE_ANON_KEY || 'anon');

/** Deck y helpers */
const FIB_DECK = [0,1,2,3,5,8,13,20,40,100,'?','☕️'];
const NUMBERS = FIB_DECK.filter(v => typeof v === 'number');
const median = arr => { const s=[...arr].sort((a,b)=>a-b); const m=Math.floor(s.length/2); return s.length%2?s[m]:(s[m-1]+s[m])/2; };
const nearestFib = n => NUMBERS.reduce((best,v)=>Math.abs(v-n)<Math.abs(best-n)?v:best, NUMBERS[0]);

/** Estado UI */
const state = {
  currentTeamId: null,
  teams: [],
  members: [],
  sprints: [],
  stories: [],
  votes: {}, // memberId -> value
  revealed: false,
  pendingAction: null, // Para el modal de confirmación
};

/** Utils UI */
function setAlert(msg, type='success') {
  ui.alert.textContent = msg;
  ui.alert.className = type==='success' ? 'rounded-xl p-3 text-sm bg-emerald-900/20 text-emerald-300 border border-emerald-700' :
                      type==='error' ? 'rounded-xl p-3 text-sm bg-rose-900/20 text-rose-300 border border-rose-700' :
                      'rounded-xl p-3 text-sm bg-slate-700 text-slate-200 border border-slate-600';
  ui.alert.classList.remove('hidden');
  setTimeout(()=>ui.alert.classList.add('hidden'), 3000);
}

function icon(name, cls='w-4 h-4') { return `<i data-lucide="${name}" class="${cls}"></i>`; }
function fmtDate(d) { return new Date(d).toLocaleDateString(); }

/** Modal de Confirmación */
function showConfirmModal(title, message, onConfirm) {
  ui.modalConfirmTitle.textContent = title;
  ui.modalConfirmMessage.textContent = message;
  state.pendingAction = onConfirm;
  ui.modalConfirm.classList.remove('hidden');
}

function hideConfirmModal() {
  ui.modalConfirm.classList.add('hidden');
  state.pendingAction = null;
}

/** Modal de Edición */
function showEditModal(modal) {
  modal.classList.remove('hidden');
}

function hideEditModal(modal) {
  modal.classList.add('hidden');
}

/** Tabs */
ui.tabs.forEach(btn => {
  btn.addEventListener('click', () => {
    ui.tabs.forEach(b => b.setAttribute('aria-selected', 'false'));
    btn.setAttribute('aria-selected', 'true');
    const target = btn.dataset.tab;
    Object.values(ui.panels).forEach(p => p.classList.add('hidden'));
    document.getElementById(target).classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});
// Select first tab
document.querySelector('.tab-btn-new')?.setAttribute('aria-selected','true');

/** Eventos de Modales */
ui.modalConfirmCancel.addEventListener('click', hideConfirmModal);
ui.modalConfirmOk.addEventListener('click', () => {
  if (state.pendingAction) {
    state.pendingAction();
  }
  hideConfirmModal();
});

ui.modalEditTeamCancel.addEventListener('click', () => hideEditModal(ui.modalEditTeam));
ui.modalEditMemberCancel.addEventListener('click', () => hideEditModal(ui.modalEditMember));
ui.modalEditSprintCancel.addEventListener('click', () => hideEditModal(ui.modalEditSprint));
ui.modalEditStoryCancel.addEventListener('click', () => hideEditModal(ui.modalEditStory));

/** SUPABASE CRUD */
async function loadTeams() {
  const { data, error } = await supabase.from('teams').select('*').order('created_at', { ascending: true });
  if (error) return console.error(error);
  state.teams = data || [];
  renderTeams();
}

async function createTeam(name) {
  const { data, error } = await supabase.from('teams').insert({ name }).select().single();
  if (error) throw error;
  state.currentTeamId = data.id;
  await loadTeams();
  await loadMembers();
  await loadSprints();
  await loadStories();
  setAlert('Equipo creado');
}

async function updateTeam(id, name) {
  const { error } = await supabase.from('teams').update({ name }).eq('id', id);
  if (error) throw error;
  await loadTeams();
  setAlert('Equipo actualizado');
}

async function deleteTeam(id) {
  const { error } = await supabase.from('teams').delete().eq('id', id);
  if (error) throw error;
  if (state.currentTeamId === id) state.currentTeamId = null;
  await loadTeams();
  setAlert('Equipo eliminado');
}

async function loadMembers() {
  if (!state.currentTeamId) { state.members = []; renderMembers(); return; }
  const { data, error } = await supabase.from('members').select('*').eq('team_id', state.currentTeamId).order('created_at', { ascending: true });
  if (error) return console.error(error);
  state.members = data || [];
  renderMembers();
}

async function createMember(name) {
  if (!state.currentTeamId) throw new Error('Selecciona un equipo');
  const { error } = await supabase.from('members').insert({ name, team_id: state.currentTeamId });
  if (error) throw error;
  await loadMembers();
  setAlert('Integrante agregado');
}

async function updateMember(id, name) {
  const { error } = await supabase.from('members').update({ name }).eq('id', id);
  if (error) throw error;
  await loadMembers();
  setAlert('Integrante actualizado');
}

async function deleteMember(id) {
  const { error } = await supabase.from('members').delete().eq('id', id);
  if (error) throw error;
  await loadMembers();
  setAlert('Integrante eliminado');
}

async function loadSprints() {
  if (!state.currentTeamId) { state.sprints = []; renderSprints(); return; }
  const { data, error } = await supabase.from('sprints').select('*').eq('team_id', state.currentTeamId).order('start_date', { ascending: true });
  if (error) return console.error(error);
  state.sprints = data || [];
  renderSprints();
}

async function createSprint(name, start, end) {
  if (!state.currentTeamId) throw new Error('Selecciona un equipo');
  const { error } = await supabase.from('sprints').insert({ name, start_date: start, end_date: end, team_id: state.currentTeamId });
  if (error) throw error;
  await loadSprints();
  setAlert('Sprint creado');
}

async function updateSprint(id, name, start, end) {
  const { error } = await supabase.from('sprints').update({ name, start_date: start, end_date: end }).eq('id', id);
  if (error) throw error;
  await loadSprints();
  setAlert('Sprint actualizado');
}

async function deleteSprint(id) {
  const { error } = await supabase.from('sprints').delete().eq('id', id);
  if (error) throw error;
  await loadSprints();
  setAlert('Sprint eliminado');
}

async function loadStories() {
  const { data, error } = await supabase.from('stories').select('*, sprints (id, name)').order('created_at', { ascending: true });
  if (error) return console.error(error);
  state.stories = data || [];
  renderStories();
}

async function createStory({ sprint_id, title, description, priority }) {
  const { error } = await supabase.from('stories').insert({ sprint_id, title, description, priority: Number(priority) });
  if (error) throw error;
  await loadStories();
  setAlert('Historia creada');
}

async function updateStory(id, { sprint_id, title, description, priority }) {
  const { error } = await supabase.from('stories').update({ sprint_id, title, description, priority: Number(priority) }).eq('id', id);
  if (error) throw error;
  await loadStories();
  setAlert('Historia actualizada');
}

async function deleteStory(id) {
  const { error } = await supabase.from('stories').delete().eq('id', id);
  if (error) throw error;
  await loadStories();
  setAlert('Historia eliminada');
}

async function updateFinalEstimate(storyId, value) {
  const { error } = await supabase.from('stories').update({ final_estimate: value }).eq('id', storyId);
  if (error) throw error;
  await loadStories();
  setAlert('Estimación guardada en la historia');
}

async function upsertEstimates(storyId, votes) {
  // votes: { memberId: value }
  const rows = Object.entries(votes).map(([member_id, value]) => ({ story_id: storyId, member_id, value }));
  if (!rows.length) return;
  const { error } = await supabase.from('story_estimates').upsert(rows, { onConflict: 'story_id,member_id' });
  if (error) throw error;
}

/** Renderers */
function renderTeams() {
  const container = ui.teamsList;
  container.innerHTML = '';
  if (!state.teams.length) {
    container.innerHTML = `<div class="text-sm text-textdark">Aún no hay equipos. Crea el primero.</div>`;
  }
  state.teams.forEach(team => {
    const selected = team.id === state.currentTeamId;
    const el = document.createElement('div');
    el.className = `rounded-xl border p-3 flex items-center justify-between bg-secondary border-secondary/50 ${selected ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''}`;
    el.innerHTML = `
      <div class="flex items-center gap-2">
        <span class="badge-new">${icon('users')}<span class="ml-1">${team.name}</span></span>
      </div>
      <div class="flex items-center gap-2">
        <button class="btn-ghost-new select-team">${icon('check', 'w-4 h-4 mr-1')}Seleccionar</button>
        <button class="btn-ghost-new text-primary edit-team" aria-label="Editar equipo">${icon('edit')}</button>
        <button class="btn-ghost-new text-rose-500 delete-team" aria-label="Eliminar equipo">${icon('trash')}</button>
      </div>`;
    el.querySelector('.select-team').addEventListener('click', async () => {
      state.currentTeamId = team.id;
      await loadMembers();
      await loadSprints();
      await loadStories();
      renderTeams();
      setAlert('Equipo seleccionado');
    });
    el.querySelector('.edit-team').addEventListener('click', () => {
      ui.editTeamId.value = team.id;
      ui.editTeamName.value = team.name;
      showEditModal(ui.modalEditTeam);
    });
    el.querySelector('.delete-team').addEventListener('click', () => {
      showConfirmModal(
        'Eliminar Equipo',
        `¿Estás seguro de eliminar el equipo "${team.name}" y todo su contenido? Esta acción no se puede deshacer.`,
        () => deleteTeam(team.id)
      );
    });
    container.appendChild(el);
  });
}

function renderMembers() {
  const list = ui.membersList;
  list.innerHTML = '';
  if (!state.currentTeamId) {
    list.innerHTML = `<li class="p-3 text-sm text-textdark">Selecciona o crea un equipo.</li>`;
    return;
  }
  if (!state.members.length) {
    list.innerHTML = `<li class="p-3 text-sm text-textdark">Agrega integrantes al equipo.</li>`;
  }
  state.members.forEach(m => {
    const li = document.createElement('li');
    li.className = 'flex items-center justify-between p-2 text-textlight';
    li.innerHTML = `<div class="flex items-center gap-2">${icon('user')}<span>${m.name}</span></div>
      <div class="flex items-center gap-2">
        <button class="btn-ghost-new text-primary edit-member" aria-label="Editar integrante">${icon('edit')}</button>
        <button class="btn-ghost-new text-rose-500 delete-member" aria-label="Eliminar integrante">${icon('trash')}</button>
      </div>`;
    li.querySelector('.edit-member').addEventListener('click', () => {
      ui.editMemberId.value = m.id;
      ui.editMemberName.value = m.name;
      showEditModal(ui.modalEditMember);
    });
    li.querySelector('.delete-member').addEventListener('click', () => {
      showConfirmModal(
        'Eliminar Integrante',
        `¿Estás seguro de eliminar al integrante "${m.name}"?`,
        () => deleteMember(m.id)
      );
    });
    list.appendChild(li);
  });
}

function renderSprints() {
  const container = ui.sprintsList;
  const selStorySprint = ui.storySprint;
  const selEstimateSprint = ui.estimateSprint;
  const selEditStorySprint = ui.editStorySprint;
  container.innerHTML = '';
  selStorySprint.innerHTML = '<option value="">— Sprint —</option>';
  selEstimateSprint.innerHTML = '<option value="">— Sprint —</option>';
  selEditStorySprint.innerHTML = '<option value="">— Sprint —</option>';

  state.sprints.forEach(s => {
    const card = document.createElement('div');
    card.className = 'rounded-xl border p-3 bg-secondary border-secondary/50 flex items-center justify-between text-textlight';
    card.innerHTML = `
      <div>
        <div class="font-medium">${icon('calendar-check')} <span class="align-middle">${s.name}</span></div>
        <div class="text-xs text-textdark">${fmtDate(s.start_date)} – ${fmtDate(s.end_date)}</div>
      </div>
      <div class="flex items-center gap-2">
        <button class="btn-ghost-new text-primary edit-sprint" aria-label="Editar sprint">${icon('edit')}</button>
        <button class="btn-ghost-new text-rose-500 delete-sprint" aria-label="Eliminar sprint">${icon('trash')}</button>
      </div>`;
    card.querySelector('.edit-sprint').addEventListener('click', () => {
      ui.editSprintId.value = s.id;
      ui.editSprintName.value = s.name;
      ui.editSprintStart.value = s.start_date;
      ui.editSprintEnd.value = s.end_date;
      showEditModal(ui.modalEditSprint);
    });
    card.querySelector('.delete-sprint').addEventListener('click', () => {
      showConfirmModal(
        'Eliminar Sprint',
        `¿Estás seguro de eliminar el sprint "${s.name}"?`,
        () => deleteSprint(s.id)
      );
    });
    container.appendChild(card);

    // options para selects
    const opt1 = new Option(s.name, s.id); selStorySprint.add(opt1);
    const opt2 = new Option(s.name, s.id); selEstimateSprint.add(opt2);
    const opt3 = new Option(s.name, s.id); selEditStorySprint.add(opt3);
  });
}

function renderStories() {
  const container = ui.storiesList;
  const selStory = ui.estimateStory;
  container.innerHTML = '';
  selStory.innerHTML = '<option value="">— Historia —</option>';

  state.stories.forEach(st => {
    const div = document.createElement('div');
    div.className = 'rounded-xl border p-3 flex flex-col gap-2 bg-secondary border-secondary/50 text-textlight';
    div.innerHTML = `
      <div class="flex items-center justify-between">
        <div class="font-medium">${icon('book-open')} <span class="align-middle">${st.title}</span></div>
        <div class="text-xs text-textdark">${st.sprints ? st.sprints.name : '—'}</div>
      </div>
      <p class="text-sm text-textdark">${st.description || ''}</p>
      <div class="flex items-center justify-between">
        <span class="badge-new">Prioridad: ${st.priority ?? 2}</span>
        <div class="flex items-center gap-2">
          <span class="badge-new">${icon('bar-chart-2')} Estimación: <b class="ml-1">${st.final_estimate ?? '—'}</b></span>
          <button class="btn-ghost-new text-primary edit-story" aria-label="Editar historia">${icon('edit')}</button>
          <button class="btn-ghost-new text-rose-500 delete-story" aria-label="Eliminar historia">${icon('trash')}</button>
        </div>
      </div>`;
    div.querySelector('.edit-story').addEventListener('click', () => {
      ui.editStoryId.value = st.id;
      ui.editStorySprint.value = st.sprint_id || '';
      ui.editStoryTitle.value = st.title;
      ui.editStoryPriority.value = st.priority || 2;
      ui.editStoryDescription.value = st.description || '';
      showEditModal(ui.modalEditStory);
    });
    div.querySelector('.delete-story').addEventListener('click', () => {
      showConfirmModal(
        'Eliminar Historia',
        `¿Estás seguro de eliminar la historia "${st.title}"?`,
        () => deleteStory(st.id)
      );
    });
    container.appendChild(div);

    // options
    const opt = new Option(st.title, st.id);
    selStory.add(opt);
  });
}

/** Estimación */
function renderVotesGrid() {
  ui.votesGrid.innerHTML = '';
  const storyId = ui.estimateStory.value;
  if (!storyId) {
    ui.votesGrid.innerHTML = `<div class="text-sm text-textdark">Selecciona una historia.</div>`;
    return;
  }
  state.members.forEach(m => {
    const vote = state.votes[m.id] ?? null;
    const card = document.createElement('div');
    card.className = 'rounded-xl border p-3 bg-slate-700 border-secondary/50 text-textlight';
    card.innerHTML = `
      <div class="flex items-center justify-between mb-2">
        <div class="font-medium">${icon('user')} ${m.name}</div>
        <div class="text-xl font-semibold text-primary">${state.revealed ? (vote ?? '–') : (vote!=null ? '✔' : '–')}</div>
      </div>
      <div class="flex flex-wrap gap-1">
        ${FIB_DECK.map(v => `<button class="btn-ghost-new px-2 py-1 text-xs vote" data-uid="${m.id}" data-v="${v}">${v}</button>`).join('')}
      </div>`;
    card.querySelectorAll('.vote').forEach(b => b.addEventListener('click', () => {
      state.votes[b.dataset.uid] = b.dataset.v === '?' || b.dataset.v === '☕️' ? b.dataset.v : Number(b.dataset.v);
      renderVotesGrid();
    }));
    ui.votesGrid.appendChild(card);
  });
}

function calcStats() {
  const numeric = Object.values(state.votes).filter(v => typeof v === 'number');
  if (!numeric.length) return { mean: null, median: null, suggestion: null };
  const mean = (numeric.reduce((a,b)=>a+b,0)/numeric.length).toFixed(2);
  const med = median(numeric);
  const suggestion = nearestFib(med);
  return { mean, median: med, suggestion };
}

function renderStats() {
  const s = calcStats();
  if (!s.median) { ui.stats.textContent = 'Sin votos numéricos aún.'; ui.consensus.innerHTML=''; return; }
  ui.stats.innerHTML = `Media: <b class="text-primary">${s.mean}</b> · Mediana: <b class="text-primary">${s.median}</b> · Sugerencia: <b class="text-primary">${s.suggestion}</b>`;
  ui.consensus.innerHTML = `
    <div class="flex flex-wrap items-center gap-2">
      <button id="btn-save-estimate" class="btn-new">${icon('check', 'w-4 h-4 mr-2')}Guardar estimación sugerida (${s.suggestion})</button>
      <button id="btn-save-votes" class="btn-ghost-new">${icon('save', 'w-4 h-4 mr-2')}Guardar votos</button>
    </div>`;
  document.getElementById('btn-save-estimate').onclick = async () => {
    const storyId = ui.estimateStory.value;
    await updateFinalEstimate(storyId, s.suggestion);
    await upsertEstimates(storyId, state.votes);
    setAlert('Estimación final guardada');
    await loadStories();
  };
  document.getElementById('btn-save-votes').onclick = async () => {
    await upsertEstimates(ui.estimateStory.value, state.votes);
    setAlert('Votos guardados');
  };
}

/** Eventos de Formularios de Edición */
ui.formEditTeam.addEventListener('submit', async e => {
  e.preventDefault();
  try {
    await updateTeam(ui.editTeamId.value, ui.editTeamName.value.trim());
    hideEditModal(ui.modalEditTeam);
  } catch (err) {
    console.error(err);
    setAlert(err.message, 'error');
  }
});

ui.formEditMember.addEventListener('submit', async e => {
  e.preventDefault();
  try {
    await updateMember(ui.editMemberId.value, ui.editMemberName.value.trim());
    hideEditModal(ui.modalEditMember);
  } catch (err) {
    console.error(err);
    setAlert(err.message, 'error');
  }
});

ui.formEditSprint.addEventListener('submit', async e => {
  e.preventDefault();
  try {
    await updateSprint(ui.editSprintId.value, ui.editSprintName.value.trim(), ui.editSprintStart.value, ui.editSprintEnd.value);
    hideEditModal(ui.modalEditSprint);
  } catch (err) {
    console.error(err);
    setAlert(err.message, 'error');
  }
});

ui.formEditStory.addEventListener('submit', async e => {
  e.preventDefault();
  try {
    const payload = {
      sprint_id: ui.editStorySprint.value || null,
      title: ui.editStoryTitle.value.trim(),
      description: ui.editStoryDescription.value.trim(),
      priority: ui.editStoryPriority.value,
    };
    await updateStory(ui.editStoryId.value, payload);
    hideEditModal(ui.modalEditStory);
  } catch (err) {
    console.error(err);
    setAlert(err.message, 'error');
  }
});

/** Events */
ui.teamForm.addEventListener('submit', async e => {
  e.preventDefault();
  try { await createTeam(ui.teamName.value.trim()); ui.teamName.value=''; }
  catch (err) { console.error(err); setAlert(err.message, 'error'); }
});
ui.memberForm.addEventListener('submit', async e => {
  e.preventDefault();
  try { await createMember(ui.memberName.value.trim()); ui.memberName.value=''; }
  catch (err) { console.error(err); setAlert(err.message, 'error'); }
});
ui.sprintForm.addEventListener('submit', async e => {
  e.preventDefault();
  try { await createSprint(ui.sprintName.value.trim(), ui.sprintStart.value, ui.sprintEnd.value);
    ui.sprintName.value=''; ui.sprintStart.value=''; ui.sprintEnd.value=''; }
  catch (err) { console.error(err); setAlert(err.message, 'error'); }
});
ui.storyForm.addEventListener('submit', async e => {
  e.preventDefault();
  try {
    const payload = {
      sprint_id: ui.storySprint.value || null,
      title: ui.storyTitle.value.trim(),
      description: ui.storyDesc.value.trim(),
      priority: ui.storyPriority.value,
    };
    await createStory(payload);
    ui.storyTitle.value=''; ui.storyDesc.value='';
  } catch (err) { console.error(err); setAlert(err.message, 'error'); }
});

ui.estimateSprint.addEventListener('change', () => {
  const sprintId = ui.estimateSprint.value;
  // Filtra historias por sprint
  const options = Array.from(ui.estimateStory.options);
  options.forEach((opt, i) => { if (i===0) return; opt.hidden = sprintId ? state.stories.find(s=>s.id===opt.value)?.sprint_id !== sprintId : false; });
  ui.estimateStory.value = '';
  ui.storyDetail.innerHTML = '';
  state.votes = {};
  state.revealed = false;
  renderVotesGrid();
});

ui.estimateStory.addEventListener('change', () => {
  const story = state.stories.find(s => s.id === ui.estimateStory.value);
  ui.storyDetail.innerHTML = story ? `<div class="rounded-xl border p-3 bg-slate-700 border-secondary/50"><div class="font-medium text-textlight">${story.title}</div><div class="text-xs text-textdark">${story.description || ''}</div></div>` : '';
  state.votes = {};
  state.revealed = false;
  renderVotesGrid();
  ui.stats.innerHTML = '';
  ui.consensus.innerHTML = '';
});

ui.btnReveal.addEventListener('click', () => {
  state.revealed = true;
  renderVotesGrid();
  renderStats();
});
ui.btnResetVotes.addEventListener('click', () => {
  state.votes = {};
  state.revealed = false;
  renderVotesGrid();
  ui.stats.innerHTML = '';
  ui.consensus.innerHTML = '';
});

/** Boot */
(async () => {
  await loadTeams();
  await loadMembers();
  await loadSprints();
  await loadStories();
  renderVotesGrid();
})();
