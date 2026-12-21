# Variant bases: one variant a meaning, a base what's shared

A design for the target outline's trees, to be judged in rounds before it is
built in full. Nothing here is settled until a round settles it.

## The problem

A variant whose forms differ in meaning carries several interpretations
under one name. The trees have done this in two ways:

- **Optional parts that change what the node is.** A function with `async`
  in its `execution` slot is an async function: it returns a promise, and
  `await` works inside it. One `FunctionDeclaration` holds both.
- **Chosen tokens that change what the node is.** `var`, `let` and `const`
  are one `VariableDeclaration`'s chosen keyword; `.` and `?.` one
  `PropertyAccess`'s chosen dot.

Splitting such forms into variants of their own says what each node is, but
costs the diffs: going between two variants is a variant change, which the
diff kinds draw as a replace of the whole node, or a rewrap, however small
the change in the text. `function load() { ... }` written
`async function load() { ... }` would box the whole function for one word.

Shorthand showed the cost of not splitting is worse where an optional form
changes the roles of the other parts: merged into one `PropertyAssignment`,
`{ name: name }` written `{ name }` moved a node from one slot to two with no
diff saying so. That split was settled, `ShorthandPropertyAssignment` and
`ShorthandBindingElement` of their own.

## The proposal

Every form that differs in meaning is a variant of its own, its name the
official one where a language's grammar or compiler has it. Variants that
share structure belong to a **base**: a non-concrete grouping that names
the structure its members share. Variants may multiply; one variant never
carries two meanings.

The ECMAScript specification already works this way. Its
`HoistableDeclaration` groups `FunctionDeclaration`, `GeneratorDeclaration`,
`AsyncFunctionDeclaration` and `AsyncGeneratorDeclaration`, the same parts
in each, `async` and `*` telling them apart. It splits `var`, a
`VariableStatement`, from `let` and `const`, a `LexicalDeclaration`, and
gives optional chains productions of their own.

## What a base is

- A name, its language's where it has one, `HoistableDeclaration`, ours
  otherwise.
- Its member variants, each a concrete variant of the description.
- The slots its members share, by label: `name`, `parameters` and `body` for
  the functions above.
- Its own base, where it has one: bases nest, each a narrower grouping of a
  wider one, a method's base inside a base for everything function-like.
  A base in between may add no slots of its own, grouping its members by
  meaning, for what reads the tree downstream to group by: the
  specification's `AdditiveExpression` between `BinaryExpression` and the
  variants of `+` and `-`.

No node is of a base: a tree holds only concrete variants. A base is part
of a language's description, beside its variants, as their templates are.
Each variant has one direct base, or none; its bases are that base and the
bases above it.

## What it changes

**The check.** Each member's template must hold every slot its base names,
so the structure a base claims is real.

**The diffs.** The diff kinds don't change. A node whose variant changes to
another of the same base is a rewrap whose cores are the contents of the
shared slots, the wrapper being whatever differs: a token put in or taken
out, a slot only one member has. The base says which cores are the shared
structure, so nothing is left unsaid and nothing the whole node holds is
boxed as changed.

**The drawing.** A node's box shows its base beside its variant. A variant
change, a rewrap round one node each side of two variants under a base
they share, is drawn dashed round its whole, in the snippets and in the
trees, its cores not drawn, being the same. A diff inside its whole and
outside its cores drove it: drawn solid in the variant change's colour,
magenta, said to drive it. A diff inside a core is a change of its own,
in its kind's colour, as an unrelated replace's amber. Where variant
changes nest, a driver drives the innermost one whose wrapper holds it.
The data needs nothing new for this: each diff's role is read from where
it lies.

## Chosen tokens

A chosen token is one of a few texts its grammar allows in one place. What
varies in a node is one of three things:

- **The writer's own content:** a name, a literal's text, the name after
  `as` in an import. A slot or a token of its own, never a choice.
- **The language's own words or marks, the meaning the same:** a string's
  `"` or `'`, an interface member's `;` or `,`. These stay chosen.
- **The language's own words or marks, the meaning changed:** a
  declaration's `var`, `let` or `const`; a member access's `.` or `?.`.
  Each is a variant of its own, under a base.

Followed through, the third takes in more than the obvious:

- `let` and `const` split as `var` does: a `const` binding can't be
  assigned again and must be given a value. The specification keeps them one
  token choice inside `LexicalDeclaration`.
