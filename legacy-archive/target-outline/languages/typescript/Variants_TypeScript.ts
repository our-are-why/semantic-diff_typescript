// TypeScript's and JavaScript's variants, as far as the tree cases have
// needed them, each its template
import type { _Description_Language_, _Variant_Description_ } from "../Variant_Tree.ts"
import { STANDING__TYPESCRIPT } from "./Standing_TypeScript.ts"
import { syntax, syntaxPattern, says, slot, shared, attribute, group, choice, syntaxEach, zeroOrOne, zeroOrMore, oneOrMore } from "../templates.ts"

export { DESCRIPTION__TYPESCRIPT }

// a list's items between its brackets, a comma between each two and one
// after the last allowed
const listed = (open: string, label: string, close: string) => [
  syntax(open),
  zeroOrOne(group(slot(label), zeroOrMore(group(syntax(","), slot(label))), zeroOrOne(syntax(",")))),
  syntax(close)
] as const

const PUNCTUATION = [".", ",", "!", "?", ":", ";", "-", "'", "\"", "(", ")"] as const

// the eleven ASCII marks, each fixed, its own element, as TemplateExpression, stale, still has them
const marks = () => syntaxEach(...PUNCTUATION)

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

// the assigning operators, = on its own, the compound and the logical families each its operators, each its text and
// its variant, named by its token as the compiler names it
const COMPOUND_ASSIGNMENT = [["*=", "AsteriskEqualsExpression"], ["/=", "SlashEqualsExpression"], ["%=", "PercentEqualsExpression"], ["+=", "PlusEqualsExpression"], ["-=", "MinusEqualsExpression"], ["<<=", "LessThanLessThanEqualsExpression"], [">>=", "GreaterThanGreaterThanEqualsExpression"], [">>>=", "GreaterThanGreaterThanGreaterThanEqualsExpression"], ["&=", "AmpersandEqualsExpression"], ["^=", "CaretEqualsExpression"], ["|=", "BarEqualsExpression"], ["**=", "AsteriskAsteriskEqualsExpression"]] as const
const LOGICAL_ASSIGNMENT = [["&&=", "AmpersandAmpersandEqualsExpression"], ["||=", "BarBarEqualsExpression"], ["??=", "QuestionQuestionEqualsExpression"]] as const

// a base's members, one or more
const members = (name$: ReadonlyArray<string>): [string, ...Array<string>] => [name$[0]!, ...name$.slice(1)]

// each keyword type, its word and its variant, the compiler's name for it
const KEYWORD_TYPE = [["number", "NumberKeyword"], ["string", "StringKeyword"], ["boolean", "BooleanKeyword"], ["void", "VoidKeyword"], ["unknown", "UnknownKeyword"], ["any", "AnyKeyword"], ["never", "NeverKeyword"], ["object", "ObjectKeyword"], ["bigint", "BigIntKeyword"], ["symbol", "SymbolKeyword"], ["undefined", "UndefinedKeyword"], ["null", "NullKeyword"]] as const

