import { rows } from "./auto-table.mjs";
import { askAll } from "./auto-oracle.mjs";
import { claudeInfo } from "./claude-sandbox.mjs";
const pat = new RegExp(process.argv[2]);
const mine = rows.filter((r) => !(r.platform === "win32" && process.platform !== "win32") && !r.offline && pat.test(r.command));
const res = await askAll(mine, { limit: 4 });
console.log("version", claudeInfo().version, "rows", mine.length);
mine.forEach((r, i) => console.log(`${res[i].outcome === r.expect ? "same" : "DIFF"}\t${r.id}\t${JSON.stringify(r.command)}\trec=${r.expect}\tgot=${res[i].outcome}/${res[i].reasonType || ""}`));
