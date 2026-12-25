import { DEFAULT_FILES } from "./auto-table.mjs";
import { askAll } from "./auto-oracle.mjs";
import { claudeInfo } from "./claude-sandbox.mjs";

const list = [];
const add = (tag, command, settings = {}) => list.push({ id: `${tag}${list.length}`, tag, command, settings, files: DEFAULT_FILES });
const allow = (...r) => ({ user: { permissions: { allow: r } } });
const groups = (process.argv[2] || "targets,flags,rules,block,ask,rm").split(",");
const want = (g) => groups.includes(g);

if (want("targets")) for (const t of ["echo", "printf %s", "wc", "grep x", "egrep x", "fgrep x", "head", "tail", "cat", "ls", "sort", "uniq", "sed -n 1p", "awk 1", "rm", "touch", "mkdir", "cp", "file", "stat", "du", "diff a.txt", "cut -c1", "tr a b", "basename", "dirname", "realpath", "sha256sum", "nl", "jq .", "rg x", "git log", "git status", "date", "pwd", "true", "test -f", "which", "find", "od", "strings", "rev", "column", "docker ps"]) add("targets", `xargs ${t}`);
if (want("flags")) {
  for (const f of ["-I {} echo {}", "-I{} echo {}", "-I % echo %", "-n 1 echo", "-n1 echo", "-P 2 echo", "-P2 echo", "-L 1 echo", "-L1 echo", "-s 100 echo", "-E END echo", "-e echo", "-i echo", "-d x echo", "-0 echo", "-r echo", "-t echo", "-x echo", "-p echo", "-a a.txt echo", "-- echo", "--null echo", "--no-run-if-empty echo", "--max-args 1 echo", "--max-args=1 echo", "--max-procs 2 echo", "--verbose echo", "--delimiter x echo", "-rn 1 echo", "-0r echo", "-0 -n 1 echo", "-n 1 -P 2 grep x"]) add("flags", `xargs ${f}`);
  for (const c of ["ls | xargs grep x", "find . -name '*.txt' | xargs wc -l", "cat a.txt | xargs echo", "xargs echo; ls", "xargs echo && touch t.txt", "xargs echo > out.txt", "xargs echo > /tmp/cad-o", "xargs grep x a.txt", "xargs grep x ../o.txt", "xargs grep x /etc/hostname", "xargs grep -r x /", "xargs head -n 1 /etc/hostname", "xargs wc -l a.txt", "cd sub && xargs grep x", "xargs echo $HOME", "xargs echo $(ls)", "xargs echo {a,b}", "xargs grep -f a.txt", "timeout 5 xargs echo", "LANG=C xargs echo", "xargs timeout 5 echo", "xargs xargs echo", "xargs", "/usr/bin/xargs echo", "command xargs echo"]) add("flags", c);
}
if (want("rules")) {
  for (const [rule, command] of [["rm", "xargs rm"], ["rm", "xargs -0 rm"], ["rm", "echo a | xargs rm a.txt"], ["sed", "xargs sed s/a/b/"], ["mytool", "xargs mytool"], ["mytool", "xargs -0 mytool"], ["mytool", "xargs mytool a"], ["mytool", "ls | xargs mytool"], ["touch", "xargs touch"], ["mkdir", "xargs mkdir"], ["rmdir", "xargs rmdir"], ["cp", "xargs cp a.txt"], ["mv", "xargs mv a.txt"], ["git", "xargs git add"], ["npm", "xargs npm view"], ["cat", "xargs cat"], ["chmod", "xargs chmod +x"], ["tee", "xargs tee"], ["ln", "xargs ln -s"], ["find", "xargs find"], ["tar", "xargs tar cf x.tar"], ["curl", "xargs curl"], ["docker", "xargs docker rm"], ["kubectl", "xargs kubectl delete"], ["gh", "xargs gh pr close"], ["echo", "xargs echo"], ["ls", "xargs ls"]]) add("rules", command, allow(`Bash(${rule} *)`));
  add("rules", "xargs rm", allow("Bash(xargs rm *)"));
  add("rules", "xargs rm a", allow("Bash(xargs rm *)"));
  add("rules", "xargs rm", allow("Bash(xargs *)"));
  add("rules", "xargs mytool", { user: { permissions: { deny: ["Bash(mytool *)"] } } });
  add("rules", "xargs mytool", { user: { permissions: { ask: ["Bash(mytool *)"] } } });
}
if (want("block")) for (const c of ["python3 x.py", "npm test", "make", "node -e 1", "mytool a", "mytool a && cat a.txt", "for i in 1 2; do echo $i; done", "cat $f", "cat \"$f\"", "bash -c 'cat a.txt'", "cat a.txt > c.txt", "cat sub/*", "git status", "cd sub && npm test", "npm test && cat ../x", "cat ../x && npm test", "ls $HOME", "cat <(echo a)", "echo `date`", "find . -name x", "sed -i s/a/b/ a.txt", "awk '{print}' a.txt", "env", "source a.txt", "eval echo hi", "xargs cat", "ls | xargs cat", "cat $(pwd)/a.txt", "head -n1 \"$PWD/a.txt\"", "cat $(echo a.txt)", "cd sub", "cd sub && ls", "ls ..", "cat /etc/hostname", "echo $(date)", "echo \"$PWD\"", "pushd sub && ls", "cat ~root/.bashrc", "cp a.txt ../x"]) add("block", c, { user: { permissions: { blockReadsOutsideWorkingDirectories: true } } });
if (want("ask")) {
  for (const c of ["rm -rf sub", "rm -r sub/deeper", "rm a.txt", "rm -rf build", "rm -rf ../x", "rm -rf /tmp/cad-x3"]) add("ask", c, { user: { permissions: { ask: ["Bash(rm *)"] } } });
  for (const c of ["ls", "rm -rf sub", "npm test"]) add("ask", c, { user: { permissions: { ask: ["Bash"] } } });
}
if (want("rm")) for (const c of ["cd sub && rm -rf *", "cd sub && rm -rf ./*", "cd sub && rm -rf .", "cd sub && rm -rf deeper", "rm -rf $VAR/*", "rm -rf $VAR", "rm -rf \"$VAR\"", "rm -rf $(cat a.txt)", "rm -rf `cat a.txt`", "rm -rf $(pwd)", "rm -rf *", "rm -rf sub/*", "cd $VAR && rm -rf *", "cd sub; rm -rf *", "pushd sub && rm -rf *", "D=sub; rm -rf $D/*", "rm -rf ${X:-sub}"]) add("rm", c);

const res = await askAll(list, { limit: 4 });
console.log("version", claudeInfo().version, process.platform);
list.forEach((r, i) => console.log(`${r.tag}\t${r.command}\t${JSON.stringify(r.settings.user?.permissions || "")}\t${res[i].outcome}/${res[i].reasonType || ""}`));