- `true` and `false`, and a keyword type's `number`, `string` and the
  rest, split. The compiler already does: its `BooleanLiteral` is
  `TrueLiteral` or `FalseLiteral`, and each keyword type is a kind of its
  own.
- Operators split: `+` and `-`, `==` and `===`, `=` and `+=`, `!` and `-`,
  each its own variant under a base for its shape, a binary expression's
  left and right. No JavaScript parser does: each keeps one binary
  expression, its operator a token, and the specification groups them by
  precedence. The C# compiler, Roslyn, does exactly this, its mechanism
  ours to follow, not its names: a kind for each
  operator, `AddExpression`, `SubtractExpression`, `EqualsExpression`,
  `SimpleAssignmentExpression`, `AddAssignmentExpression`,
  `LogicalNotExpression`, of a shared `BinaryExpressionSyntax`,
  `AssignmentExpressionSyntax` or unary one. Named by the operator, not the
  operation: `+` adds or joins strings by what its operands are when it
  runs, which no tree can know. Each operator's token is fixed in its
  variant, no longer chosen. The most variants this adds, and each settled
  by a round.

## Settled cases this touches

If a split is settled, the settled cases using the form are redrawn with
the new variant; their shape stays, their variant's name changes, and any
tree diff going between the forms becomes a rewrap within the base.

- `async` and `*` in an `execution` or `generation` slot: the functions and
  methods settled with them, and the tree diffs putting `async` in.
- A declaration's keyword: every tree with a `VariableDeclaration`, and the
  tree diff `const` made `let`.
- A member access's dot: the chains with `?.`, and the tree diffs putting
  optional chaining in.
- `true` and `false`, and the keyword types.
- The operators: every binary, assignment and unary expression settled, and
  the tree diffs changing an operator.

## Keywords that combine

A declaration may carry several keywords at once, a class method an access
word, `static`, `readonly`, `abstract`, `override`, `async` and `*`. A
variant of the method for each combination would be dozens, and would say
nothing a combination of parts doesn't.

The settled trees already give each keyword a node of its own, in an
optional slot of the declaration: `moduleAccess` an `ExportKeyword`,
`memberAccess` an `AccessModifier`, `execution` an `AsyncKeyword`,
`generation` an `AsteriskToken`. They compose freely, the declaration's
variant the same whichever it holds; the compiler does the same, a kind for
each modifier in a list of them. By the test above, `AccessModifier`'s
chosen `public`, `private` or `protected` is overloading, three variants
under an `AccessModifier` base.

What's to settle is which keywords make the declaration a variant of its
own, as `async` does, and which stay nodes in its slots. A candidate line:
a keyword that changes what the declaration itself is or does, what its body
may hold, what it gives back, whether it has a body or parameters, makes its
variant; one that only says how others reach it stays a node in a slot,
the declaration meaning the same with it or without.

Put another way, essence and attribute. The syntax overloads its keywords:
`get`, `async`, `static` and `private` look alike, a word before a member,
but some say what the thing is and some say something about it. The trees
don't take that overloading on: an essence is the variant, an attribute a
node of its own beside it, a variant of its own, nothing overloaded. The
test: take the keyword away, and ask whether it's still the same kind of
thing. Without `private`, still a method: an attribute, meaning the same
wherever it's written, the checker refusing access from outside to a field,
a method, an accessor. Without `get`, no longer an accessor, reading a
property no longer calling a function: an essence, found only where it's
written. Without `async`, still a function, but one whose body may no longer
`await`, giving back no promise: the case to judge. A combination can be an
essence too: an async generator follows a protocol, `for await` and
`Symbol.asyncIterator`, that neither `async` nor `*` gives alone. And one
keyword can be either by where it's written: `readonly` on a field is an
attribute, on a constructor's parameter it makes the parameter a field.

A kind's name stays mechanical, its composition read off it with the least
indirection: `GetAccessor`, `AsyncGeneratorMethod`, not `Getter`.

- Its own variant: `async` and `*`, a body that may `await` or `yield`,
  giving back a promise or an iterator, the specification splitting on
  both, four variants a function kind; `get` and `set`, no parameter or
  one; a body written or not, a method or a signature.
- An attribute: `export`, an access word, `override`, `readonly`,
  `abstract`.

