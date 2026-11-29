// The first-run sheet: one optional question, the name for "Hi, <name>". Shown once, the first time someone
// opens the page on this device; reopened from Settings. Skip (or Escape) keeps the neutral greeting.
// Everything is kept only on this device.
import { h } from "../core/dom.ts";
import { cleanName } from "../core/migrate.ts";
import { settings, updateSettings } from "../core/settings.ts";
import { button, field, makeSheet } from "./sheet.ts";

let built: { dialog: HTMLDialogElement; name: HTMLInputElement } | null = null;

export function openFirstRun(): void {
  built ??= build();
  const { dialog, name } = built;
  name.value = settings().name ?? "";
  if (!dialog.open) dialog.showModal();
  name.focus();
}

function build(): { dialog: HTMLDialogElement; name: HTMLInputElement } {
  const { dialog, body } = makeSheet("firstrun-sheet", "Welcome");
  const name = field("firstrun-name", "Your name", "given-name");
  name.input.maxLength = 24;

  const skip = button("Skip");
  const done = button("Done", "primary");

  // Closing the sheet in any way counts as finished: it is not forced on the next visit.
  dialog.addEventListener("close", () => {
    if (!settings().firstRunDone) updateSettings({ firstRunDone: true });
  });
  skip.addEventListener("click", () => dialog.close());
  done.addEventListener("click", () => {
    updateSettings({ name: cleanName(name.input.value), firstRunDone: true });
    dialog.close();
  });
  name.input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") done.click();
  });

  body.append(name.wrap, h("div", { class: "sheet-row sheet-row-end" }, [skip, done]));
  return { dialog, name: name.input };
}
