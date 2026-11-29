// Settings: Find my login, the first-run sheet again, the privacy note, and Clear my data. Lazy: loaded on
// the first tap.
import { h } from "../core/dom.ts";
import { clearMyData } from "../core/settings.ts";
import { button, makeSheet, section } from "./sheet.ts";

export const PRIVACY_TEXT = "Your data stays on this device. No analytics, no cookies, no tracking.";
export const STORED_TEXT =
  "Saved in this browser only: your name, theme, the last sync time, the toolkit version you last saw, whether you have opened this page, and whether setup is done.";
/** A web page cannot see what is installed, so the owner asks their own Websmith, in chat. */
export const FIND_LOGIN_MESSAGE =
  "Run the find-my-login helper from the Websmith toolkit (page/helper/find-my-login.sh) on my computer and tell me what it says.";

let built: HTMLDialogElement | null = null;

export function openSettings(): void {
  built ??= build();
  if (!built.open) built.showModal();
}

function build(): HTMLDialogElement {
  const { dialog, body } = makeSheet("settings-sheet", "Settings");

  const setup = button("First-time setup");
  setup.addEventListener("click", () => {
    dialog.close();
    void import("./firstrun.ts").then((m) => m.openFirstRun());
  });
  const clear = button("Clear my data", "danger");
  clear.addEventListener("click", () => {
    if (!window.confirm("Remove everything this page saved on this device? The page then starts fresh.")) return;
    void clearMyData().then(() => location.reload());
  });

  body.append(
    section("Find my login", [h("p", { text: "Ask your Websmith:" }), h("p", { class: "sheet-code", text: FIND_LOGIN_MESSAGE })]),
    section("This device", [
      h("p", { class: "sheet-note", text: PRIVACY_TEXT }),
      h("p", { class: "sheet-note", text: STORED_TEXT }),
      h("div", { class: "sheet-row" }, [setup, clear]),
    ]),
  );
  return dialog;
}