A signature, a method's name, parameters and return type with no body, is
the same thing wherever it's written, a contract for how the method is
called. What differs is where its body is: right below it in the same
class, an overload signature; in each subclass, with `abstract`; in each
implementing class, in an interface. So the body written or not is the
essence, a method or a signature, variants of their own under one base,
and `abstract` an attribute of a signature, saying its body is in the
subclasses, as on a class it says the class is only for extending. Several
signatures for one name, overloading, is a relation among siblings, no
variant's.
- Unsure: `static`, a member of the class and not of its instances, `this`
  inside it the class; the specification makes it a wrapper,
  `static MethodDefinition`, rather than a method of its own.

Access words change only what the checker allows. They're erased when
compiled: a `private` member is an ordinary property at run time, reachable
as `obj["x"]`, and `public` means what no word means. Privacy at run time
is `#name`, a name of another kind. In a constructor's parameter, though,
an access word, or `readonly`, makes the parameter a field as well, one
node in two roles, as shorthand was.

A third way keywords compose is by wrapping: the specification and ESTree
put `export` round the declaration it exports, a node of its own, where the
settled trees give the declaration an optional slot for it.

## Variants by product

A variant may be described once with axes, each a choice among keywords or
none, its concrete variants their product. The specification's grammar does
this with its parameters: `MethodDefinition[Yield, Await]` is, in its own
words, an abbreviation for the set of productions defining all
combinations. TypeScript does it to types: an intersection of unions
distributes, `(A | B) & (C | D)` the four shapes `A & C`, `A & D`, `B & C`,
`B & D`.

- **An axis:** a name, `execution`; its options, each its parts in the
  template and a word for the name: none, or `async` and `Async`.
- **A variant with axes:** its template, each axis in its place; its
  concrete variants the product, each named by its options' words and its
  own, `AsyncGeneratorMethod`, all of them under it as their base.
- **Grouping across chains:** an option groups every variant that has it,
  a function, a method, an arrow with `async`, with no second base.
- **Diffs:** a change along one axis is a variant change within the base,
  and which axis changed, and from what to what, can be read off the two
  variants: execution, none to `async`.

The description stays small, the method written once, each axis once,
shared by every function kind; the trees say a concrete variant for each
combination, nothing overloaded. The check holds every variant of the
product to one reading. The names grow long, `PrivateStaticAsyncMethod`;
the drawing may show a variant's options apart from its name. With axes
cheap, any keyword that changes the meaning, at run time or in checking, can
be one.

A name the product makes is its options' words spelled together, and says
nothing they don't: past a few axes, `PrivateStaticReadonlyOverrideMethod`
is the form wearing a name. A set of options that large is better talked
about by its form, each option a part, than by a name for every
combination; see Keywords that combine. If only a few keywords make a kind
of their own, the variants they make are few enough to write by hand, and
no product is needed.

### Kept traceable

A product is powerful, and can tangle: a variant reached by several roads
is a graph to search, where a tree is read. So:

- **Bases are a tree:** each variant one direct base, or none.
- **Axes are flat:** a variant's options are a record, execution `async`,
  generation none; never an edge to another variant. Grouping by an option
  is a filter, not a walk.
- **Axes are independent:** no option depends on another axis's. A
  combination the language refuses, TypeScript's `abstract async`, is
  listed as left out, by name, or the axes are drawn otherwise.
- **The product written out:** every concrete variant listed with its base
  and options, derived from the description and readable in the gallery,
  so what a variant has is looked up, never worked out.
- **A node names its concrete variant only:** its base and options read
  from the list, never stored on the node again.
- **The product is a way of writing the description, nothing more:** trees
  and cases see only concrete variants and their bases. The variants can be
  written out by hand first, and a product brought in only when the list
  grows heavy, no tree changing when it is.

## Attributes, a part of their own

The trees' own building blocks mustn't be overloaded either. A slot holds a
part of the thing: its name, its parameters, its body. The settled trees put
attributes in slots too, `memberAccess` holding an `AccessModifier`: one
building block saying both "is part of" and "is said of". So an attribute,
a choice among the language's own words saying something of the thing, is
a part of its own kind:

- **In the description:** a variant's template names its attributes, each
  an axis, `access`, and the variants that may fill it, its options,
  `PublicModifier`, `PrivateModifier`, `ProtectedModifier`.
- **In a tree:** an attribute part, its axis and its node, the node's
  variant the option written. A slot keeps to the thing's parts.
