// TypeScript's and JavaScript's variants, as far as the tree cases have
// needed them, each its template
import type { _Description_Language_, _Variant_Description_ } from "../Variant_Tree.ts"
import { syntax, says, slot, shared, group, choice, syntaxEach, zeroOrOne, zeroOrMore, oneOrMore } from "../templates.ts"

export { DESCRIPTION__TYPESCRIPT }

// a list's items between its brackets, a comma between each two and one
// after the last allowed
const listed = (open: string, label: string, close: string) => [
  syntax(open),
  zeroOrOne(group(slot(label), zeroOrMore(group(syntax(","), slot(label))), zeroOrOne(syntax(",")))),
  syntax(close)
] as const

const PUNCTUATION = [".", ",", "!", "?", ":", ";", "-", "'", "\"", "(", ")"] as const

// a word or a mark, each mark fixed, its own element, as the cases settled have it
const marks = () => syntaxEach(...PUNCTUATION)

const prose = (label: string) => choice(slot(label), ...marks())

// a string's marks: prose's, but its quotes, which open and close it
const STRING_MARKS = [".", ",", "!", "?", ":", ";", "-", "(", ")"] as const

// the binary operators, each family the specification's, by its section, and its operators, each its text and its
// variant, named by its token as the compiler names it
const BINARY = [
  ["ExponentiationExpression", [["**", "AsteriskAsteriskExpression"]]],
  ["MultiplicativeExpression", [["*", "AsteriskExpression"], ["/", "SlashExpression"], ["%", "PercentExpression"]]],
  ["AdditiveExpression", [["+", "PlusExpression"], ["-", "MinusExpression"]]],
  ["ShiftExpression", [["<<", "LessThanLessThanExpression"], [">>", "GreaterThanGreaterThanExpression"], [">>>", "GreaterThanGreaterThanGreaterThanExpression"]]],
  ["RelationalExpression", [["<", "LessThanExpression"], [">", "GreaterThanExpression"], ["<=", "LessThanEqualsExpression"], [">=", "GreaterThanEqualsExpression"], ["instanceof", "InstanceOfExpression"], ["in", "InExpression"]]],
  ["EqualityExpression", [["==", "EqualsEqualsExpression"], ["!=", "ExclamationEqualsExpression"], ["===", "EqualsEqualsEqualsExpression"], ["!==", "ExclamationEqualsEqualsExpression"]]],
  ["BitwiseExpression", [["&", "AmpersandExpression"], ["^", "CaretExpression"], ["|", "BarExpression"]]],
  ["LogicalExpression", [["&&", "AmpersandAmpersandExpression"], ["||", "BarBarExpression"], ["??", "QuestionQuestionExpression"]]]
] as const

// the unary operators, each its text and its variant, a keyword's the compiler's, a mark's by where it's written and
// its token
const UNARY = [["delete", "DeleteExpression"], ["void", "VoidExpression"], ["typeof", "TypeOfExpression"], ["+", "PrefixPlusExpression"], ["-", "PrefixMinusExpression"], ["~", "PrefixTildeExpression"], ["!", "PrefixExclamationExpression"]] as const

// a base's members, one or more
const members = (name$: ReadonlyArray<string>): [string, ...Array<string>] => [name$[0]!, ...name$.slice(1)]

// each keyword type, its word and its variant, the compiler's name for it
const KEYWORD_TYPE = [["number", "NumberKeyword"], ["string", "StringKeyword"], ["boolean", "BooleanKeyword"], ["void", "VoidKeyword"], ["unknown", "UnknownKeyword"], ["any", "AnyKeyword"], ["never", "NeverKeyword"], ["object", "ObjectKeyword"], ["bigint", "BigIntKeyword"], ["symbol", "SymbolKeyword"], ["undefined", "UndefinedKeyword"], ["null", "NullKeyword"]] as const

