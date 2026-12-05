# Changelog

All notable changes to claude-automode-doctor are written here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.6.0] - 2026-12-05

- The plugin's command moved from `bin/claude-automode-doctor.mjs` to `cli/claude-automode-doctor.mjs`, and the plugin has no `bin/` folder any more ([#12](https://github.com/nrzz/claude-automode-doctor/issues/12), [#13](https://github.com/nrzz/claude-automode-doctor/pull/13)). From Claude Code 2.1.336 `claude plugin validate` warns that claude.ai refuses a plugin with files in its `bin/` folder, and `--strict` fails on that warning; on 2.1.337 both now pass and print no warning. The skill ran the command by its path before and still does (`node "${CLAUDE_PLUGIN_ROOT}/cli/claude-automode-doctor.mjs"`), and `package.json`'s `bin` map names the new file, so `npx -y github:nrzz/claude-automode-doctor` and an npm install give `claude-automode-doctor` as before.
- What changes for you: a line that names the old file (`node claude-automode-doctor/bin/claude-automode-doctor.mjs` from a clone, or a permission rule written for that path) must say `cli/`. Inside a session Claude Code no longer adds a folder of the plugin to the `PATH` of the shell tool. With `bin/` it added that folder, and the file there answered to `claude-automode-doctor.mjs`, never to the bare `claude-automode-doctor` (2.1.337 on Windows); nothing here documented that name.
- The real-binary checks hold it: `validate` passes with no warning, plain and with `--strict`; installed from a local marketplace folder, the skill runs the installed plugin's command and the report reaches the model; no folder of the plugin is on the shell tool's `PATH`. A unit test fails if a `bin/` folder comes back. Whether claude.ai accepts the plugin now was not seen (the README's "Not verified" says so).
- The README's test count is the runner's: 212 automated tests (219 with the 7 helper files), 156 passing on Windows and 155 on Linux and macOS without a binary.

## [1.5.0] - 2026-12-01

- `cost` says what changed in Claude Code's own classifier requests, and from which version. Side-by-side installs put the changes at three versions: the system prompt's big block is 140,173 characters to 2.1.318, 141,076 from 2.1.319 and 141,387 from 2.1.328 (141,703 characters in all, about 35,426 tokens, not 140,489 and 35,122); from 2.1.332 stage one has no stop sequence, each stage's user message is longer (764 and 1,235 characters for a session of one prompt and one command, not 299 and 530) and a classifier that answers something that is not a verdict is asked once at stage one, which then goes on to stage two, and twice at stage two (three requests, not ten). The models, `max_tokens`, the thresholds and the fallback after a 529 are as on 2.1.299. The table keeps the figures of 2.1.299; a new section, "On later versions", and `later` in the JSON carry the rest.
- The real-binary checks follow Claude Code 2.1.332. The weekly run had been red on Linux and macOS since 30 November (2.1.332; green on 2.1.330 on 23 November). The check of the classifier's requests expects the stop sequence to 2.1.331 and none from 2.1.332, the check of a classifier that answers text that is not a verdict expects five requests at each stage to 2.1.331 and one at stage one and two at stage two from 2.1.332, and its scenario expects ten classifier requests to 2.1.331 and three from 2.1.332. Both also compare the sizes with the figures of the newer versions when the binary is 2.1.332 or 2.1.333.
- The table of commands (`test/auto-table.mjs`) holds five `mv` rows to what Claude Code 2.1.333 does, which is to send an `mv` in the working folder to the classifier (the permission mode approved it to 2.1.332), on Linux and Windows alike. `why` still answers as 2.1.332 and earlier did for them, see [#11](https://github.com/nrzz/claude-automode-doctor/issues/11).
- The check of `claude plugin validate` follows Claude Code 2.1.336. The weekly run on macOS (2.1.337) was red on `--strict` only: from 2.1.336 `validate` warns "claude.ai refuses a plugin with files in its bin/ folder, though Claude Code loads it" (the plugin's command is `bin/claude-automode-doctor.mjs`), so without `--strict` it passes ("Validation passed with warnings") and with `--strict` it exits 1. Installs of 2.1.299, 2.1.319, 2.1.332, 2.1.333, 2.1.334, 2.1.335, 2.1.336 and 2.1.337 put the change at 2.1.336. The check expects the pass to 2.1.335 and that one warning with a failure from 2.1.336. Nothing in the plugin changed; moving the command out of `bin/` is [#12](https://github.com/nrzz/claude-automode-doctor/issues/12).
- The README says the same, in the sample of `cost`, in the account of the sizes and thresholds, and in a bullet of what was verified for 2.1.332.

## [1.4.0] - 2026-11-19

- `report` reads what Claude Code 2.1.319 and later write when auto mode's check gives no verdict. "Auto mode is unavailable: its safety check does not run for this session" means the answer carried no review from the server, as through a gateway or proxy that does not pass the check through (`server check off`). "The server-side auto mode classifier expected this call not to need a review, but it needs one. This is a routine re-check" is a review that skipped the call (`server re-check`). Both count as no verdict on the server's side; before, the first was called "the classifier model was unavailable" and counted as Claude Code's own requests. For the first, the text report says that 2.1.319 no longer falls back to classifier requests of its own and what brings the check back: the gateway passing `safeguards` and `safeguard_results` through, or `CLAUDE_CODE_AUTO_MODE_SERVER=0`.
- `cost` says that its figures are those of Claude Code's own classifier requests, which 2.1.319 and later make only with `CLAUDE_CODE_AUTO_MODE_SERVER=0`, and where what the binary did differs from the documentation's account of who pays.
- The real-binary checks follow Claude Code 2.1.319. Side-by-side installs of every release from 2.1.316 to 2.1.328 put the change at 2.1.319; the weekly run had been red on Linux and macOS since 9 November. The checks of the classifier's own requests run with `CLAUDE_CODE_AUTO_MODE_SERVER=0`, and two new scenarios, with fixtures recorded from 2.1.328, hold 2.1.319 and later to their answers to no review and to a skipped review. The two Windows-only plugin checks accept what Claude Code does now: a skill whose command is not allowed ends the turn with no request (2.1.302; from 2.1.318 the result names the command), and the line "Shell cwd was reset to ..." that Claude Code appends after a skill's output on Windows is not counted as a line of the report.
- The README's test count is the runner's: 211 automated tests (218 with the 7 helper files), 155 passing on Windows and 154 on Linux and macOS without a binary, and 56 real-binary checks. It also records that 23 rows of the table answer differently on 2.1.328, within the rule for a version that is not recorded ([#10](https://github.com/nrzz/claude-automode-doctor/issues/10)).

## [1.3.0] - 2026-10-29

- `why` takes `--file <path>`: commands are read from a text file, one per line (blank lines and `#` comments skipped; LF or CRLF), before any given on the command line. A file that cannot be read, or holds no command, is a usage error.
- Contributed by [@HarshRajSinghania](https://github.com/HarshRajSinghania) in [#8](https://github.com/nrzz/claude-automode-doctor/pull/8), for the good first issue [#7](https://github.com/nrzz/claude-automode-doctor/issues/7).
- The README's test count is the runner's again: 207 automated tests (214 with the 7 helper files), 153 passing on Windows and 152 on Linux and macOS without a binary. It had said 205 before the pull request's new tests.

## [1.2.0] - 2026-10-28

- `why`: accept several commands; print one block each separated by a blank line, return `{ ok, commands }` with `--json`, and exit with the worst of the verdicts.
- Contributed by [@yoreva-01](https://github.com/yoreva-01) in [#6](https://github.com/nrzz/claude-automode-doctor/pull/6), for the good first issue [#5](https://github.com/nrzz/claude-automode-doctor/issues/5).
- The README's test count is the runner's again: 205 automated tests (212 with the 7 helper files), 151 passing on Windows and 150 on Linux and macOS without a binary. It had said 204 before the pull request's new test.

## [1.1.1] - 2026-10-17

- `report --markdown --since YYYY-MM-DD` names the requested date in its summary (`since 2026-10-12 (UTC)`) instead of converting it to a day count, as the text report has since 1.1.0. Numeric windows keep their wording, and the report still has at most 17 lines and exits 0.
- Contributed by [@slophisticated](https://github.com/slophisticated) in [#4](https://github.com/nrzz/claude-automode-doctor/pull/4), for the good first issue [#3](https://github.com/nrzz/claude-automode-doctor/issues/3).

## [1.1.0] - 2026-10-16

- `--since` takes a date as well as a number of days: `--since 2026-10-01` is from the start of that day in UTC, the way the report counts days, and `report`, `cost` and `suggest` take it the same way. The window line says what was asked for (`the last 7 days`, or `since 2026-10-01`), and the JSON `window` carries the date and the number of days it covers. The number form is unchanged. A date in the future, or one that is not a date (`--since 2026-13-40`), is a usage error (exit 2) that names both forms.
- Contributed by [@ElectLive](https://github.com/ElectLive) in [#2](https://github.com/nrzz/claude-automode-doctor/pull/2), the first outside pull request, for the good first issue [#1](https://github.com/nrzz/claude-automode-doctor/issues/1).

## [1.0.0] - 2026-10-16

- First release. A CLI and a Claude Code plugin with one user-only skill, `/automode-doctor:check`.
- `report` reads the tool decisions in your transcripts and says who made each: static approval, the permission mode, a permission rule, the classifier (allowed, refused, or no verdict), a hook, or you. It counts them per day and per session and lists the commands the classifier refused, with the rule it named, apart from the refusals that were no verdict (the check did not run: the service or the connection, not your settings). `--markdown` is the short form the skill hands to Claude; it always exits 0.
- `why "<command>"` says whether a command goes to the classifier in auto mode, or is approved without it (read-only, an allow rule, a file command the mode approves), or is refused or asked about, and names the rule and the file. It rests on the decision engine of claude-permission-doctor and on the changes auto mode makes: broad allow rules are dropped, `classifyAllShell` suspends the shell allow rules, a critical path is stopped before the classifier.
- `show` and `lint` read the settings that decide what auto mode does: the `autoMode` block (read from user and managed settings, not from a project or local file), the allow, ask and deny rules, `permissions.disableAutoMode` and `blockReadsOutsideWorkingDirectories`. The lint finds an `autoMode` list without `"$defaults"` (it replaces the built-in rules), a value of the wrong type (Claude Code ignores the whole file), a block in a file that is not read, allow rules that auto mode drops, `classifyAllShell`, and three known bad interactions, each with what it rests on.
- `cost` says what a classified command costs from the request sizes measured on the binary, who is billed, and how many commands your transcripts show were classified. `suggest` proposes allow rules for the commands the classifier turned back, each checked to skip the classifier, and `--write` adds them to the settings file you name after saving it (`restore` undoes it).
- What Claude Code does is what the real binary did: `test/auto-oracle.test.mjs` puts 612 commands to Claude Code 2.1.295 and 2.1.299, 24 scenarios record the decision shapes the transcripts hold, and the same checks run in CI on Linux and macOS with the newest npm release (README "What was verified, and how").
- From the third refusal in a row Claude Code asks instead of letting the classifier refuse, and `claude -p` then refuses with a sentence about approval. `report` lists those calls as "asked instead", not as refusals with no reason, and `suggest --write` holds them back like the commands the classifier judged unsafe.
- When the classifier's model answers "overloaded", Claude Code asks it five times and then your session's own model five times, and the refusal names the session's model. `cost` says so.
- Zero tokens for the tool. The skill is user-only, adds nothing to a request that does not use it, and hands the model a report of at most 17 lines.

[1.6.0]: https://github.com/nrzz/claude-automode-doctor/releases/tag/v1.6.0
[1.5.0]: https://github.com/nrzz/claude-automode-doctor/releases/tag/v1.5.0
[1.4.0]: https://github.com/nrzz/claude-automode-doctor/releases/tag/v1.4.0
[1.3.0]: https://github.com/nrzz/claude-automode-doctor/releases/tag/v1.3.0
[1.2.0]: https://github.com/nrzz/claude-automode-doctor/releases/tag/v1.2.0
[1.1.1]: https://github.com/nrzz/claude-automode-doctor/releases/tag/v1.1.1
[1.1.0]: https://github.com/nrzz/claude-automode-doctor/releases/tag/v1.1.0
[1.0.0]: https://github.com/nrzz/claude-automode-doctor/releases/tag/v1.0.0
