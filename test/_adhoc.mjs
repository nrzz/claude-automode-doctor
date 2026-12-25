import { DEFAULT_FILES } from "./auto-table.mjs";
import { askAll } from "./auto-oracle.mjs";
import { claudeInfo } from "./claude-sandbox.mjs";
const list = ["xargs echo", "xargs -n 1 echo", "xargs -0 echo", "xargs grep x", "xargs wc -l", "xargs printf %s", "xargs head", "xargs tail -n 2", "xargs egrep x", "xargs -I {} echo {}", "xargs echo $HOME", "xargs rm", "xargs cat", "xargs -- echo", "xargs -n x echo", "xargs -P 2 echo hi", "xargs -i echo", "xargs echo > out.txt", "ls | xargs echo", "ls | xargs rm", "xargs echo `x`", "xargs sed s/a/b/", "xargs -t echo", "xargs --max-args=1 echo", "xargs -r echo", "xargs -x echo", "xargs -s 100 echo", "xargs -L 1 echo", "xargs -E END echo", "xargs -d x echo", "xargs -I {} grep {} a.txt", "xargs echo a,b", "xargs echo {a,b}", "xargs echo $(ls)", "xargs", "xargs -n1 echo", "xargs echo a b c", "xargs /bin/echo", "xargs echo; xargs wc", "xargs -p echo", "xargs -a a.txt echo", "xargs -P0 echo", "xargs -0 -n 1 wc -c", "xargs wc -l a.txt", "xargs grep -r x ."].map((command, i) => ({ id: `x${i}`, command, settings: {}, files: DEFAULT_FILES }));
const res = await askAll(list, { limit: 4 });
console.log("version", claudeInfo().version, process.platform);
list.forEach((r, i) => console.log(`${r.command}\t${res[i].outcome}/${res[i].reasonType || ""}`));