const DESCRIPTION__TYPESCRIPT: _Description_Language_ = {
  language$: ["TYPESCRIPT", "JAVASCRIPT"],
  variant$: [
    { variant: "SourceFile", template: [zeroOrMore(choice(slot("statements"), slot("comments")))] },
    { variant: "VariableDeclaration", template: [zeroOrMore(slot("leadingTrivia")), syntax("const", "let", "var"), slot("name"), zeroOrOne(group(syntax(":"), slot("type"))), zeroOrOne(group(syntax("="), slot("value"))), zeroOrOne(syntax(";")), zeroOrMore(slot("trailingTrivia"))] },
    // a default import, then named or namespace imports after a comma, or those alone
    { variant: "ImportDeclaration", template: [syntax("import"), choice(group(slot("default"), zeroOrOne(group(syntax(","), slot("imports")))), slot("imports")), syntax("from"), slot("module"), zeroOrOne(syntax(";"))] },
    // the default's name in a specifier, as every other imported name, ESTree's
    { variant: "ImportDefaultSpecifier", template: [slot("local")] },
    // the whole module as one name, in the imports slot where named imports would be
    { variant: "NamespaceImport", template: [syntax("*"), syntax("as"), slot("local")] },
    { variant: "NamedImports", template: [...listed("{", "items", "}")] },
    // ESTree's labels: the module's export imported, the name declared local; one name both, as a destructured one
    { variant: "ImportSpecifier", template: [choice(group(slot("imported"), syntax("as"), slot("local")), shared("imported", "local"))] },
    { variant: "ReturnStatement", template: [zeroOrMore(slot("leadingTrivia")), syntax("return"), zeroOrOne(slot("expression")), zeroOrOne(syntax(";")), zeroOrMore(slot("trailingTrivia"))] },
    { variant: "ThrowStatement", template: [zeroOrMore(slot("leadingTrivia")), syntax("throw"), slot("expression"), zeroOrOne(syntax(";")), zeroOrMore(slot("trailingTrivia"))] },
    { variant: "ForOfStatement", template: [syntax("for"), syntax("("), slot("declaration"), syntax("of"), slot("iterable"), syntax(")"), slot("body")] },
    { variant: "WhileStatement", template: [syntax("while"), syntax("("), slot("condition"), syntax(")"), slot("body")] },
    { variant: "TypeAliasDeclaration", template: [zeroOrOne(slot("moduleAccess")), syntax("type"), slot("name"), syntax("="), slot("type"), zeroOrOne(syntax(";"))] },
    { variant: "ExpressionStatement", template: [zeroOrMore(slot("leadingTrivia")), slot("expression"), zeroOrOne(syntax(";")), zeroOrMore(slot("trailingTrivia"))] },
    // its return type after its parameters, as a parameter's type after its name
    { variant: "FunctionDeclaration", template: [zeroOrOne(slot("moduleAccess")), zeroOrOne(slot("execution")), syntax("function"), zeroOrOne(slot("generation")), slot("name"), slot("parameters"), zeroOrOne(group(syntax(":"), slot("returnType"))), slot("body")] },
    { variant: "ExportAssignment", template: [syntax("export"), syntax("default"), slot("expression"), zeroOrOne(syntax(";"))] },
    // a class's method, Babel's: decorators and access words, which an object's may not hold
    { variant: "ClassMethod", template: [zeroOrMore(slot("decorators")), zeroOrOne(slot("memberAccess")), zeroOrOne(slot("execution")), zeroOrOne(slot("generation")), slot("name"), slot("parameters"), zeroOrOne(group(syntax(":"), slot("returnType"))), slot("body")] },
    // an object's method, Babel's: no decorators, no access words, which only a class's may hold
    { variant: "ObjectMethod", template: [zeroOrOne(slot("execution")), zeroOrOne(slot("generation")), slot("name"), slot("parameters"), zeroOrOne(group(syntax(":"), slot("returnType"))), slot("body")] },
    { variant: "AccessModifier", template: [syntax("public", "private", "protected")] },
    { variant: "AsteriskToken", template: [syntax("*")] },
    { variant: "ClassDeclaration", template: [zeroOrMore(slot("decorators")), zeroOrOne(slot("moduleAccess")), syntax("class"), slot("name"), slot("body")] },
    { variant: "PropertyDeclaration", template: [zeroOrMore(slot("decorators")), zeroOrOne(slot("memberAccess")), slot("name"), zeroOrOne(group(syntax(":"), slot("type"))), zeroOrOne(group(syntax("="), slot("value"))), zeroOrOne(syntax(";"))] },
    { variant: "InterfaceDeclaration", template: [zeroOrOne(slot("moduleAccess")), syntax("interface"), slot("name"), slot("body")] },
    // ours, as ClassBody: the compiler holds the members on the declaration
    { variant: "InterfaceBody", template: [syntax("{"), zeroOrMore(slot("members")), syntax("}")] },
    { variant: "PropertySignature", template: [slot("name"), zeroOrOne(syntax("?")), syntax(":"), slot("type"), zeroOrOne(syntax(";", ","))] },
    { variant: "ClassBody", template: [syntax("{"), zeroOrMore(slot("members")), syntax("}")] },
    { variant: "Decorator", template: [syntax("@"), slot("expression")] },
    { variant: "ExportKeyword", template: [syntax("export")] },
    { variant: "AsyncKeyword", template: [syntax("async")] },
    { variant: "ParameterList", template: [...listed("(", "items", ")")] },
    { variant: "Parameter", template: [slot("name"), zeroOrOne(group(syntax(":"), slot("type"))), zeroOrOne(group(syntax("="), slot("default")))] },
    // a type by its name, a reference, as a name used is; its type arguments optional
    { variant: "TypeReference", template: [slot("name"), zeroOrOne(slot("typeArguments"))] },
    { variant: "TypeArgumentList", template: [...listed("<", "items", ">")] },
    // a value used as a type, the compiler's wrapper, as TypeReference holds its name
    { variant: "LiteralType", template: [slot("literal")] },
    { variant: "UnionType", template: [zeroOrOne(syntax("|")), slot("types"), oneOrMore(group(syntax("|"), slot("types")))] },
    // a keyword type a variant each, its word fixed, under the base KeywordType
    ...KEYWORD_TYPE.map(([text, variant]): _Variant_Description_ => ({ variant, template: [syntax(text)] })),
    { variant: "Block", template: [syntax("{"), zeroOrMore(slot("statements")), syntax("}")] },
    { variant: "ConditionalBlock", template: [oneOrMore(slot("branches"))] },
    { variant: "IfBlock", template: [syntax("if"), syntax("("), slot("condition"), syntax(")"), slot("body")] },
    { variant: "ElseIfBlock", template: [syntax("else"), syntax("if"), syntax("("), slot("condition"), syntax(")"), slot("body")] },
    { variant: "ElseBlock", template: [syntax("else"), slot("body")] },
    // a chain nested to the left, each access a level, its object and one member, a unit, .name a PropertyAccess, [index]
    // an ElementAccess; a call a CallExpression round whatever it calls, access and call composing
    { variant: "AccessExpression", template: [slot("object"), slot("member")] },
    // its dot chosen, . or ?., as const or let: ?. short-circuits as && does, in its token
    { variant: "PropertyAccess", template: [syntax(".", "?."), slot("name")] },
    // ?. there or not before its bracket, nothing for it to be chosen against
    { variant: "ElementAccess", template: [zeroOrOne(syntax("?.")), syntax("["), slot("index"), syntax("]")] },
    { variant: "ArrowFunction", template: [zeroOrOne(slot("execution")), slot("parameters"), syntax("=>"), slot("body")] },
    { variant: "AwaitExpression", template: [syntax("await"), slot("expression")] },
    // ?. there or not between callee and arguments, the call made only where what's called isn't nullish
    { variant: "ConditionalExpression", template: [slot("condition"), syntax("?"), slot("whenTrue"), syntax(":"), slot("whenFalse")] },
    // ... in an array or a call; in an object, SpreadAssignment, the compiler's, as PropertyAssignment
    { variant: "SpreadElement", template: [syntax("..."), slot("expression")] },
    { variant: "SpreadAssignment", template: [syntax("..."), slot("expression")] },
    { variant: "ThisExpression", template: [syntax("this")] },
    { variant: "PostfixUnaryExpression", template: [slot("operand"), syntax("++", "--")] },
    { variant: "AsExpression", template: [slot("expression"), syntax("as"), slot("type")] },
    { variant: "ParenthesizedExpression", template: [syntax("("), slot("expression"), syntax(")")] },
    { variant: "CallExpression", template: [slot("callee"), zeroOrOne(syntax("?.")), slot("arguments")] },
    { variant: "NewExpression", template: [syntax("new"), slot("expression"), zeroOrOne(slot("arguments"))] },
    // each unary operator a variant, under the base UnaryExpression, sharing operand
    ...UNARY.map(([text, variant]): _Variant_Description_ => ({ variant, template: [syntax(text), slot("operand")] })),
    // ++ and -- before the operand, as settled, its token chosen, update to be judged again
    { variant: "PrefixUnaryExpression", template: [syntax("++", "--"), slot("operand")] },
    // storing: its target written, its value read; the assigning token chosen, = or one with its arithmetic folded in
    { variant: "AssignmentExpression", template: [slot("target"), syntax("=", "+=", "-=", "*=", "/=", "%=", "**=", "&&=", "||=", "??="), slot("value")] },
    { variant: "ArgumentList", template: [...listed("(", "items", ")")] },
    // each binary operator a variant, its token fixed, under its family, on the base BinaryExpression, sharing left and
    // right
    ...BINARY.flatMap(([, operator$]) => operator$.map(([text, variant]): _Variant_Description_ => ({ variant, template: [slot("left"), syntax(text), slot("right")] }))),
    { variant: "ArrayLiteralExpression", template: [...listed("[", "elements", "]")] },
    { variant: "ObjectLiteralExpression", template: [...listed("{", "properties", "}")] },
    { variant: "PropertyAssignment", template: [slot("name"), syntax(":"), slot("value")] },
    // a shorthand its own variant, its one node shared by name and value: made or undone, a replace of the property
    { variant: "ShorthandPropertyAssignment", template: [shared("name", "value")] },
    { variant: "ObjectBindingPattern", template: [...listed("{", "elements", "}")] },
    { variant: "BindingElement", template: [slot("propertyName"), syntax(":"), slot("name"), zeroOrOne(group(syntax("="), slot("default")))] },
    // ours, to match ShorthandPropertyAssignment: one node shared by propertyName and name
    { variant: "ShorthandBindingElement", template: [shared("propertyName", "name"), zeroOrOne(group(syntax("="), slot("default")))] },
    { variant: "TemplateExpression", template: [syntax("`"), zeroOrMore(choice(slot("words"), slot("interpolations"), ...marks())), syntax("`")] },
    { variant: "Interpolation", template: [syntax("${"), slot("expression"), syntax("}")] },
    { variant: "SingleLineCommentTrivia", template: [syntax("//"), zeroOrMore(prose("words"))] },
    { variant: "SingleLineComment", template: [syntax("//"), zeroOrMore(prose("words"))] },
    { variant: "BindingIdentifier", template: [says("NAME")] },
    { variant: "IdentifierReference", template: [says("REFERENCE")] },
    { variant: "IdentifierName", template: [says("NAME")] },
    // its text prose, as a comment's: its words Word nodes, its marks fixed; its quotes chosen
    { variant: "StringLiteral", template: [syntax("\"", "'"), zeroOrMore(choice(slot("words"), ...syntaxEach(...STRING_MARKS))), syntax("\"", "'")] },
    // true and false a variant each, the compiler's, under the base BooleanLiteral: the language's own words, the
    // meaning changed
    { variant: "TrueLiteral", template: [syntax("true")] },
    { variant: "FalseLiteral", template: [syntax("false")] },
    // null written as a value, ESTree's and Babel's; in a type, NullKeyword
    { variant: "NullLiteral", template: [syntax("null")] },
    { variant: "NumericLiteral", template: [says("LITERAL")] },
    { variant: "Word", template: [says("WORD")] }
  ],
  base$: [
    { base: "BooleanLiteral", member$: ["TrueLiteral", "FalseLiteral"], label$: [], axis$: [] },
    { base: "KeywordType", member$: [KEYWORD_TYPE[0][1], ...KEYWORD_TYPE.slice(1).map(([, variant]) => variant)], label$: [], axis$: [] },
    { base: "BinaryExpression", member$: members(BINARY.map(([family]) => family)), label$: ["left", "right"], axis$: [] },
    ...BINARY.map(([family, operator$]) => ({ base: family, member$: members(operator$.map(([, variant]) => variant)), label$: [], axis$: [] })),
    { base: "UnaryExpression", member$: members(UNARY.map(([, variant]) => variant)), label$: ["operand"], axis$: [] }
  ],
  axis$: [],
  token$: []
}
