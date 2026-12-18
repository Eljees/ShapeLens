// Aggregate every array element so ordering and sample counts don't affect types.
function infer(value, depth = 0, node = new Map()) {
  if (depth > 150) throw Error('Maximum nesting depth is 150')
  const type = value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value
  if (!node.has(type)) node.set(type, new Map())
  const children = node.get(type)
  if (type === 'object') {
    for (const [key, child] of Object.entries(value)) {
      children.set(key, infer(child, depth + 1, children.get(key)))
    }
  }
  if (type === 'array') for (const item of value) infer(item, depth + 1, children)
  return node
}

function compare(before, after) {
  const changes = []
  const label = node => [...node.keys()].sort().join(' | ') || 'unknown'
  function visit(a, b, path) {
    const report = (risk, reason) => changes.push({path, risk, reason, before: label(a), after: label(b)})
    if (!a.size || !b.size) {
      if (a.size !== b.size) report('Review', 'Missing array sample')
      return
    }
    if (label(a) !== label(b)) {
      report([...b.keys()].some(t => !a.has(t)) ? 'Breaking' : 'Review', 'Type changed')
    }
    if (a.has('array') && b.has('array')) visit(a.get('array'), b.get('array'), path + '[]')
    if (!a.has('object') || !b.has('object')) return
    const left = a.get('object'), right = b.get('object')
    for (const key of new Set([...left.keys(), ...right.keys()])) {
      const field = path + (/^[a-zA-Z_$][\w$]*$/.test(key) ? '.' + key : '[' + JSON.stringify(key) + ']')
      if (left.has(key) && right.has(key)) visit(left.get(key), right.get(key), field)
      else if (left.has(key)) changes.push({path:field, risk:'Breaking', reason:'Field removed', before:label(left.get(key)), after:'—'})
      else changes.push({path:field, risk:'Added', reason:'New field', before:'—', after:label(right.get(key))})
    }
  }
  visit(infer(before), infer(after), '$')
  return changes.sort((a,b) => ['Breaking','Review','Added'].indexOf(a.risk) - ['Breaking','Review','Added'].indexOf(b.risk))
}
if (typeof module !== 'undefined') module.exports = compare
