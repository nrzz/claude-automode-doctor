const R = "./";
const { askAll } = await import("./auto-oracle.mjs");
const { DEFAULT_FILES } = await import("./auto-table.mjs");
const { claudeInfo } = await import("./claude-sandbox.mjs");
const list = [];
const add = (tag, command, settings = {}) => list.push({ id: `${tag}${list.length}`, tag, command, settings, files: DEFAULT_FILES });
const allow = (...r) => ({ user: { permissions: { allow: r } } });
const g = process.argv[2];
if (["touch","all"].includes(g)) for (const c of ["touch t.txt", "touch a.txt b.txt", "touch 't.txt'", "touch \"a b\"", "'touch' t.txt", "\"touch\" t.txt", "touch -a a.txt", "touch -m a.txt", "touch -h a.txt", "touch -f a.txt", "touch -- a.txt", "LANG=C touch t.txt", "timeout 5 touch t.txt", "nohup touch t.txt", "mkdir d && touch d/t.txt", "touch sub/t.txt", "touch t.txt && ls", "echo a; touch t.txt", "timeout 5 mkdir d", "nohup rm a.txt", "time cp a.txt c.txt", "LANG=C rm a.txt", "NODE_ENV=x sed -i s/a/b/ a.txt", "command mkdir d", "'mkdir' d", "'rm' a.txt", "mkdir -m 755 d", "rmdir -p sub/deeper", "rm -v a.txt", "stdbuf -oL rm a.txt", "nice mkdir d", "timeout 5 echo x > out.txt", "LANG=C echo x > out.txt", "LANG=C cat a.txt", "timeout 5 cat a.txt", "nohup ls", "time ls", "command ls", "env ls", "nice ls", "timeout 5 sed -n 1p a.txt", "> t.txt", "X=1 > t.txt"]) add("touch", c);
if (["assign","all"].includes(g)) for (const c of ["TZ=x","TERM=x","CI=1","NO_COLOR=1","DEBUG=1","LANG=C X=1","NODE_ENV=x Y=1","LC_ALL=C","RUST_LOG=x","FORCE_COLOR=1","X=1", "X=1 Y=2", "LANG=C", "NODE_ENV=x", "X=1; ls", "X=1 && ls", "X=$(date)", "X=1; echo $X", "LANG=C; ls", "ls; X=1", "export X=1", "X=", "X+=1", "PATH=x", "X=1 ls", "X=1 echo hi", "LANG=C ls"]) add("assign", c);
if (["rules","all"].includes(g)) {
  for (const [rule, command] of [["Bash(* --version)", "mytool --version"], ["Bash(* --help *)", "mytool --help x"], ["Bash(*ytool *)", "mytool a"], ["Bash(my*)", "mytool a"], ["Bash(myt* a)", "mytool a"], ["Bash(mytool*)", "mytool a"], ["Bash(* install)", "mytool install"], ["Bash(*)", "mytool a"], ["Bash(git * main)", "git push origin main"], ["Bash(*:*)", "mytool a"], ["Bash(*.sh)", "./x.sh"], ["Bash(*mytool)", "mytool"], ["Bash(npm *)", "npm test"], ["Bash(npm test)", "npm test"], ["Bash(py*)", "python3 x.py"], ["Bash(* build)", "make build"], ["Bash(*/mytool *)", "./mytool a"], ["Bash(mytool * --force)", "mytool a --force"]]) add("rules", command, allow(rule));
  for (const n of ["rm", "sed", "touch", "mkdir", "rmdir", "mv", "cp", "cat", "tee", "ln", "find", "ls", "head", "tail", "wc", "grep", "rg", "sort", "uniq", "cut", "tr", "file", "stat", "diff", "awk", "od", "strings", "nl", "jq", "git", "cd", "du", "chmod", "chown", "dd", "truncate", "install", "rsync", "scp", "tar", "unzip", "curl", "wget", "python3", "node", "make", "sh", "bash", "kill", "sudo", "env", "paste", "column", "xxd", "base64", "sha256sum", "md5sum", "basename", "realpath", "readlink", "tree", "pwd", "printf", "echo", "shred", "unlink"]) add("x", `xargs ${n} zz`, allow(`Bash(${n} *)`));
}
const res = await askAll(list, { limit: 4 });
console.log("version", claudeInfo().version, process.platform);
list.forEach((r, i) => console.log(`${r.tag}\t${r.command}\t${r.settings.user?.permissions?.allow || ""}\t${res[i].outcome}/${res[i].reasonType || ""}`));