- **In the diffs:** the kinds don't change. A run or a place that is an
  attribute can be read as one: access, none to `private`, the method the
  same.
- **In the drawing:** a node's attributes beside its variant, read as
  English reads them, `ClassMethod` private static, its slots below.

How an attribute attaches:

- **An axis is defined once,** in the language's description: its name and
  its options, each option a variant of its own with its own template,
  `PrivateModifier` holding `private`. An axis of one option, `static`, is
  written or not.
- **A base takes axes,** as it shares slots: `ClassElement` takes `access`
  and `static`, and every member holds them, the check seeing to it. A
  variant may take an axis its base doesn't.
- **A template places them,** in the order the language holds them to,
  `public` before `static`: `zeroOrOne(attribute("access"))` beside
  `slot("name")`.
- **An axis may say its default,** the option meant when none is written:
  a class member with no access word is public. Writing `public` puts a
  node in the tree and changes no meaning, which a reading downstream can
  know from the description; the diffs say only what's written.

Three building blocks, each one meaning: the variant says what a thing is,
and with its bases what it shares; a slot what it's made of; an attribute
what's said of it. Attributes don't multiply the variants: a product is
left for essences alone, few enough to write by hand.

## Slots name what fills them

Every place a template leaves a choice names what may be chosen there, but
one. A chosen syntax token lists its texts, `("\"" | "'")`; a token the node
says, its kind, `‹name›`; an attribute, its axis's options. A slot is only
a label: any node at all may fill it, a `ReturnStatement` in a
`PlusExpression`'s `left`, and nothing says otherwise. So a slot, too, names
what fills it.

- **A fill:** one name or more, each a variant or a base. A child fits its
  slot when its variant is one named, or is under a base named.
- **Written** after the label, `left:Expression`, a list in parentheses,
  `target:(IdentifierReference | AccessExpression | ObjectBindingPattern)`,
  the count after both, `expression:Expression?`.
- **Every slot has one.** No slot takes anything: where a slot can hold
  nodes of different chains, its fill lists them.
- **A shared slot** has one fill, its node filling every label at once.
- **An attribute's fill is its axis,** as now: the axis lists its options,
  each a variant, and says what's meant unwritten.

```
PlusExpression        left:Expression  "+"  right:Expression
ReturnStatement       "return"  expression:Expression?  ";"?
FunctionDeclaration   "function"  name:BindingIdentifier  parameters:ParameterList  body:Block
TypeReference         name:IdentifierReference  typeArguments:TypeArgumentList?
```

### What it needs

Fills name broad bases, so the description gains them: `Expression`,
`Statement`, `Declaration`, `Type`, `Pattern`, `ClassElement`, and the like,
each settled by a round. The operator families sit under `Expression`, the
literals and identifiers used beside them; the keyword types under `Type`.
The bases stay a tree, each variant one chain. A variant that fills slots
of different kinds, `IdentifierReference` an expression and a type's name,
is named by each slot's fill that takes it, not given a second base.

### What it changes

- **The check:** each child's variant fits its slot's fill, in every tree,
  tree diff and variant case.
- **The triangle:** the description's row says what may fill each slot,
  `left:Expression`; the AST's row, what does, `IdentifierReference`; a
  variant case's child, its variant recorded, is held to it.
- **The drawing:** a tree's description panel writes each slot's fill, and
  the bases a fill names.
- **The rounds:** a frame's sketches may differ by a fill alone, one slot
  taking an `Expression`, another only an `IdentifierReference`.

### Bringing it in

The settled cases already say what fills each slot. Read from them, each
slot's children, gathered by the bases they share, are a first fill to
propose, never settled until a round settles it. The fills come in with the
variant rounds, bottom up: `Expression` and the operators' slots once the
operators settle; `Statement` with the statements; `Declaration` and
`Pattern` with the declarations; `Type` with the types.

## Tokens name what they admit

A token a node says is of a kind, a name, a reference, a literal or a word,
and a kind was all a template said of it: what a word may hold, letters of
any script, an apostrophe inside, a hyphen, went unsaid, decided by whoever
read the text. A kind of token now has a rule in the description: the rule
in words, for the drawing, and a pattern, a regular expression its whole
text matches, for the check, `[\p{L}\p{N}]+` letters and digits of any
script. A kind with no rule is open, any text without whitespace, as
before. A sketch proposes a rule as it proposes a template; the variant
rounds settle them, a word's first.

