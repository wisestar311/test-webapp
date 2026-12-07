"use strict";
// 할 일 목록 앱. 빌드 도구·외부 라이브러리 없이 브라우저에서 그대로 돈다.
// 데이터는 이 브라우저의 localStorage 에만 저장된다.

(function () {
  const STORAGE_KEY = "test-webapp.todos.v1";

  const form = document.getElementById("add-form");
  const input = document.getElementById("new-todo");
  const list = document.getElementById("todo-list");
  const empty = document.getElementById("empty");
  const count = document.getElementById("count");
  const clearDone = document.getElementById("clear-done");

  let todos = load();

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!Array.isArray(data)) return [];
      return data.filter(t => t && typeof t.text === "string")
                 .map(t => ({ id: String(t.id), text: t.text, done: !!t.done }));
    } catch (e) {
      return [];
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch (e) {
      // 사생활 보호 모드 등으로 저장이 막혀도 화면 동작은 유지한다.
    }
  }

  function newId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function render() {
    list.textContent = "";
    for (const todo of todos) {
      const li = document.createElement("li");
      li.className = "todo" + (todo.done ? " done" : "");
      li.dataset.id = todo.id;

      const label = document.createElement("label");
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = todo.done;
      checkbox.className = "toggle";
      const span = document.createElement("span");
      span.className = "text";
      span.textContent = todo.text; // textContent 로 넣어 HTML 주입 방지
      label.append(checkbox, span);

      const del = document.createElement("button");
      del.type = "button";
      del.className = "delete-btn";
      del.textContent = "×";
      del.setAttribute("aria-label", "삭제: " + todo.text);

      li.append(label, del);
      list.appendChild(li);
    }

    const remaining = todos.filter(t => !t.done).length;
    const doneCount = todos.length - remaining;
    count.textContent = todos.length ? `남은 일 ${remaining}개 / 전체 ${todos.length}개` : "";
    empty.hidden = todos.length > 0;
    clearDone.hidden = todos.length === 0;
    clearDone.disabled = doneCount === 0;
  }

  form.addEventListener("submit", e => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) { input.focus(); return; }
    todos.push({ id: newId(), text, done: false });
    input.value = "";
    save();
    render();
    input.focus();
  });

  list.addEventListener("change", e => {
    if (!e.target.classList.contains("toggle")) return;
    const id = e.target.closest(".todo").dataset.id;
    const todo = todos.find(t => t.id === id);
    if (todo) {
      todo.done = e.target.checked;
      save();
      render();
    }
  });

  list.addEventListener("click", e => {
    const btn = e.target.closest(".delete-btn");
    if (!btn) return;
    const id = btn.closest(".todo").dataset.id;
    todos = todos.filter(t => t.id !== id);
    save();
    render();
  });

  clearDone.addEventListener("click", () => {
    const n = todos.filter(t => t.done).length;
    if (!n || !confirm(`완료한 할 일 ${n}개를 지울까요?`)) return;
    todos = todos.filter(t => !t.done);
    save();
    render();
  });

  // 다른 탭에서 바뀐 내용 반영
  window.addEventListener("storage", e => {
    if (e.key === STORAGE_KEY) { todos = load(); render(); }
  });

  render();
})();
