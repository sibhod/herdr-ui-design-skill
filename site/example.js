import { View } from "gpui-kit";
import { spaces, theme, run } from "herdr";
import { kit } from "./kit.js";

export default class Spaces extends View {
  render() {
    const ui = kit(theme());
    const waiting = spaces().filter(s => s.status === "blocked").length;

    return ui.panel("spaces", [
      ui.header({ title: "Spaces", count: spaces().length }),
      ui.scroll("list", [
        ui.notice("blocked", `${waiting} space needs you`),
        ui.section("open", "Open"),
        ...spaces().map(s => ui.row(s.id, {
          lead: ui.tile(s.name[0].toUpperCase(), { tone: "accent" }),
          title: s.name,
          detail: s.branch,
          trail: ui.status(s.status),
          on_click: () => run("space.select", { id: s.id }),
        })),
      ]),
    ]);
  }
}