## Order of work

1. The description gains bases, a base's name, members and shared slots,
   and attributes, a part of their own, each an axis and its options; a
   sketch may propose either, as it proposes templates.
2. The check holds each member's template to its base's shared slots and
   axes, and each attribute's node to its axis's options.
3. The drawing shows a node's base and its attributes, and draws a rewrap
   within a base compactly.

Built: 1, 2 and 3, the variant change drawn as the user chose from three
sketched ways: dashed whole, solid driver.
4. Variant rounds, each frame one node and its triangle, bottom up:
   leaves, operators, access and calls, statements, declarations, types.
   Settled so far: the leaves, `true` and `false`, `null`, `undefined`,
   the keyword types.
5. Each settled, its settled trees and tree diffs redrawn.
6. Fills: a slot's fill in the description, its notation, and the check
   holding each child to it; then the broad bases and each slot's fill
   judged in the variant rounds, from first fills read off the settled
   cases.

## Agreed in discussion

Not settled by a round: agreed with the user, to hold until a round says
otherwise.

- **An attribute is a choice among the language's own words.** What the
  writer writes, with a structure of its own, stays a slot: a type
  annotation, which can widen or narrow the type the checker would infer,
  `let mode: "a" = "a"` narrower than `string`, and holds the body to it;
  a decorator.
- **Explicit and implied.** The trees say only what's written. The
  description says what the language implies where the language fixes it:
  an axis's default, a class member with no access word public; a `;` the
  language would insert. A type the checker infers is a reading
  downstream's.
- **No product.** Attributes don't multiply the variants, and essences are
  few enough to write by hand.
- **Bases are a tree.** Each variant has one chain, placed where its
  variant changes in place: a method under `ClassElement`, beside accessors
  and fields. A grouping across chains is read off the templates, never
  declared: function-like, a `parameters` and a `body` slot; async,
  `async` written. A method's second line is such a grouping: `parameters`
  and `body` mean the same in a method and an arrow, which a second base
  would only say again. It holds while a slot's label means one thing
  wherever it's used.
- **The bases in between the operators are the specification's own
  families,** each the operators one of its sections defines, every
  operator in exactly one. Binary: `Exponentiation` `**`; `Multiplicative` `*` `/`
  `%`; `Additive` `+` `-`; `Shift` `<<` `>>` `>>>`; `Relational` `<` `>`
  `<=` `>=` `instanceof` `in`; `Equality` `==` `!=` `===` `!==`;
  `Bitwise` `&` `^` `|`; `Logical` `&&` `||` `??`. Unary: `Unary`
  `delete` `void` `typeof` `+` `-` `~` `!`; `Update` `++` `--`, before or
  after. Assignment: `SimpleAssignment` `=`; `CompoundAssignment` `*=` to
  `**=`; `LogicalAssignment` `&&=` `||=` `??=`. Its sections, not its
  productions: the productions are precedence, splitting `&`, `^` and `|`,
  and `&&` and `||`, which a section defines together. A group named by
  what its operators do at run time claims what the syntax can't know: `+`
  adds or joins strings by what its operands are, and in a language whose
  operators a type can redefine, Python's, C#'s, every operator does. A
  family claims only what the language defines: the specification's `+` is
  the addition operator, which, in its words, either concatenates or adds.
  Each operator's variant named by its symbol, as the compiler names its
  tokens, `Plus`, `EqualsEqualsEquals`, never by an operation. A wider
  base only where every member's defined meaning agrees: `in` and
  `instanceof` give a boolean, as `<` and `===` do, but compare nothing,
  so no comparisons base over `Relational` and `Equality` yet.

## Open questions

- Which broad bases, and where each variant sits under them: `Expression`,
  `Statement`, `Declaration`, `Type`, `Pattern`, `ClassElement`, and
  whether a declaration is a statement, as the specification has it in a
  block, or of its own.
- Whether a fill may name a token's kind as well as nodes, a slot holding
  either; none needed so far.
- Each token kind's rule in each language: a word's first, Unicode's
  letters, digits and combining marks of any script (PROSE.md), then a
  name's, Unicode's identifier letters, $ and _, and a literal's, the number
  forms.
- Where the line falls between a keyword that is an essence, the
  declaration's variant, and one that is an attribute; and whether `export`
  is an attribute or wraps; see Keywords that combine.
