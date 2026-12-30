// 示例第三方插件「灵感便签」：编辑页右侧窄栏快速记录灵感，点击复制到剪贴板。
// 权限：storage（保存便签）、clipboard.write（复制）、notify（轻提示）。
// 约定：module.exports = { activate, render, onAction }；用户交互后宿主自动重新调用 render。

const MAX_NOTES = 50;
const MAX_VISIBLE = 20;
const MAX_NOTE_CHARS = 200;

let state = null;

function defaultState() {
  return { input: "", notes: [], copied: "", hint: "" };
}

function ensureState() {
  if (state) return;
  state = defaultState();
  try {
    const saved = host.storage.get("notes");
    if (Array.isArray(saved)) {
      state.notes = saved
        .filter((item) => typeof item === "string" && item.trim())
        .map((item) => item.trim().slice(0, MAX_NOTE_CHARS))
        .slice(0, MAX_NOTES);
    }
  } catch (e) {
    // 读取失败时使用空列表。
  }
}

function saveNotes() {
  try {
    host.storage.set("notes", state.notes.slice());
  } catch (e) {
    // 存储失败不影响本次使用。
  }
}

function buildTree() {
  const children = [];

  children.push(
    ui.section({ title: "新增便签" }, [
      ui.input({
        id: "note-input",
        value: state.input,
        placeholder: "记下一句灵感，再点「添加便签」",
      }),
      ui.row({ gap: 8 }, [
        ui.button({
          id: "note-add",
          label: "添加便签",
          variant: "primary",
          action: "add",
          disabled: !state.input.trim(),
        }),
      ]),
      ui.text("便签保存在插件私有存储中（最多 " + MAX_NOTES + " 条）；点击「复制」即可复制到剪贴板。", {
        variant: "small",
      }),
    ])
  );

  const cards = [];
  const visible = state.notes.slice(0, MAX_VISIBLE);
  for (let index = 0; index < visible.length; index++) {
    const note = visible[index];
    cards.push(
      ui.card([
        ui.text(note, { variant: "body" }),
        ui.row({ gap: 6 }, [
          ui.button({
            id: "note-copy-" + index,
            label: state.copied === note ? "已复制" : "复制",
            variant: "tonal",
            action: "copy",
            payload: { index: index },
          }),
          ui.button({
            id: "note-del-" + index,
            label: "删除",
            variant: "ghost",
            action: "remove",
            payload: { index: index },
          }),
        ]),
      ])
    );
  }
  const notesNodes = cards.length ? cards : [ui.empty("还没有便签，写下第一条灵感吧")];
  if (state.notes.length > visible.length) {
    notesNodes.push(
      ui.text("共 " + state.notes.length + " 条，仅显示最近 " + visible.length + " 条（其余可在删除后看到）。", {
        variant: "small",
      })
    );
  }
  children.push(
    ui.section({ title: "我的便签", right: state.notes.length + " 条" }, notesNodes)
  );
  if (state.hint) children.push(ui.text(state.hint, { variant: "small" }));
  return ui.root(children);
}

module.exports = {
  activate(ctx) {
    ensureState();
  },
  render(ctx) {
    ensureState();
    return buildTree();
  },
  onAction(action, payload, ctx) {
    ensureState();
    const data = payload || {};
    if (action === "change") {
      if (String(data.id || "") === "note-input") {
        const value = data.value === undefined || data.value === null ? "" : String(data.value);
        state.input = value.slice(0, MAX_NOTE_CHARS);
      }
      return;
    }
    if (action === "add") {
      const text = state.input.trim().slice(0, MAX_NOTE_CHARS);
      if (!text) return;
      state.notes.unshift(text);
      if (state.notes.length > MAX_NOTES) state.notes = state.notes.slice(0, MAX_NOTES);
      state.input = "";
      state.copied = "";
      state.hint = "已添加便签";
      saveNotes();
      return;
    }
    if (action === "copy") {
      const index = Number(data.index);
      const note = state.notes[index];
      if (!note) return;
      state.copied = note;
      state.hint = "已复制 · " + note;
      host.clipboard.writeText(note);
      host.notify("已复制便签");
      return;
    }
    if (action === "remove") {
      const index = Number(data.index);
      if (!(index >= 0 && index < state.notes.length)) return;
      state.notes.splice(index, 1);
      state.copied = "";
      state.hint = "已删除便签";
      saveNotes();
    }
  },
};
