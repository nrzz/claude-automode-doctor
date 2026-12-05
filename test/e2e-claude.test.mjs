// Checks against the real Claude Code binary, run only when E2E_CLAUDE points at one (see claude-sandbox.mjs).
// They are the proof of what the README says Claude Code does:
//   a. every kind of decision the transcript records (scenarios.mjs): who decided, the fields written, what the model was
//      told, the JSON result, how many classifier requests the fake API saw, and what `report` says about each line;
//   b. the autoMode block: "$defaults", the files it is read from, wrong types, and `claude auto-mode config` against `show`;
//   c. the traps lint reports: the premises of the three bad interactions, permissions.disableAutoMode;
//   d. what a classified command costs: the request sizes `cost` quotes;
//   e. the plugin: it validates, /automode-doctor:check hands the model the report, and what it costs is measured;
//   f. suggest: a rule it writes makes the same command skip the classifier.
// The decision table for `why` is in test/auto-oracle.test.mjs.
// Everything runs against a fake API on 127.0.0.1: no model is reached, no token is spent, nothing leaves the machine, and
// every run has its own throwaway HOME, USERPROFILE and CLAUDE_CONFIG_DIR.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { ROOT, run } from "./helpers.mjs";
import { atLeast, claudeInfo, claudeSync, fakeApi, put, runClaude, sandbox, severity, skip, stage2, systemText, textBlocks, userText } from "./claude-sandbox.mjs";
import { SCENARIOS, classifierRequests, finishScenario, outOfRange, runScenario } from "./scenarios.mjs";
import { buildReport } from "../src/aggregate.mjs";
import { MEASURED } from "../src/measured.mjs";

const IS_WIN = process.platform === "win32";
const fwd = (p) => p.replace(/\\/g, "/");

// The request of a run that carries the prompt (a version may send other requests too, for a title or a quota check)
const mainRequest = (api) => api.conversation()[0];

test("the binary: its version is recorded for the README", { skip: skip() }, (t) => {
  t.diagnostic(`Claude Code ${claudeInfo().version} on ${process.platform}, Node ${process.version}`);
  assert.match(claudeInfo().version, /^\d+\.\d+\.\d+/);
});

// ---- the plugin validates ---------------------------------------------------------------------------------------------------

test("claude plugin validate accepts the plugin, also with --strict", { skip: skip(), timeout: 180000 }, async () => {
  const sb = sandbox("validate");
  for (const args of [["plugin", "validate", ROOT], ["plugin", "validate", ROOT, "--strict"], ["plugin", "validate", path.join(ROOT, ".claude-plugin", "plugin.json"), "--strict"]]) {
    const r = await runClaude(sb, null, args);
    if (args.includes("--strict") && atLeast("2.1.336")) {
      // From 2.1.336 `validate` warns that claude.ai refuses a plugin with files in its bin/ folder (the plugin's command is bin/claude-automode-doctor.mjs),
      // and --strict turns that one warning into a failure; without --strict it still passes ("Validation passed with warnings"). 2.1.335 and earlier: no warning.
      assert.equal(r.code, 1, r.out + r.err);
      assert.match(r.out, /Found 1 warning/);
      assert.match(r.out, /claude\.ai refuses a plugin with files in its bin\/ folder/);
      assert.match(r.out, /Validation failed \(--strict treats warnings as errors\)/);
      continue;
    }
    assert.equal(r.code, 0, r.out + r.err);
    assert.match(r.out, /Validation passed/);
  }
});

// ---- (a) the decisions ----------------------------------------------------------------------------------------------------------

for (const sc of SCENARIOS) {
  test(`scenario ${sc.name}: ${sc.about}`, { skip: skip() || outOfRange(sc), timeout: sc.slow ? 240000 : 150000 }, async () => {
    const r = await runScenario(sc);
    try {
      const e = sc.expect;
      const at = sc.at || 0;
      assert.equal(r.calls.length, sc.calls.length, `each call reached the model's tool result once: ${r.run.err.slice(0, 300)}`);
      const c = r.calls[at];
      // the fields Claude Code wrote on the tool_result line
      assert.equal(c.decision && c.decision.decision, e.decision, `permissionDecision.decision: ${JSON.stringify(c.decision)}`);
      assert.equal(c.decision && c.decision.source, e.permSource, "permissionDecision.source");
      assert.equal(c.decision && (c.decision.reasonType ?? null), e.reasonType, "permissionDecision.reasonType");
      assert.equal(c.kind, e.kind, "toolDenialKind");
      if (e.reasonCode) assert.equal(c.decision && c.decision.reasonCode, e.reasonCode, "permissionDecision.reasonCode");
      if (e.exit !== undefined) assert.equal(r.run.code, e.exit, `the exit code of claude -p: ${r.run.err.slice(0, 300)}`);
      if (e.stderr) assert.match(r.run.err, e.stderr, "what claude -p printed");
      assert.equal(c.classifierBoundary, e.boundary, "classifierBoundary");
      assert.equal(c.serverReview, e.server, "serverClassifierContext");
      if (e.text) assert.match(c.text, e.text, "what the model was told");
      // the JSON result lists a refused call
      const refused = e.decision === "reject";
      assert.equal(r.run.result.permission_denials.length, refused ? sc.denials || 1 : 0, "permission_denials");
      // the classifier requests the fake API saw
      assert.equal(r.classifier.length, classifierRequests(sc), `classifier requests: ${r.classifier.length}`);
      // and what the tool says about the line it wrote
      const rep = buildReport({ configDir: r.sb.cfg, days: 3650 });
      assert.equal(rep.decisions.length, sc.calls.length);
      const d = rep.decisions[at];
      assert.equal(d.source, e.source, `report: source ${d.source}`);
      assert.equal(d.result, e.result, `report: result ${d.result}`);
      if (e.via) assert.equal(d.via, e.via, "report: via");
      if (e.category !== undefined) assert.equal(d.category, e.category, "report: category");
      if (e.reason) assert.equal(d.reason, e.reason, "report: reason");
      if (e.fallback) assert.equal(d.fallback, e.fallback, "report: fallback");
      if (e.cause) { assert.equal(d.cause, e.cause, "report: cause"); assert.equal(d.service, e.service, "report: service"); }
      if (e.detail) assert.equal(rep.noVerdict[0].detail, e.detail, "report: the category in parentheses");
    } finally { await finishScenario(r); }
  });
}
