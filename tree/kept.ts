// A value made once for its key, and kept: asked for again, it's the same one.

export { kept }

function kept<Key, Value>(kept$: Map<Key, Value>, key: Key, made: () => Value): Value {
  if (!kept$.has(key)) kept$.set(key, made())
  return kept$.get(key)!
}
