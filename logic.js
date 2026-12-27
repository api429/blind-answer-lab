// Each case uses a fresh random bit. A vote always refers to the original model index.
function start(input, bit = () => crypto.getRandomValues(new Uint8Array(1))[0] & 1) {
  const valid = (s, max) => typeof s === 'string' && s.trim() && s.length <= max
  const pair = (a, max) => Array.isArray(a) && a.length === 2 && a.every(x => valid(x, max))
  if (!input || !pair(input.models, 80) ||
      input.models[0].trim() === input.models[1].trim())
    throw Error('Use two different model names, up to 80 characters each.')
  if (!Array.isArray(input.cases) || input.cases.length < 1 || input.cases.length > 500)
    throw Error('Include 1 to 500 cases.')
  const rows = input.cases.map((c, i) => {
    if (!c || !valid(c.prompt, 10000) || !pair(c.answers, 30000))
      throw Error('Case ' + (i + 1) + ' needs a prompt and two nonempty answers within the limits.')
    return {prompt:c.prompt, answers:[...c.answers], left:bit()}
  })
  return {models:input.models.map(m => m.trim()), rows, votes:[]}
}
function vote(run, pick) {
  const row = run.rows[run.votes.length]
  if (!row || !['left','right','tie','skip'].includes(pick)) throw Error('Invalid vote')
  run.votes.push(pick === 'left' ? row.left : pick === 'right' ? 1 - row.left : pick)
}
function report(run) {
  if (run.votes.length !== run.rows.length) throw Error('Finish the round first')
  const count = key => run.votes.filter(v => v === key).length
  return {
    models:run.models, wins:[count(0), count(1)], ties:count('tie'), skipped:count('skip'),
    cases:run.votes.map((v,i) => ({number:i+1, leftModel:run.rows[i].left, decision:v}))
  }
}
