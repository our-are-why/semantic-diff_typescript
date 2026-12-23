// Things waiting, each at a cost, the cheapest taken first.

export {
  put,
  take,
  type _Waiting_
}

interface _Waiting_ {
  cost: number
}

// kept as a heap: each no dearer than the two under it, at twice its place and
// one or two more
function put<Item extends _Waiting_>(queue: Array<Item>, item: Item): void {
  let at = queue.push(item) - 1
  while (at > 0 && queue[over(at)]!.cost > item.cost) {
    queue[at] = queue[over(at)]!
    at = over(at)
  }
  queue[at] = item
}

function take<Item extends _Waiting_>(queue: Array<Item>): Item | undefined {
  const first = queue[0], last = queue.pop()
  if (last !== undefined && queue.length > 0) sink(queue, last)
  return first
}

// put at the top, and down past each that's cheaper
function sink<Item extends _Waiting_>(queue: Array<Item>, item: Item): void {
  let at = 0, under = cheaperUnder(queue, at)
  while (under < queue.length && queue[under]!.cost < item.cost) {
    queue[at] = queue[under]!
    at = under
    under = cheaperUnder(queue, at)
  }
  queue[at] = item
}

function cheaperUnder<Item extends _Waiting_>(queue: Array<Item>, at: number): number {
  const one = 2 * at + 1
  return (queue[one + 1]?.cost ?? Infinity) < (queue[one]?.cost ?? Infinity) ? one + 1 : one
}

function over(at: number): number {
  return (at - 1) >> 1
}
