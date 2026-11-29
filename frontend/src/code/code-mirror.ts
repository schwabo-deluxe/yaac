/**
 * CodeMirror 6 editor for Python code blocks. Loaded on demand (own chunk), so the panel itself
 * stays small. Colours come from the panel's CSS variables (light and dark theme).
 */

import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { python } from "@codemirror/lang-python";
import { bracketMatching, HighlightStyle, indentOnInput, indentUnit, syntaxHighlighting } from "@codemirror/language";
import { EditorState, RangeSetBuilder, StateEffect, StateField } from "@codemirror/state";
import { Decoration, drawSelection, EditorView, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers, type DecorationSet } from "@codemirror/view";
import { tags } from "@lezer/highlight";

export interface CodeEditor {
  value(): string;
  /** Replace the text (an undoable edit); no-op when it is the same. */
  setValue(text: string): void;
  /** Mark lines with errors (1-based line, text shown as tooltip). */
  setErrors(errors: { line: number; text: string }[]): void;
  /** Move the cursor to a line and focus the editor. */
  goto(line: number): void;
  destroy(): void;
}

const setErrors = StateEffect.define<{ line: number; text: string }[]>();

const errorField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(deco, tr) {
    deco = deco.map(tr.changes);
    for (const e of tr.effects) {
      if (!e.is(setErrors)) continue;
      const b = new RangeSetBuilder<Decoration>();
      const lines = new Map<number, string[]>();
      for (const { line, text } of e.value) if (line >= 1 && line <= tr.state.doc.lines) lines.set(line, [...(lines.get(line) ?? []), text]);
      for (const [n, texts] of [...lines].sort((a, z) => a[0] - z[0])) {
        b.add(tr.state.doc.line(n).from, tr.state.doc.line(n).from, Decoration.line({ class: "cm-error-line", attributes: { title: texts.join("\n") } }));
      }
      deco = b.finish();
    }
    return deco;
  },
  provide: (f) => EditorView.decorations.from(f),
});

const highlight = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.operatorKeyword, tags.definitionKeyword, tags.moduleKeyword], color: "var(--yaac-code-kw)", fontWeight: "600" },
  { tag: [tags.string, tags.special(tags.string)], color: "var(--yaac-code-str)" },
  { tag: [tags.number, tags.bool, tags.null], color: "var(--yaac-code-num)" },
  { tag: tags.comment, color: "var(--yaac-code-com)", fontStyle: "italic" },
  { tag: [tags.function(tags.variableName), tags.function(tags.definition(tags.variableName)), tags.definition(tags.className)], color: "var(--yaac-code-fn)" },
]);

const theme = EditorView.theme({
  "&": { backgroundColor: "var(--yaac-surface-2)", color: "var(--yaac-text)", fontSize: "13px", borderRadius: "8px", border: "1px solid var(--yaac-border)" },
  "&.cm-focused": { outline: "2px solid var(--yaac-accent)" },
  ".cm-content": { fontFamily: "ui-monospace, SFMono-Regular, Consolas, monospace", caretColor: "var(--yaac-text)" },
  ".cm-scroller": { minHeight: "160px", maxHeight: "50vh", overflow: "auto" },
  ".cm-gutters": { backgroundColor: "var(--yaac-surface)", color: "var(--yaac-muted)", border: "none", borderRadius: "8px 0 0 8px" },
  ".cm-activeLine": { backgroundColor: "color-mix(in srgb, var(--yaac-accent) 8%, transparent)" },
  ".cm-activeLineGutter": { backgroundColor: "transparent", color: "var(--yaac-text)" },
  ".cm-error-line": { backgroundColor: "var(--yaac-code-err)" },
  ".cm-matchingBracket": { backgroundColor: "color-mix(in srgb, var(--yaac-accent) 25%, transparent)", outline: "none" },
  ".cm-nonmatchingBracket": { backgroundColor: "var(--yaac-code-err)" },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection": { backgroundColor: "color-mix(in srgb, var(--yaac-accent) 30%, transparent) !important" },
  ".cm-cursor": { borderLeftColor: "var(--yaac-text)" },
});

/** Create the editor in ``parent``; ``onChange`` gets the new text after every edit. */
export function createCodeEditor(parent: HTMLElement, doc: string, onChange: (text: string) => void): CodeEditor {
  const view = new EditorView({
    parent,
    root: parent.getRootNode() as ShadowRoot | Document,
    state: EditorState.create({
      doc,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        drawSelection(),
        history(),
        indentOnInput(),
        bracketMatching(),
        indentUnit.of("    "),
        EditorState.tabSize.of(4),
        python(),
        syntaxHighlighting(highlight),
        keymap.of([indentWithTab, ...defaultKeymap, ...historyKeymap]),
        errorField,
        theme,
        EditorView.updateListener.of((u) => {
          if (u.docChanged) onChange(u.state.doc.toString());
        }),
      ],
    }),
  });
  return {
    value: () => view.state.doc.toString(),
    setValue: (text) => {
      const cur = view.state.doc.toString();
      if (cur === text) return;
      // replace only the changed middle part, so the cursor elsewhere stays where it is
      let a = 0;
      while (a < cur.length && a < text.length && cur[a] === text[a]) a++;
      let b = 0;
      while (b < cur.length - a && b < text.length - a && cur[cur.length - 1 - b] === text[text.length - 1 - b]) b++;
      view.dispatch({ changes: { from: a, to: cur.length - b, insert: text.slice(a, text.length - b) } });
    },
    setErrors: (errors) => view.dispatch({ effects: setErrors.of(errors) }),
    goto: (line) => {
      const n = Math.min(Math.max(1, line), view.state.doc.lines);
      const pos = view.state.doc.line(n).from;
      view.dispatch({ selection: { anchor: pos }, scrollIntoView: true });
      view.focus();
    },
    destroy: () => view.destroy(),
  };
}
