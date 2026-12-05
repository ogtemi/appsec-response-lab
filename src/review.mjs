const idPattern = /^[A-Z]+-[0-9]+$/;
const decisions = new Set(['allow', 'deny']);
const outcomes = new Set(['served', 'blocked']);

function indexById(rows, label) {
  const index = new Map();
  for (const row of rows) {
    if (!idPattern.test(row.id) || index.has(row.id)) throw new Error('Invalid or duplicate ' + label + ' ID');
    index.set(row.id, row);
  }
  return index;
}

export function correlate({ policy, delivery }) {
  const decisionsById = indexById(policy, 'policy');
  const deliveryById = indexById(delivery, 'delivery');
  const ids = [...new Set([...decisionsById.keys(), ...deliveryById.keys()])].sort();
  return ids.map(requestId => {
    const decision = decisionsById.get(requestId);
    const delivered = deliveryById.get(requestId);
    const sameContext = decision && delivered && decision.asset === delivered.asset &&
      decision.tenant === delivered.tenant &&
      decisions.has(decision.verdict) && outcomes.has(delivered.outcome);
    if (!sameContext) return {requestId, state:'evidence-gap'};
    const state = decision.verdict === 'deny' && delivered.outcome === 'served' ?
      'priority-review' : 'no-mismatch';
    return {requestId, asset:decision.asset, state};
  });
}

export function triage({ reports, assets }, signals) {
  const scope = indexById(assets, 'asset');
  indexById(reports, 'report');
  const evidence = new Map(signals.map(row => [row.requestId, row]));
  const seen = new Map();
  return reports.map(report => {
    const base = { reportId:report.id, asset:report.asset };
    if (!scope.has(report.asset)) return {...base, state:'out-of-scope'};
    const signal = evidence.get(report.requestId);
    if (signal?.asset !== report.asset || signal.state !== 'priority-review') {
      return {...base, state:'needs-evidence'};
    }
    if (seen.has(signal.requestId)) return {...base, state:'duplicate', canonicalReport:seen.get(signal.requestId)};
    seen.set(signal.requestId, report.id);
    return {...base, state:'priority-review', owner:scope.get(report.asset).owner, evidence:[signal.requestId]};
  });
}

export function reviewSuggestion(suggestion, cases) {
  if (!suggestion || !Array.isArray(suggestion.evidence) || !suggestion.evidence.length) return false;
  const item = cases.find(entry => entry.reportId === suggestion.reportId);
  if (item?.state !== 'priority-review' || suggestion.action !== 'request-human-review') return false;
  const expected = new Set(item.evidence);
  const actual = new Set(suggestion.evidence);
  return actual.size === expected.size && suggestion.evidence.length === actual.size &&
    [...actual].every(id => expected.has(id));
}

export function buildReview(data) {
  const signals = correlate(data);
  const cases = triage(data, signals);
  const summary = {
    correlatedRequests:signals.length,
    evidenceGaps:signals.filter(item => item.state === 'evidence-gap').length,
    priorityReports:cases.filter(item => item.state === 'priority-review').length,
    duplicates:cases.filter(item => item.state === 'duplicate').length,
    escalatedSignals:signals.filter(item => item.state === 'priority-review').map(item => item.requestId),
  };
  return {summary, signals, cases};
}