const DESCRIPTION__TYPESCRIPT: _Description_Language_ = {
  language$: ["TYPESCRIPT", "JAVASCRIPT"],
  variant$: [
    { variant: "SourceFile", template: [zeroOrMore(choice(slot("statements"), slot("comments")))] },
    // const, let and var a variant each, under the base VariableDeclaration, sharing name: let and const under
    // LexicalDeclaration, scoped to their block, a const's value required, it never being assigned again; var scoped to
    // its function
    { variant: "ConstDeclaration", template: [zeroOrMore(slot("leadingTrivia")), zeroOrOne(attribute("export")), syntax("const"), slot("name"), zeroOrOne(group(syntax(":"), slot("type"))), syntax("="), slot("value"), zeroOrOne(syntax(";")), zeroOrMore(slot("trailingTrivia"))] },
    { variant: "LetDeclaration", template: [zeroOrMore(slot("leadingTrivia")), zeroOrOne(attribute("export")), syntax("let"), slot("name"), zeroOrOne(group(syntax(":"), slot("type"))), zeroOrOne(group(syntax("="), slot("value"))), zeroOrOne(syntax(";")), zeroOrMore(slot("trailingTrivia"))] },
    { variant: "VarDeclaration", template: [zeroOrMore(slot("leadingTrivia")), zeroOrOne(attribute("export")), syntax("var"), slot("name"), zeroOrOne(group(syntax(":"), slot("type"))), zeroOrOne(group(syntax("="), slot("value"))), zeroOrOne(syntax(";")), zeroOrMore(slot("trailingTrivia"))] },
    // a for...of's declaration, the loop giving it its value each turn, a variant each, under ForDeclaration
    { variant: "ForConstDeclaration", template: [syntax("const"), slot("name")] },
    { variant: "ForLetDeclaration", template: [syntax("let"), slot("name")] },
    { variant: "ForVarDeclaration", template: [syntax("var"), slot("name")] },
    // a default import, then named or namespace imports after a comma, or those alone
    { variant: "ImportDeclaration", template: [syntax("import"), choice(group(slot("default"), zeroOrOne(group(syntax(","), slot("imports")))), slot("imports")), syntax("from"), slot("module"), zeroOrOne(syntax(";"))] },
    // the default's name in a specifier, as every other imported name, ESTree's
    { variant: "ImportDefaultSpecifier", template: [slot("local")] },
    // the whole module as one name, in the imports slot where named imports would be
    { variant: "NamespaceImport", template: [syntax("*"), syntax("as"), slot("local")] },
    { variant: "NamedImports", template: [...listed("{", "items", "}")] },
    // ESTree's labels: the module's export imported, the name declared local; one name both its own variant, as a
    // shorthand property's and a destructured name's are
    { variant: "ImportSpecifier", template: [slot("imported"), syntax("as"), slot("local")] },
    { variant: "ShorthandImportSpecifier", template: [shared("imported", "local")] },
    // leaving the function, giving back its value, undefined where none's written: one variant, the value the user's
    // own content
    { variant: "ReturnStatement", template: [zeroOrMore(slot("leadingTrivia")), syntax("return"), zeroOrOne(slot("expression")), zeroOrOne(syntax(";")), zeroOrMore(slot("trailingTrivia"))] },
    { variant: "ThrowStatement", template: [zeroOrMore(slot("leadingTrivia")), syntax("throw"), slot("expression"), zeroOrOne(syntax(";")), zeroOrMore(slot("trailingTrivia"))] },
    // a for of, and one waiting for each item, await an essence, the specification's, under ForOf
    { variant: "ForOfStatement", template: [syntax("for"), syntax("("), slot("declaration"), syntax("of"), slot("iterable"), syntax(")"), slot("body")] },
    { variant: "ForAwaitOfStatement", template: [syntax("for"), syntax("await"), syntax("("), slot("declaration"), syntax("of"), slot("iterable"), syntax(")"), slot("body")] },
    { variant: "WhileStatement", template: [syntax("while"), syntax("("), slot("condition"), syntax(")"), slot("body")] },
    // its three parts each optional, the condition left out meaning true
    { variant: "ForStatement", template: [syntax("for"), syntax("("), zeroOrOne(slot("initializer")), syntax(";"), zeroOrOne(slot("condition")), syntax(";"), zeroOrOne(slot("incrementor")), syntax(")"), slot("body")] },
    // leaving, or going on to the next turn of, the nearest loop, or the statement a label names, a variant each,
    // under Break and Continue
    { variant: "BreakStatement", template: [syntax("break"), zeroOrOne(syntax(";"))] },
    { variant: "LabelledBreakStatement", template: [syntax("break"), slot("label"), zeroOrOne(syntax(";"))] },
    { variant: "ContinueStatement", template: [syntax("continue"), zeroOrOne(syntax(";"))] },
    { variant: "LabelledContinueStatement", template: [syntax("continue"), slot("label"), zeroOrOne(syntax(";"))] },
    // a label used, the specification's, its names apart from variables'
    { variant: "LabelIdentifier", template: [says("REFERENCE")] },
    { variant: "TypeAliasDeclaration", template: [zeroOrOne(attribute("export")), syntax("type"), slot("name"), zeroOrOne(slot("typeParameters")), syntax("="), slot("type"), zeroOrOne(syntax(";"))] },
    { variant: "ExpressionStatement", template: [zeroOrMore(slot("leadingTrivia")), slot("expression"), zeroOrOne(syntax(";")), zeroOrMore(slot("trailingTrivia"))] },
    // the specification's four, async and * each an essence, under HoistableDeclaration, sharing name, parameters and
    // body; its return type after its parameters, as a parameter's type after its name
    { variant: "FunctionDeclaration", template: [zeroOrMore(slot("leadingTrivia")), zeroOrOne(attribute("export")), syntax("function"), slot("name"), zeroOrOne(slot("typeParameters")), slot("parameters"), zeroOrOne(group(syntax(":"), slot("returnType"))), slot("body"), zeroOrMore(slot("trailingTrivia"))] },
    { variant: "AsyncFunctionDeclaration", template: [zeroOrOne(attribute("export")), syntax("async"), syntax("function"), slot("name"), zeroOrOne(slot("typeParameters")), slot("parameters"), zeroOrOne(group(syntax(":"), slot("returnType"))), slot("body")] },
    { variant: "GeneratorDeclaration", template: [zeroOrOne(attribute("export")), syntax("function"), syntax("*"), slot("name"), zeroOrOne(slot("typeParameters")), slot("parameters"), zeroOrOne(group(syntax(":"), slot("returnType"))), slot("body")] },
    { variant: "AsyncGeneratorDeclaration", template: [zeroOrOne(attribute("export")), syntax("async"), syntax("function"), syntax("*"), slot("name"), zeroOrOne(slot("typeParameters")), slot("parameters"), zeroOrOne(group(syntax(":"), slot("returnType"))), slot("body")] },
    // the statements that export, on Export: a default export, this module's names, another module's names passed
    // through, everything passed through; a declaration exported is its own variant, export its attribute
    { variant: "ExportDefaultExpression", template: [syntax("export"), syntax("default"), slot("expression"), zeroOrOne(syntax(";"))] },
    { variant: "ExportDeclaration", template: [syntax("export"), slot("exports"), zeroOrOne(syntax(";"))] },
    { variant: "ReExportDeclaration", template: [syntax("export"), slot("exports"), syntax("from"), slot("module"), zeroOrOne(syntax(";"))] },
    { variant: "ExportAllDeclaration", template: [syntax("export"), syntax("*"), syntax("from"), slot("module"), zeroOrOne(syntax(";"))] },
    { variant: "NamedExports", template: [...listed("{", "items", "}")] },
    // a name exported, as an import's: local as exported, or one node for both
    { variant: "ExportSpecifier", template: [slot("local"), syntax("as"), slot("exported")] },
    { variant: "ShorthandExportSpecifier", template: [shared("local", "exported")] },
    // a class's members under ClassElement, sharing name, an access word and static attributes of each: its methods,
    // Babel's, decorators theirs as an object's are not, async and * essences as a function's, under
    // ClassMethodDefinition; get and set accessors, the compiler's, under AccessorDeclaration; its fields, readonly too
    { variant: "ClassMethod", template: [zeroOrMore(slot("leadingTrivia")), zeroOrMore(slot("decorators")), zeroOrOne(attribute("access")), zeroOrOne(attribute("static")), zeroOrOne(attribute("override")), slot("name"), zeroOrOne(slot("typeParameters")), slot("parameters"), zeroOrOne(group(syntax(":"), slot("returnType"))), slot("body"), zeroOrMore(slot("trailingTrivia"))] },
    { variant: "AsyncClassMethod", template: [zeroOrMore(slot("decorators")), zeroOrOne(attribute("access")), zeroOrOne(attribute("static")), zeroOrOne(attribute("override")), syntax("async"), slot("name"), zeroOrOne(slot("typeParameters")), slot("parameters"), zeroOrOne(group(syntax(":"), slot("returnType"))), slot("body")] },
    { variant: "GeneratorClassMethod", template: [zeroOrMore(slot("decorators")), zeroOrOne(attribute("access")), zeroOrOne(attribute("static")), zeroOrOne(attribute("override")), syntax("*"), slot("name"), zeroOrOne(slot("typeParameters")), slot("parameters"), zeroOrOne(group(syntax(":"), slot("returnType"))), slot("body")] },
    { variant: "AsyncGeneratorClassMethod", template: [zeroOrMore(slot("decorators")), zeroOrOne(attribute("access")), zeroOrOne(attribute("static")), zeroOrOne(attribute("override")), syntax("async"), syntax("*"), slot("name"), zeroOrOne(slot("typeParameters")), slot("parameters"), zeroOrOne(group(syntax(":"), slot("returnType"))), slot("body")] },
    { variant: "GetAccessorDeclaration", template: [zeroOrMore(slot("decorators")), zeroOrOne(attribute("access")), zeroOrOne(attribute("static")), zeroOrOne(attribute("override")), syntax("get"), slot("name"), slot("parameters"), zeroOrOne(group(syntax(":"), slot("returnType"))), slot("body")] },
    { variant: "SetAccessorDeclaration", template: [zeroOrMore(slot("decorators")), zeroOrOne(attribute("access")), zeroOrOne(attribute("static")), zeroOrOne(attribute("override")), syntax("set"), slot("name"), slot("parameters"), slot("body")] },
    // a method's signature, no body: an overload's, its access word and static attributes, and an abstract one's, its
    // body in each subclass, abstract an essence, under MethodSignatureDefinition
    { variant: "MethodSignature", template: [zeroOrOne(attribute("access")), zeroOrOne(attribute("static")), slot("name"), zeroOrOne(slot("typeParameters")), slot("parameters"), zeroOrOne(group(syntax(":"), slot("returnType"))), zeroOrOne(syntax(";"))] },
    { variant: "AbstractMethodSignature", template: [zeroOrOne(attribute("access")), syntax("abstract"), slot("name"), zeroOrOne(slot("typeParameters")), slot("parameters"), zeroOrOne(group(syntax(":"), slot("returnType"))), zeroOrOne(syntax(";"))] },
    // an abstract field, abstract an essence, no value here, each subclass giving one, as an abstract method's body
    { variant: "AbstractPropertyDeclaration", template: [zeroOrMore(slot("decorators")), zeroOrOne(attribute("access")), syntax("abstract"), zeroOrOne(attribute("readonly")), slot("name"), zeroOrOne(attribute("optional")), zeroOrOne(group(syntax(":"), slot("type"))), zeroOrOne(syntax(";"))] },
    // an object's methods, Babel's, no decorators, no attributes, async and * essences, under ObjectMethodDefinition
    { variant: "ObjectMethod", template: [slot("name"), zeroOrOne(slot("typeParameters")), slot("parameters"), zeroOrOne(group(syntax(":"), slot("returnType"))), slot("body")] },
    { variant: "AsyncObjectMethod", template: [syntax("async"), slot("name"), zeroOrOne(slot("typeParameters")), slot("parameters"), zeroOrOne(group(syntax(":"), slot("returnType"))), slot("body")] },
    { variant: "GeneratorObjectMethod", template: [syntax("*"), slot("name"), zeroOrOne(slot("typeParameters")), slot("parameters"), zeroOrOne(group(syntax(":"), slot("returnType"))), slot("body")] },
    { variant: "AsyncGeneratorObjectMethod", template: [syntax("async"), syntax("*"), slot("name"), zeroOrOne(slot("typeParameters")), slot("parameters"), zeroOrOne(group(syntax(":"), slot("returnType"))), slot("body")] },
    // the words of a member's attributes, each a variant, the compiler's
    { variant: "PublicKeyword", template: [syntax("public")] },
    { variant: "PrivateKeyword", template: [syntax("private")] },
    { variant: "ProtectedKeyword", template: [syntax("protected")] },
    { variant: "StaticKeyword", template: [syntax("static")] },
    { variant: "ReadonlyKeyword", template: [syntax("readonly")] },
    { variant: "QuestionToken", template: [syntax("?")] },
    { variant: "ExclamationToken", template: [syntax("!")] },
    { variant: "OverrideKeyword", template: [syntax("override")] },
    // a class, and an abstract one, only for extending, abstract an essence, under ClassDefinition
    { variant: "ClassDeclaration", template: [zeroOrMore(slot("leadingTrivia")), zeroOrMore(slot("decorators")), zeroOrOne(attribute("export")), syntax("class"), slot("name"), zeroOrOne(slot("typeParameters")), slot("body"), zeroOrMore(slot("trailingTrivia"))] },
    { variant: "AbstractClassDeclaration", template: [zeroOrMore(slot("decorators")), zeroOrOne(attribute("export")), syntax("abstract"), syntax("class"), slot("name"), zeroOrOne(slot("typeParameters")), slot("body")] },
    // a field: an override attribute; ! or ?, two axes, the choice saying they never meet, @definite with its type and
    // no value, or @optional, a type and a value each optional
    { variant: "PropertyDeclaration", template: [zeroOrMore(slot("decorators")), zeroOrOne(attribute("access")), zeroOrOne(attribute("static")), zeroOrOne(attribute("override")), zeroOrOne(attribute("readonly")), slot("name"), choice(group(attribute("definite"), syntax(":"), slot("type")), group(zeroOrOne(attribute("optional")), zeroOrOne(group(syntax(":"), slot("type"))), zeroOrOne(group(syntax("="), slot("value"))))), zeroOrOne(syntax(";"))] },
    { variant: "InterfaceDeclaration", template: [zeroOrMore(slot("leadingTrivia")), zeroOrOne(attribute("export")), syntax("interface"), slot("name"), zeroOrOne(slot("typeParameters")), slot("body"), zeroOrMore(slot("trailingTrivia"))] },
    // ours, as ClassBody: the compiler holds the members on the declaration
    { variant: "InterfaceBody", template: [syntax("{"), zeroOrMore(slot("members")), syntax("}")] },
    // an interface's property: readonly and ? attributes, who may write it and whether it has to be there
    { variant: "PropertySignature", template: [zeroOrMore(slot("leadingTrivia")), zeroOrOne(attribute("readonly")), slot("name"), zeroOrOne(attribute("optional")), syntax(":"), slot("type"), zeroOrOne(syntax(";", ",")), zeroOrMore(slot("trailingTrivia"))] },
    { variant: "ClassBody", template: [syntax("{"), zeroOrMore(slot("members")), syntax("}")] },
    { variant: "Decorator", template: [syntax("@"), slot("expression")] },
    { variant: "ExportKeyword", template: [syntax("export")] },
    { variant: "ParameterList", template: [...listed("(", "items", ")")] },
    // a parameter, ? an attribute, whether it has to be given, or a default, never both
    { variant: "Parameter", template: [slot("name"), choice(group(attribute("optional"), zeroOrOne(group(syntax(":"), slot("type")))), group(zeroOrOne(group(syntax(":"), slot("type"))), zeroOrOne(group(syntax("="), slot("default")))))] },
    // every argument left gathered, never with a default, a variant of its own, under ParameterDeclaration
    { variant: "RestParameter", template: [syntax("..."), slot("name"), zeroOrOne(group(syntax(":"), slot("type")))] },
    // a constructor's parameter its access word or readonly makes a field too, the compiler's term, under
    // ParameterDeclaration
    { variant: "ParameterProperty", template: [choice(group(attribute("access"), zeroOrOne(attribute("readonly"))), attribute("readonly")), slot("name"), zeroOrOne(group(syntax(":"), slot("type"))), zeroOrOne(group(syntax("="), slot("default")))] },
    // a class's constructor, the compiler's, its access word an attribute
    { variant: "ConstructorDeclaration", template: [zeroOrOne(attribute("access")), syntax("constructor"), slot("parameters"), slot("body")] },
    // a type by its name, a reference, as a name used is; its type arguments optional
    { variant: "TypeReference", template: [slot("name"), zeroOrOne(slot("typeArguments"))] },
    { variant: "TypeArgumentList", template: [...listed("<", "items", ">")] },
    // a type parameter, the compiler's: a name declared, its constraint after extends and its default after =, each
    // optional
    { variant: "TypeParameter", template: [slot("name"), zeroOrOne(group(syntax("extends"), slot("constraint"))), zeroOrOne(group(syntax("="), slot("default")))] },
    // a declaration's type parameters, the compiler's, one at least, an optional slot after the name of whatever takes
    // them, before an arrow's parameters
    { variant: "TypeParameterList", template: [syntax("<"), slot("items"), zeroOrMore(group(syntax(","), slot("items"))), zeroOrOne(syntax(",")), syntax(">")] },
    // a value used as a type, the compiler's wrapper, as TypeReference holds its name
    { variant: "LiteralType", template: [slot("literal")] },
    { variant: "UnionType", template: [zeroOrOne(syntax("|")), slot("types"), oneOrMore(group(syntax("|"), slot("types")))] },
    // a keyword type a variant each, its word fixed, under the base KeywordType
    ...KEYWORD_TYPE.map(([text, variant]): _Variant_Description_ => ({ variant, template: [syntax(text)] })),
    // its statements, and beside them the comments that are its own: with a blank line under them, or on its {'s line
    { variant: "Block", template: [syntax("{"), zeroOrMore(choice(slot("statements"), slot("comments"))), syntax("}")] },
    // its branches by role: one if, else ifs, an else at most, last
    { variant: "ConditionalBlock", template: [zeroOrMore(slot("leadingTrivia")), slot("if"), zeroOrMore(slot("elseIf")), zeroOrOne(slot("else")), zeroOrMore(slot("trailingTrivia"))] },
    { variant: "IfBlock", template: [syntax("if"), syntax("("), slot("condition"), syntax(")"), slot("body")] },
    { variant: "ElseIfBlock", template: [syntax("else"), syntax("if"), syntax("("), slot("condition"), syntax(")"), slot("body")] },
    { variant: "ElseBlock", template: [syntax("else"), slot("body")] },
    // a chain nested to the left, each access a level, its object and one member, a unit, .name a PropertyAccess, [index]
    // an ElementAccess; a call a CallExpression round whatever it calls, access and call composing
    { variant: "AccessExpression", template: [slot("object"), slot("member")] },
    // a step into an object, a variant each: . and a name, or [ ] and an index; with ?. before, short-circuiting where the
    // object is null or undefined, a variant of its own; under PropertyMember and ElementMember, on Member
    { variant: "PropertyAccess", template: [syntax("."), slot("name")] },
    { variant: "OptionalPropertyAccess", template: [syntax("?."), slot("name")] },
    { variant: "ElementAccess", template: [syntax("["), slot("index"), syntax("]")] },
    { variant: "OptionalElementAccess", template: [syntax("?."), syntax("["), slot("index"), syntax("]")] },
    // an arrow, async an essence as a function's, the specification's two, under ArrowDefinition
    { variant: "ArrowFunction", template: [zeroOrOne(slot("typeParameters")), slot("parameters"), zeroOrOne(group(syntax(":"), slot("returnType"))), syntax("=>"), slot("body")] },
    { variant: "AsyncArrowFunction", template: [syntax("async"), zeroOrOne(slot("typeParameters")), slot("parameters"), zeroOrOne(group(syntax(":"), slot("returnType"))), syntax("=>"), slot("body")] },
    { variant: "AwaitExpression", template: [syntax("await"), slot("expression")] },
    { variant: "ConditionalExpression", template: [slot("condition"), syntax("?"), slot("whenTrue"), syntax(":"), slot("whenFalse")] },
    // ... in an array or a call; in an object, SpreadAssignment, the compiler's, as PropertyAssignment
    { variant: "SpreadElement", template: [syntax("..."), slot("expression")] },
    { variant: "SpreadAssignment", template: [syntax("..."), slot("expression")] },
    { variant: "ThisExpression", template: [syntax("this")] },
    { variant: "AsExpression", template: [slot("expression"), syntax("as"), slot("type")] },
    { variant: "ParenthesizedExpression", template: [syntax("("), slot("expression"), syntax(")")] },
    // a call round whatever it calls, and its arguments; with ?. before them, made only where what's called isn't null
    // or undefined, a variant of its own; both under Call
    { variant: "CallExpression", template: [slot("callee"), slot("arguments")] },
    { variant: "OptionalCallExpression", template: [slot("callee"), syntax("?."), slot("arguments")] },
    { variant: "NewExpression", template: [syntax("new"), slot("expression"), zeroOrOne(slot("arguments"))] },
    // each unary operator a variant, under the base UnaryExpression, sharing operand
    ...UNARY.map(([text, variant]): _Variant_Description_ => ({ variant, template: [syntax(text), slot("operand")] })),
    // ++ and -- a variant each, before the operand or after it, under PrefixUpdateExpression and PostfixUpdateExpression
    // on UpdateExpression: ++x gives the new value, x++ the old
    { variant: "PrefixPlusPlusExpression", template: [syntax("++"), slot("operand")] },
    { variant: "PrefixMinusMinusExpression", template: [syntax("--"), slot("operand")] },
    { variant: "PostfixPlusPlusExpression", template: [slot("operand"), syntax("++")] },
    { variant: "PostfixMinusMinusExpression", template: [slot("operand"), syntax("--")] },
    // storing, its target written, its value read: = straight under the base AssignmentExpression, each compound and
    // logical form a variant under its family
    { variant: "EqualsExpression", template: [slot("target"), syntax("="), slot("value")] },
    ...[...COMPOUND_ASSIGNMENT, ...LOGICAL_ASSIGNMENT].map(([text, variant]): _Variant_Description_ => ({ variant, template: [slot("target"), syntax(text), slot("value")] })),
    // a comment inside a line among the arguments the list's own, where it lies
    { variant: "ArgumentList", template: [syntax("("), zeroOrMore(slot("comments")), zeroOrOne(group(slot("items"), zeroOrMore(slot("comments")), zeroOrMore(group(syntax(","), zeroOrMore(slot("comments")), slot("items"), zeroOrMore(slot("comments")))), zeroOrOne(group(syntax(","), zeroOrMore(slot("comments")))))), syntax(")")] },
    // each binary operator a variant, its token fixed, under its family, on the base BinaryExpression, sharing left and
    // right
    ...BINARY.flatMap(([, operator$]) => operator$.map(([text, variant]): _Variant_Description_ => ({ variant, template: [slot("left"), syntax(text), slot("right")] }))),
    { variant: "ArrayLiteralExpression", template: [...listed("[", "elements", "]")] },
    // its commas its own, and the comments after them, as an argument list's
    { variant: "ObjectLiteralExpression", template: [syntax("{"), zeroOrMore(slot("comments")), zeroOrOne(group(slot("properties"), zeroOrMore(slot("comments")), zeroOrMore(group(syntax(","), zeroOrMore(slot("comments")), slot("properties"), zeroOrMore(slot("comments")))), zeroOrOne(group(syntax(","), zeroOrMore(slot("comments")))))), syntax("}")] },
    { variant: "PropertyAssignment", template: [zeroOrMore(slot("leadingTrivia")), slot("name"), syntax(":"), slot("value"), zeroOrMore(slot("trailingTrivia"))] },
    // a property's name written as a string, by its place a variant of its own, ours, its text one name, no prose
    { variant: "StringPropertyName", template: [choice(group(syntax("\""), says("NAME"), syntax("\"")), group(syntax("'"), says("NAME"), syntax("'")))] },
    // a shorthand its own variant, its one node shared by name and value: made or undone, a replace of the property
    { variant: "ShorthandPropertyAssignment", template: [shared("name", "value")] },
    { variant: "ObjectBindingPattern", template: [...listed("{", "elements", "}")] },
    { variant: "BindingElement", template: [slot("propertyName"), syntax(":"), slot("name"), zeroOrOne(group(syntax("="), slot("default")))] },
    // ours, to match ShorthandPropertyAssignment: one node shared by propertyName and name
    { variant: "ShorthandBindingElement", template: [shared("propertyName", "name"), zeroOrOne(group(syntax("="), slot("default")))] },
    { variant: "TemplateExpression", template: [syntax("`"), zeroOrMore(choice(slot("words"), slot("interpolations"), ...marks())), syntax("`")] },
    { variant: "Interpolation", template: [syntax("${"), slot("expression"), syntax("}")] },
    // // and one prose child, as a string's: one variant, on a statement or on its own, the slot holding it saying
    // which
    { variant: "SingleLineComment", template: [syntax("//"), zeroOrOne(slot("text"))] },
    { variant: "MultiLineComment", template: [syntax("/*"), zeroOrOne(slot("text")), syntax("*/")] },
    { variant: "BindingIdentifier", template: [says("NAME")] },
    { variant: "IdentifierReference", template: [says("REFERENCE")] },
    { variant: "IdentifierName", template: [says("NAME")] },
    // its quotes matched, " at both ends or ' at both, a choice of two forms, the quote not changing the meaning,
    // round one prose child, Prose, what's in it the prose description's to read
    { variant: "StringLiteral", template: [choice(group(syntax("\""), zeroOrOne(slot("text")), syntax("\"")), group(syntax("'"), zeroOrOne(slot("text")), syntax("'")))] },
    // prose in code, a string's or a comment's, as nlcst's paragraph: its sentences, and beside them what's written into
    // it that isn't language, a link
    { variant: "Prose", template: [oneOrMore(choice(slot("sentences"), slot("sources")))] },
    // a sentence, nlcst's, a mark at its end or not: its words, marks, symbols and sources, each a node
    { variant: "Sentence", template: [oneOrMore(choice(slot("words"), slot("marks"), slot("symbols"), slot("sources"), slot("escapes")))] },
    // a character written with \ and what stands for it, \n, one token: the specification's EscapeSequence, its \ with it
    { variant: "EscapeSequence", template: [syntaxPattern("\\\\(?:u\\{[0-9a-fA-F]+\\}|u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|[^ux])")] },
    // a mark, any of Unicode's punctuation, chosen: one variant, which mark it is its text
    { variant: "Punctuation", template: [syntaxPattern("\\p{P}")] },
    // a symbol, any of Unicode's symbols, + © an emoji, chosen
    { variant: "Symbol", template: [syntaxPattern("\\p{S}")] },
    // what's written into prose that isn't language, nlcst's source: a link bare, code in backticks
    { variant: "Source", template: [choice(says("LITERAL"), group(syntax("`"), oneOrMore(says("LITERAL")), syntax("`")))] },
    // true and false a variant each, the compiler's, under the base BooleanLiteral: the language's own words, the
    // meaning changed
    { variant: "TrueLiteral", template: [syntax("true")] },
    { variant: "FalseLiteral", template: [syntax("false")] },
    // null written as a value, ESTree's and Babel's; in a type, NullKeyword
    { variant: "NullLiteral", template: [syntax("null")] },
    { variant: "NumericLiteral", template: [says("LITERAL")] },
    // a word, one token, a mark inside it, Don't, read-only, its spelling
    { variant: "Word", template: [says("WORD")] }
  ],
  base$: [
    { base: "BooleanLiteral", member$: ["TrueLiteral", "FalseLiteral"], label$: [], axis$: [] },
    { base: "KeywordType", member$: [KEYWORD_TYPE[0][1], ...KEYWORD_TYPE.slice(1).map(([, variant]) => variant)], label$: [], axis$: [] },
    { base: "BinaryExpression", member$: members(BINARY.map(([family]) => family)), label$: ["left", "right"], axis$: [] },
    ...BINARY.map(([family, operator$]) => ({ base: family, member$: members(operator$.map(([, variant]) => variant)), label$: [], axis$: [] })),
    { base: "UnaryExpression", member$: members(UNARY.map(([, variant]) => variant)), label$: ["operand"], axis$: [] },
    { base: "UpdateExpression", member$: ["PrefixUpdateExpression", "PostfixUpdateExpression"], label$: ["operand"], axis$: [] },
    { base: "PrefixUpdateExpression", member$: ["PrefixPlusPlusExpression", "PrefixMinusMinusExpression"], label$: [], axis$: [] },
    { base: "PostfixUpdateExpression", member$: ["PostfixPlusPlusExpression", "PostfixMinusMinusExpression"], label$: [], axis$: [] },
    { base: "AssignmentExpression", member$: ["EqualsExpression", "CompoundAssignment", "LogicalAssignment"], label$: ["target", "value"], axis$: [] },
    { base: "CompoundAssignment", member$: members(COMPOUND_ASSIGNMENT.map(([, variant]) => variant)), label$: [], axis$: [] },
    { base: "LogicalAssignment", member$: members(LOGICAL_ASSIGNMENT.map(([, variant]) => variant)), label$: [], axis$: [] },
    { base: "Member", member$: ["PropertyMember", "ElementMember"], label$: [], axis$: [] },
    { base: "PropertyMember", member$: ["PropertyAccess", "OptionalPropertyAccess"], label$: ["name"], axis$: [] },
    { base: "ElementMember", member$: ["ElementAccess", "OptionalElementAccess"], label$: ["index"], axis$: [] },
    { base: "Call", member$: ["CallExpression", "OptionalCallExpression"], label$: ["callee", "arguments"], axis$: [] },
    { base: "Break", member$: ["BreakStatement", "LabelledBreakStatement"], label$: [], axis$: [] },
    { base: "Continue", member$: ["ContinueStatement", "LabelledContinueStatement"], label$: [], axis$: [] },
    { base: "VariableDeclaration", member$: ["LexicalDeclaration", "VarDeclaration"], label$: ["name"], axis$: [] },
    { base: "LexicalDeclaration", member$: ["ConstDeclaration", "LetDeclaration"], label$: [], axis$: [] },
    { base: "ForDeclaration", member$: ["ForConstDeclaration", "ForLetDeclaration", "ForVarDeclaration"], label$: ["name"], axis$: [] },
    { base: "HoistableDeclaration", member$: ["FunctionDeclaration", "AsyncFunctionDeclaration", "GeneratorDeclaration", "AsyncGeneratorDeclaration"], label$: ["name", "parameters", "body"], axis$: [] },
    { base: "ParameterDeclaration", member$: ["Parameter", "RestParameter", "ParameterProperty"], label$: ["name"], axis$: [] },
    // a class's members, sharing name, each taking an access word; static taken lower, by the bases whose every member
    // can be static, an abstract member never
    { base: "ClassElement", member$: ["ClassMethodDefinition", "AccessorDeclaration", "PropertyDeclaration", "MethodSignatureDefinition", "AbstractPropertyDeclaration"], label$: ["name"], axis$: ["access"] },
    { base: "ClassMethodDefinition", member$: ["ClassMethod", "AsyncClassMethod", "GeneratorClassMethod", "AsyncGeneratorClassMethod"], label$: ["parameters", "body"], axis$: ["static"] },
    { base: "AccessorDeclaration", member$: ["GetAccessorDeclaration", "SetAccessorDeclaration"], label$: ["parameters", "body"], axis$: ["static"] },
    { base: "ObjectMethodDefinition", member$: ["ObjectMethod", "AsyncObjectMethod", "GeneratorObjectMethod", "AsyncGeneratorObjectMethod"], label$: ["name", "parameters", "body"], axis$: [] },
    { base: "ArrowDefinition", member$: ["ArrowFunction", "AsyncArrowFunction"], label$: ["parameters", "body"], axis$: [] },
    { base: "ClassDefinition", member$: ["ClassDeclaration", "AbstractClassDeclaration"], label$: ["name", "body"], axis$: [] },
    { base: "MethodSignatureDefinition", member$: ["MethodSignature", "AbstractMethodSignature"], label$: ["name", "parameters", "returnType"], axis$: ["access"] },
    { base: "Literal", member$: ["PrimitiveLiteral", "CollectionLiteral"], label$: [], axis$: [] },
    { base: "PrimitiveLiteral", member$: ["NullLiteral", "BooleanLiteral", "NumericLiteral", "StringLiteral"], label$: [], axis$: [] },
    { base: "CollectionLiteral", member$: ["ArrayLiteralExpression", "ObjectLiteralExpression"], label$: [], axis$: [] },
    { base: "ForOf", member$: ["ForOfStatement", "ForAwaitOfStatement"], label$: ["declaration", "iterable", "body"], axis$: [] },
    // carried variants on bases, variants round 14: the jumps, an if's branches, the types, an object literal's
    // elements, a destructuring's and an import's two forms
    { base: "JumpStatement", member$: ["ReturnStatement", "Break", "Continue", "ThrowStatement"], label$: [], axis$: [] },
    { base: "ConditionalBranch", member$: ["IfBlock", "ElseIfBlock", "ElseBlock"], label$: ["body"], axis$: [] },
    { base: "Type", member$: ["KeywordType", "TypeReference", "LiteralType", "UnionType"], label$: [], axis$: [] },
    { base: "PropertyAssignmentDefinition", member$: ["PropertyAssignment", "ShorthandPropertyAssignment"], label$: ["name", "value"], axis$: [] },
    { base: "ObjectLiteralElement", member$: ["PropertyAssignmentDefinition", "SpreadAssignment", "ObjectMethodDefinition"], label$: [], axis$: [] },
    { base: "BindingElementDefinition", member$: ["BindingElement", "ShorthandBindingElement"], label$: ["propertyName", "name", "default"], axis$: [] },
    { base: "ImportSpecifierDefinition", member$: ["ImportSpecifier", "ShorthandImportSpecifier"], label$: ["imported", "local"], axis$: [] },
    // the statements that export, variants round 18, sharing no slot; a name exported's two forms, as an import's
    { base: "Export", member$: ["ExportDefaultExpression", "ExportDeclaration", "ReExportDeclaration", "ExportAllDeclaration"], label$: [], axis$: [] },
    { base: "ExportSpecifierDefinition", member$: ["ExportSpecifier", "ShorthandExportSpecifier"], label$: ["local", "exported"], axis$: [] }
  ],
  // export, saying a declaration can be reached from another module, an attribute of what it exports
  axis$: [
    { axis: "export", option$: ["ExportKeyword"], unwritten: { kind: "NO_OPTION" } },
    { axis: "access", option$: ["PublicKeyword", "PrivateKeyword", "ProtectedKeyword"], unwritten: { kind: "OPTION", option: "PublicKeyword" } },
    { axis: "static", option$: ["StaticKeyword"], unwritten: { kind: "NO_OPTION" } },
    { axis: "readonly", option$: ["ReadonlyKeyword"], unwritten: { kind: "NO_OPTION" } },
    { axis: "optional", option$: ["QuestionToken"], unwritten: { kind: "NO_OPTION" } },
    { axis: "definite", option$: ["ExclamationToken"], unwritten: { kind: "NO_OPTION" } },
    { axis: "override", option$: ["OverrideKeyword"], unwritten: { kind: "NO_OPTION" } }
  ],
  token$: [],
  // what names name, TypeScript trees rounds 25 to 27: the file, a block, every kind of function, an arrow, a method
  // and a for-of each a region; const and let into the nearest region, var into the nearest function of any kind or
  // the file; a function's name into the region round it, its parameters into its own, its type parameters too, as
  // types; a for-of's const the loop's; a class's name into the region round it as a value and a type, a method's
  // name a member, declaring nothing; an interface's and a type alias's name a type; an import's local names into the
  // file, as a value and a type; a name used looked up among values, filling a type reference's name among types.
  // Generators, an object's methods, accessors, other loops, catch, rounds to come
  region$: [
    { variant: "SourceFile" },
    { variant: "Block" },
    { variant: "FunctionDeclaration" },
    { variant: "AsyncFunctionDeclaration" },
    { variant: "ArrowFunction" },
    { variant: "ClassMethod" },
    { variant: "ForOfStatement" }
  ],
  declaration$: [
    { variant: "ConstDeclaration", label: "name", name$: ["BindingIdentifier"], into: { kind: "NEAREST" }, namespace$: ["VALUE"] },
    { variant: "LetDeclaration", label: "name", name$: ["BindingIdentifier"], into: { kind: "NEAREST" }, namespace$: ["VALUE"] },
    { variant: "VarDeclaration", label: "name", name$: ["BindingIdentifier"], into: { kind: "NEAREST_OF", region$: ["FunctionDeclaration", "AsyncFunctionDeclaration", "ArrowFunction", "ClassMethod", "SourceFile"] }, namespace$: ["VALUE"] },
    { variant: "FunctionDeclaration", label: "name", name$: ["BindingIdentifier"], into: { kind: "NEAREST" }, namespace$: ["VALUE"] },
    { variant: "FunctionDeclaration", label: "parameters", name$: ["BindingIdentifier"], into: { kind: "OWN" }, namespace$: ["VALUE"] },
    { variant: "ImportDeclaration", label: "imports", name$: ["BindingIdentifier"], into: { kind: "NEAREST" }, namespace$: ["VALUE", "TYPE"] },
    { variant: "ArrowFunction", label: "parameters", name$: ["BindingIdentifier"], into: { kind: "OWN" }, namespace$: ["VALUE"] },
    { variant: "AsyncFunctionDeclaration", label: "name", name$: ["BindingIdentifier"], into: { kind: "NEAREST" }, namespace$: ["VALUE"] },
    { variant: "AsyncFunctionDeclaration", label: "parameters", name$: ["BindingIdentifier"], into: { kind: "OWN" }, namespace$: ["VALUE"] },
    { variant: "ClassMethod", label: "parameters", name$: ["BindingIdentifier"], into: { kind: "OWN" }, namespace$: ["VALUE"] },
    { variant: "ForConstDeclaration", label: "name", name$: ["BindingIdentifier"], into: { kind: "NEAREST" }, namespace$: ["VALUE"] },
    { variant: "ClassDeclaration", label: "name", name$: ["BindingIdentifier"], into: { kind: "NEAREST" }, namespace$: ["VALUE", "TYPE"] },
    { variant: "InterfaceDeclaration", label: "name", name$: ["BindingIdentifier"], into: { kind: "NEAREST" }, namespace$: ["TYPE"] },
    { variant: "TypeAliasDeclaration", label: "name", name$: ["BindingIdentifier"], into: { kind: "NEAREST" }, namespace$: ["TYPE"] },
    { variant: "FunctionDeclaration", label: "typeParameters", name$: ["BindingIdentifier"], into: { kind: "OWN" }, namespace$: ["TYPE"] }
  ],
  use$: [
    { variant: "IdentifierReference", place: { kind: "ANYWHERE" }, namespace: "VALUE" },
    { variant: "IdentifierReference", place: { kind: "SLOT", variant: "TypeReference", label: "name" }, namespace: "TYPE" }
  ],
  standing$: STANDING__TYPESCRIPT
}
