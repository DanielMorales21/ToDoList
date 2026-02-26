const API_BASE = "http://localhost:3000/api/tareas";

const els = {
    inputNew: document.getElementById("new-todo"),
    btnAdd: document.getElementById("add-btn"),
    todoList: document.getElementById("todo-list"),
    todoCount: document.getElementById("todo-count"),
    filterBtns: document.querySelectorAll(".filter-btn") 
};

let state = {
    tareas: [],
    filtroActual: "all"
};

async function api(endpoint, options = {}) {
    const res = await fetch(`${API_BASE}${endpoint}`, {
        headers: { "Content-Type": "application/json" },
        ...options,
    });
    
    if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Error en la petición");
    }
    return await res.json();
}


function render() {
    let tareasFiltradas = state.tareas;
    if (state.filtroActual === "active") {
        tareasFiltradas = state.tareas.filter(t => t.completado === 0);
    } else if (state.filtroActual === "completed") {
        tareasFiltradas = state.tareas.filter(t => t.completado === 1);
    }

    const iconDone = `<img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMTgiIHZpZXdCb3g9IjAgMCAyNCAxOCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTIuMzYzMTcgOS42NzUwNkMxLjU1OTM5IDkuNDc0NDkgMC43NDUyMDQgOS45NjM0OCAwLjU0NDYyOSAxMC43NjczQzAuMzQ0MDU0IDExLjU3MSAwLjgzMzA0NyAxMi4zODUyIDEuNjM2ODMgMTIuNTg1OEwyLjM2MzE3IDkuNjc1MDZaTTguMTU4NzMgMTZMNi43ODA0MSAxNi41OTE4QzcuMDMwOTggMTcuMTc1NCA3LjYyMTk1IDE3LjUzNzkgOC4yNTU3NSAxNy40OTY5QzguODg5NTQgMTcuNDU1OCA5LjQyODc3IDE3LjAyIDkuNjAxOTEgMTYuNDA4OUw4LjE1ODczIDE2Wk0yMi4zMjYxIDMuNDY0MTNDMjMuMTM0NyAzLjI4NDA2IDIzLjY0NDIgMi40ODI1NyAyMy40NjQxIDEuNjczOTVDMjMuMjg0MSAwLjg2NTMyOCAyMi40ODI2IDAuMzU1NzkxIDIxLjY3MzkgMC41MzU4NjZMMjIuMzI2MSAzLjQ2NDEzWk0xLjYzNjgzIDEyLjU4NThDMi4wMjc2NCAxMi42ODMzIDMuMTIyOTkgMTMuMTUxIDQuMjc3OCAxMy45NDI2QzUuNDM5ODggMTQuNzM5MyA2LjM4OTA2IDE1LjY4MDMgNi43ODA0MSAxNi41OTE4TDkuNTM3MDUgMTUuNDA4MkM4LjgxMDk0IDEzLjcxNzEgNy4zMDE1NyAxMi4zNzgzIDUuOTc0MDYgMTEuNDY4MkM0LjYzOTI3IDEwLjU1MzIgMy4yMTM5OSA5Ljg4NzM4IDIuMzYzMTcgOS42NzUwNkwxLjYzNjgzIDEyLjU4NThaTTkuNjAxOTEgMTYuNDA4OUMxMC4xMzU5IDE0LjUyNDQgMTEuNDk0OCAxMS42NTg1IDEzLjY3MjcgOS4wNjM5NUMxNS44NDQ1IDYuNDc2NzUgMTguNzQxNyA0LjI2MjM1IDIyLjMyNjEgMy40NjQxM0wyMS42NzM5IDAuNTM1ODY2QzE3LjI1ODMgMS41MTkyIDEzLjgyNzUgNC4yMTM0MiAxMS4zNzQ5IDcuMTM1MTRDOC45Mjg1MiAxMC4wNDk1IDcuMzY2NzQgMTMuMjkyOSA2LjcxNTU1IDE1LjU5MTFMOS42MDE5MSAxNi40MDg5WiIgZmlsbD0iIzMzMzIyRSIvPgo8L3N2Zz4K" alt="Done" draggable="false" class="icon-finish">`;
    
    const iconDelete = `<img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTgiIGhlaWdodD0iMTgiIHZpZXdCb3g9IjAgMCAxOCAxOCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik0xNS4wOTkzIDE3Ljc1OTdDMTUuNzk0OSAxOC4yMDk4IDE2LjcyMzUgMTguMDEwOCAxNy4xNzM2IDE3LjMxNTJDMTcuNjIzNiAxNi42MTk3IDE3LjQyNDYgMTUuNjkxMSAxNi43MjkxIDE1LjI0MUMxMy4zMDc5IDEzLjAyNzMgMTAuODIwOSAxMC45OTU5IDguOTIyNTEgOS4wMzczOUM5LjA5NzQyIDguODQ5ODIgOS4yNzI5MSA4LjY2NTcxIDkuNDQ4ODggOC40ODUzNEMxMS44ODY0IDUuOTg2OTIgMTQuMjQ3MiA0LjM4MDY2IDE2LjI5NDQgMy45NzEyMkMxNy4xMDY3IDMuODA4NzUgMTcuNjMzNSAzLjAxODUyIDE3LjQ3MTEgMi4yMDYxOEMxNy4zMDg2IDEuMzkzODQgMTYuNTE4NCAwLjg2NzAxMyAxNS43MDYgMS4wMjk0OEMxMi43NTMyIDEuNjIwMDUgOS44NjQwNiAzLjc2Mzc5IDcuMzAxNTQgNi4zOTAzN0M3LjE4MTUxIDYuNTEzNCA3LjA2MTgxIDYuNjM3ODkgNi45NDI0OSA2Ljc2Mzc1QzUuNDIwMDEgNC44MDQzMyA0LjM3MDU4IDIuODc2MzIgMy40MjU5MSAwLjg2MzE2NEMzLjA3Mzk5IDAuMTEzMjAyIDIuMTgwNzMgLTAuMjA5NDc1IDEuNDMwNzcgMC4xNDI0NDVDMC42ODA4MDkgMC40OTQzNjUgMC4zNTgxMzIgMS4zODc2MiAwLjcxMDA1MSAyLjEzNzU4QzEuODIwODggNC41MDQ4MSAzLjA3ODk5IDYuNzY1MTEgNC45MjkzMiA5LjA1MzA2QzMuMjIyMDYgMTEuMTM0MSAxLjYyNjY5IDEzLjQzMjggMC4yMjI3MjMgMTUuNzE0MkMtMC4yMTE0NTMgMTYuNDE5NyAwLjAwODUyNzUyIDE3LjM0MzcgMC43MTQwNjQgMTcuNzc3OEMxLjQxOTYgMTguMjEyIDIuMzQzNTIgMTcuOTkyIDIuNzc3NyAxNy4yODY1QzQuMDQ4MTkgMTUuMjIyIDUuNDY0MDUgMTMuMTcyNiA2Ljk1NTU5IDExLjMxNjhDOC45ODUgMTMuMzc2NSAxMS41OTU5IDE1LjQ5MjggMTUuMDk5MyAxNy43NTk3WiIgZmlsbD0iIzMzMzIyRSIvPgo8L3N2Zz4K" alt="Delete" draggable="false">`;

    els.todoList.innerHTML = tareasFiltradas.map(t => `
        <li class="todo-item ${t.completado === 1 ? 'completed' : ''}" data-id="${t.id}">
            <label class="todo-content">
                <div class="todo-checkbox">
                    ${t.completado === 1 ? iconDone : ''}
                </div>
                
                <span class="todo-text" style="${t.completado === 1 ? 'text-decoration: line-through; color: #aaa;' : ''}" title="Doble clic para editar">
                    ${t.titulo}
                </span>
            </label>
            <button class="delete-btn" aria-label="Eliminar">
                ${iconDelete}
            </button>
        </li>
    `).join("");

    const pendientes = state.tareas.filter(t => t.completado === 0).length;
    els.todoCount.textContent = `${pendientes} items remaining`;

    els.filterBtns.forEach(btn => {
        if (btn.dataset.filter === state.filtroActual) {
            btn.classList.add("active");
        } else {
            btn.classList.remove("active");
        }
    });
}

