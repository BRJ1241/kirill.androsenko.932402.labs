const API_URL = '/api/projects';
const projectModal = new bootstrap.Modal(document.getElementById('projectModal'));
const form = document.getElementById('projectForm');

async function loadProjects() {
    const search = document.getElementById('searchInput').value.trim();
    const tech = document.getElementById('techFilter').value;

    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (tech) params.append('tech', tech);

    const res = await fetch(`${API_URL}?${params}`);
    const projects = await res.json();
    renderProjects(projects);
}

async function loadTechnologies() {
    const res = await fetch(`${API_URL}/technologies`);
    const techs = await res.json();

    const select = document.getElementById('techFilter');
    const current = select.value;

    select.innerHTML = '<option value="">Все технологии</option>';
    techs.forEach(t => {
        const opt = document.createElement('option');
        opt.value = t;
        opt.textContent = t;
        select.appendChild(opt);
    });
    select.value = current;
}

function renderProjects(projects) {
    const container = document.getElementById('projectsContainer');
    const emptyState = document.getElementById('emptyState');

    container.innerHTML = '';

    if (projects.length === 0) {
        emptyState.classList.remove('d-none');
        return;
    }
    emptyState.classList.add('d-none');

    const isList = document.querySelector('input[name="viewMode"]:checked').value === 'list';
    container.classList.toggle('list-view', isList);

    projects.forEach(p => {
        const col = document.createElement('div');
        col.className = isList ? 'col-12 project-card-col' : 'col-sm-6 col-lg-4 project-card-col';

        const techs = p.tech_stack.split(',')
            .map(t => t.trim())
            .filter(Boolean)
            .map(t => `<span class="badge text-bg-secondary tech-badge">${escapeHtml(t)}</span>`)
            .join('');

        col.innerHTML = `
      <article class="card project-card shadow-sm h-100">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${escapeHtml(p.title)}</h5>
          <p class="card-text text-muted flex-grow-1">${escapeHtml(p.description || 'Нет описания')}</p>
          <div class="mb-2">${techs}</div>
          <div class="d-flex justify-content-between align-items-center mt-auto">
            <small class="text-muted">
              <i class="bi bi-calendar3"></i> ${formatDate(p.date)}
            </small>
            <div class="btn-group btn-group-sm">
              ${p.link ? `<a href="${escapeHtml(p.link)}" target="_blank" class="btn btn-outline-primary"><i class="bi bi-box-arrow-up-right"></i></a>` : ''}
              <button class="btn btn-outline-secondary btn-edit" data-id="${p.id}"><i class="bi bi-pencil"></i></button>
              <button class="btn btn-outline-danger btn-delete" data-id="${p.id}"><i class="bi bi-trash"></i></button>
            </div>
          </div>
        </div>
      </article>
    `;
        container.appendChild(col);
    });
}

function bindEvents() {
    document.getElementById('searchInput').addEventListener('input', () => {
        clearTimeout(window.searchTimer);
        window.searchTimer = setTimeout(loadProjects, 300);
    });

    document.getElementById('techFilter').addEventListener('change', loadProjects);

    document.querySelectorAll('input[name="viewMode"]').forEach(r => {
        r.addEventListener('change', loadProjects);
    });

    document.getElementById('btnAdd').addEventListener('click', () => {
        form.reset();
        document.getElementById('projectId').value = '';
        document.getElementById('modalTitle').textContent = 'Добавить проект';
        document.getElementById('date').value = new Date().toISOString().slice(0, 10);
        projectModal.show();
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const id = document.getElementById('projectId').value;
        const data = {
            title: document.getElementById('title').value.trim(),
            description: document.getElementById('description').value.trim(),
            tech_stack: document.getElementById('techStack').value.trim(),
            link: document.getElementById('link').value.trim(),
            date: document.getElementById('date').value
        };

        try {
            if (id) {
                await fetch(`${API_URL}/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
            } else {
                await fetch(API_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
            }

            projectModal.hide();
            await loadTechnologies();
            await loadProjects();
        } catch (err) {
            alert('Ошибка сохранения');
        }
    });

    document.getElementById('projectsContainer').addEventListener('click', async (e) => {
        const editBtn = e.target.closest('.btn-edit');
        const deleteBtn = e.target.closest('.btn-delete');

        if (editBtn) {
            const id = editBtn.dataset.id;
            const res = await fetch(`${API_URL}/${id}`);
            const project = await res.json();

            document.getElementById('projectId').value = project.id;
            document.getElementById('title').value = project.title;
            document.getElementById('description').value = project.description || '';
            document.getElementById('techStack').value = project.tech_stack;
            document.getElementById('link').value = project.link || '';
            document.getElementById('date').value = project.date;
            document.getElementById('modalTitle').textContent = 'Редактировать проект';
            projectModal.show();
        }

        if (deleteBtn) {
            if (!confirm('Удалить этот проект?')) return;

            const id = deleteBtn.dataset.id;
            await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
            await loadTechnologies();
            await loadProjects();
        }
    });
}

function formatDate(dateStr) {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('ru-RU', {
        day: '2-digit', month: 'long', year: 'numeric'
    });
}

function escapeHtml(text) {
    if (!text) return '';
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

document.addEventListener('DOMContentLoaded', async () => {
    await loadTechnologies();
    await loadProjects();
    bindEvents();
});