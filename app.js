const STORAGE_KEY = "junta-medica-senhas";

const initialState = {
  nextNumber: 1,
  tickets: []
};

const state = loadState();

const elements = {
  todayLabel: document.querySelector("#todayLabel"),
  tabs: document.querySelectorAll(".tab-button"),
  views: document.querySelectorAll(".view"),
  ticketForm: document.querySelector("#ticketForm"),
  personName: document.querySelector("#personName"),
  serviceType: document.querySelector("#serviceType"),
  passwordForm: document.querySelector("#passwordForm"),
  nextNumber: document.querySelector("#nextNumber"),
  clearDayButton: document.querySelector("#clearDayButton"),
  cadastroTable: document.querySelector("#cadastroTable"),
  periciaTable: document.querySelector("#periciaTable"),
  cadastroCount: document.querySelector("#cadastroCount"),
  periciaCount: document.querySelector("#periciaCount"),
  cadastroEmpty: document.querySelector("#cadastroEmpty"),
  periciaEmpty: document.querySelector("#periciaEmpty"),
  cadastroRowTemplate: document.querySelector("#cadastroRowTemplate"),
  periciaRowTemplate: document.querySelector("#periciaRowTemplate")
};

setup();
render();

function setup() {
  elements.todayLabel.textContent = formatDate(new Date());
  elements.nextNumber.value = state.nextNumber;

  elements.tabs.forEach((button) => {
    button.addEventListener("click", () => activateView(button.dataset.view));
  });

  elements.ticketForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = elements.personName.value.trim();
    const serviceType = elements.serviceType.value;

    if (!name) {
      elements.personName.focus();
      return;
    }

    if (!serviceType) {
      elements.serviceType.focus();
      return;
    }

    const now = new Date();

    state.tickets.push({
      id: crypto.randomUUID(),
      number: state.nextNumber,
      name,
      serviceType,
      arrivedAt: now.toISOString(),
      sentToPericiaAt: now.toISOString()
    });

    state.nextNumber += 1;
    elements.personName.value = "";
    elements.serviceType.value = "";
    elements.personName.focus();
    persistAndRender();
  });

  elements.passwordForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const nextNumber = Number.parseInt(elements.nextNumber.value, 10);

    if (!Number.isInteger(nextNumber) || nextNumber < 1) {
      alert("Informe uma senha maior que zero.");
      elements.nextNumber.focus();
      return;
    }

    state.nextNumber = nextNumber;
    persistAndRender();
  });

  elements.clearDayButton.addEventListener("click", () => {
    if (!state.tickets.length) {
      return;
    }

    const confirmed = confirm("Deseja limpar todas as filas cadastradas?");
    if (!confirmed) {
      return;
    }

    state.tickets = [];
    persistAndRender();
  });
}

function activateView(viewName) {
  elements.tabs.forEach((button) => {
    button.classList.toggle("active", button.dataset.view === viewName);
  });

  elements.views.forEach((view) => {
    view.classList.toggle("active", view.id === `${viewName}View`);
  });
}

function render() {
  elements.nextNumber.value = state.nextNumber;
  renderCadastro();
  renderPericia();
  saveState();
}

function renderCadastro() {
  elements.cadastroTable.innerHTML = "";

  const tickets = [...state.tickets].sort(byArrival);
  elements.cadastroCount.textContent = tickets.length;
  elements.cadastroEmpty.classList.toggle("visible", tickets.length === 0);

  tickets.forEach((ticket) => {
    const row = elements.cadastroRowTemplate.content.firstElementChild.cloneNode(true);
    row.querySelector(".ticket-cell").textContent = formatTicket(ticket.number);
    row.querySelector(".name-cell").textContent = ticket.name;
    row.querySelector(".service-cell").textContent = formatServiceType(ticket.serviceType);
    row.querySelector(".arrival-cell").textContent = formatTime(ticket.arrivedAt);
    row.querySelector(".actions-cell").append(createCadastroActions(ticket));
    row.querySelector(".status-cell").append(createStatusBadge(ticket));
    elements.cadastroTable.append(row);
  });
}

function renderPericia() {
  elements.periciaTable.innerHTML = "";

  const tickets = state.tickets.filter((ticket) => ticket.sentToPericiaAt).sort(byArrival);
  elements.periciaCount.textContent = tickets.length;
  elements.periciaEmpty.classList.toggle("visible", tickets.length === 0);

  tickets.forEach((ticket) => {
    const row = elements.periciaRowTemplate.content.firstElementChild.cloneNode(true);
    row.querySelector(".ticket-cell").textContent = formatTicket(ticket.number);
    row.querySelector(".name-cell").textContent = ticket.name;
    row.querySelector(".service-cell").textContent = formatServiceType(ticket.serviceType);
    row.querySelector(".arrival-cell").textContent = formatTime(ticket.arrivedAt);
    row.querySelector(".actions-cell").append(createPericiaActions(ticket));
    elements.periciaTable.append(row);
  });
}

function createCadastroActions(ticket) {
  const group = document.createElement("div");
  group.className = "action-group";

  if (!ticket.sentToPericiaAt) {
    group.append(createButton("Enviar", "small-button primary-action", () => {
      ticket.sentToPericiaAt = new Date().toISOString();
      persistAndRender();
    }));
  }

  group.append(createButton("Editar", "small-button", () => editTicket(ticket)));
  group.append(createButton("Remover", "small-button danger-action", () => removeTicket(ticket)));

  return group;
}

function createPericiaActions(ticket) {
  const group = document.createElement("div");
  group.className = "action-group";

  group.append(createButton("Atendido", "small-button primary-action", () => removeTicket(ticket)));
  group.append(createButton("Voltar", "small-button", () => {
    ticket.sentToPericiaAt = null;
    persistAndRender();
  }));

  return group;
}

function createStatusBadge(ticket) {
  const badge = document.createElement("span");
  badge.className = ticket.sentToPericiaAt ? "badge sent" : "badge";
  badge.textContent = ticket.sentToPericiaAt ? "Enviado" : "Aguardando";
  return badge;
}

function createButton(label, className, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

function editTicket(ticket) {
  const newName = prompt("Alterar nome do servidor:", ticket.name);
  if (newName === null) {
    return;
  }

  const trimmedName = newName.trim();
  if (!trimmedName) {
    alert("O nome não pode ficar vazio.");
    return;
  }

  ticket.name = trimmedName;
  persistAndRender();
}

function formatServiceType(serviceType) {
  return serviceType || "Não informado";
}

function removeTicket(ticket) {
  const confirmed = confirm(`Remover ${formatTicket(ticket.number)} - ${ticket.name}?`);
  if (!confirmed) {
    return;
  }

  state.tickets = state.tickets.filter((item) => item.id !== ticket.id);
  persistAndRender();
}

function persistAndRender() {
  saveState();
  render();
}

function loadState() {
  const savedState = localStorage.getItem(STORAGE_KEY);
  if (!savedState) {
    return structuredClone(initialState);
  }

  try {
    const parsed = JSON.parse(savedState);
    return {
      nextNumber: Number.isInteger(parsed.nextNumber) ? parsed.nextNumber : 1,
      tickets: Array.isArray(parsed.tickets) ? parsed.tickets : []
    };
  } catch {
    return structuredClone(initialState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function byArrival(first, second) {
  return new Date(first.arrivedAt) - new Date(second.arrivedAt);
}

function formatTicket(number) {
  return `Senha ${String(number).padStart(3, "0")}`;
}

function formatDate(value) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(new Date(value));
}

function formatTime(value) {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}