async function loadTareas() {
    try {
        state.tareas = await api(""); // GET /api/tareas
        render();
    } catch (e) {
        console.error("Error al cargar:", e.message);
    }
}

async function createTarea(titulo) {
    try {
        await api("", { method: "POST", body: JSON.stringify({ titulo }) });
        els.inputNew.value = ""; 
        await loadTareas();
    } catch (e) {
        alert("Error al crear: " + e.message);
    }
}

async function toggleTarea(id) {
    try {
        await api(`/${id}/toggle`, { method: "POST" });
        await loadTareas();
    } catch (e) {
        alert("Error al cambiar estado: " + e.message);
    }
}

async function deleteTarea(id) {
    if (!confirm("¿Seguro que deseas eliminar esta tarea?")) return;
    try {
        await api(`/${id}`, { method: "DELETE" });
        await loadTareas();
    } catch (e) {
        alert("Error al eliminar: " + e.message);
    }
}

async function editTarea(id, tituloActual) {
    const nuevoTitulo = prompt("Edita tu tarea:", tituloActual);
    if (nuevoTitulo && nuevoTitulo.trim() !== "" && nuevoTitulo !== tituloActual) {
        try {
            await api(`/${id}`, { method: "PUT", body: JSON.stringify({ titulo: nuevoTitulo.trim() }) });
            await loadTareas();
        } catch (e) {
            alert("Error al editar: " + e.message);
        }
    }
}



els.btnAdd.addEventListener("click", () => {
    const titulo = els.inputNew.value.trim();
    if (titulo) createTarea(titulo);
});

els.inputNew.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        const titulo = els.inputNew.value.trim();
        if (titulo) createTarea(titulo);
    }
});

els.todoList.addEventListener("click", (e) => {
    const item = e.target.closest(".todo-item");
    if (!item) return;
    const id = item.dataset.id;

    if (e.target.classList.contains("delete-btn")) {
        deleteTarea(id);
    } else if (e.target.classList.contains("todo-checkbox")) {
        toggleTarea(id);
    }
});

els.todoList.addEventListener("dblclick", (e) => {
    if (e.target.classList.contains("todo-text")) {
        const item = e.target.closest(".todo-item");
        const id = item.dataset.id;
        const tituloActual = e.target.textContent.trim();
        editTarea(id, tituloActual);
    }
});

els.filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
        state.filtroActual = btn.dataset.filter;
        render();
    });
});

loadTareas();