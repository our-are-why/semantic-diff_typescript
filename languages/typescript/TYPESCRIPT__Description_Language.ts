// TypeScript's description, in the terms of tree/Description.ts, reading
// JavaScript too: the variants the settled structural cases use, the words
// of their attributes, and the variants only their slots need. Others come
// in as cases need them.
//
// - A variant's named as the compiler, the specification or ESTree names it
//   where one of them has the same thing, and by us where none does.
// - What may fill a slot is the specification's to say, and for a type the
//   compiler's, as far as the variants here go: what else may, a method in
//   an object, comes in with its variant.
// - A base is here only where it takes a fragment for its members or a slot
//   may be filled by any of them; others wait until something reads them.

import { type _Description_Language_ } from "../../tree/Description.ts"
import {
  syntax,
  syntaxPattern,
  content,
  slot,
  shared,
  attribute,
  group,
  choice,
  fragment,
  own,
  zeroOrOne,
  zeroOrMore,
  oneOrMore
} from "../../tree/templates.ts"

export { TYPESCRIPT__Description_Language }

// What the writer's tokens may be, each a pattern

// a name, the specification's IdentifierName: a letter of any script, $ or
// _, then digits and combining marks too, any of them written as an escape
const ESCAPE__Pattern = String.raw`\\u(?:[\da-fA-F]{4}|\{[\da-fA-F]+\})`
const NAME__Pattern = String.raw`(?:[$_\p{ID_Start}]|${ESCAPE__Pattern})(?:[$\u200c\u200d\p{ID_Continue}]|${ESCAPE__Pattern})*`

// the words no variable can be named, anywhere, the specification's; those
// it reserves only in places, await, yield, let, static, aren't here: where
// they are is for the rules no template says
const RESERVED$__Word = [
  "break", "case", "catch", "class", "const", "continue", "debugger", "default", "delete", "do", "else", "enum",
  "export", "extends", "false", "finally", "for", "function", "if", "import", "in", "instanceof", "new", "null",
  "return", "super", "switch", "this", "throw", "true", "try", "typeof", "var", "void", "while", "with"
]

// a number, the specification's: hexadecimal, octal, binary or decimal, _
// between two digits; a bigint, 10n, is another kind of value, not here yet
const NUMBER__Pattern = [
  String.raw`0[xX][\da-fA-F](?:_?[\da-fA-F])*`,
  String.raw`0[oO][0-7](?:_?[0-7])*`,
  String.raw`0[bB][01](?:_?[01])*`,
  String.raw`(?:(?:0|[1-9](?:_?\d)*)(?:\.(?:\d(?:_?\d)*)?)?|\.\d(?:_?\d)*)(?:[eE][+-]?\d(?:_?\d)*)?`
].join("|")

// a word in prose: letters and digits of any script, with the marks that
// combine with them, joined inside by an apostrophe, straight or curly, or a
// hyphen
const WORD__Pattern = String.raw`[\p{L}\p{N}][\p{L}\p{N}\p{M}]*(?:['’\-][\p{L}\p{N}][\p{L}\p{N}\p{M}]*)*`

// a link in prose, up to the mark that ends its sentence or closes round it;
// and code in backticks, \x60
const LINK__Pattern = String.raw`https?://[^\s"<>\x60]*[^\s"<>\x60?!.,:;*_~')\]]`
const CODE__Pattern = String.raw`[^\s\x60]+`

const TYPESCRIPT__Description_Language: _Description_Language_ = {
  fragment$: [
    // Taken, round the whole of what takes them

    // the comments held by a statement, before it and after it
    {
      fragment: "Trivia",
      take$: [],
      own$: [zeroOrMore(slot("leadingTrivia", "SingleLineComment")), own(), zeroOrMore(slot("trailingTrivia", "SingleLineComment"))]
    },
    // a class's or a member's decorators, before everything else of it, a
    // class's export too
    {
      fragment: "Decorated",
      take$: [],
      own$: [zeroOrMore(slot("decorators", "Decorator")), own()]
    },
    // a declaration another module can reach, export an attribute of it
    {
      fragment: "Exported",
      take$: [],
      own$: [zeroOrOne(attribute("export")), own()]
    },
    // two operands, the operator between them inside
    {
      fragment: "Binary",
      take$: [],
      own$: [slot("left", "Expression"), own(), slot("right", "Expression")]
    },
    // a target written and a value read, the operator between them inside
    {
      fragment: "Assignment",
      take$: [],
      own$: [slot("target", "IdentifierReference", "AccessExpression"), own(), slot("value", "Expression")]
    },

    // Placed, where they come

    // a name's type
    {
      fragment: "Annotation",
      take$: [],
      own$: [syntax(":"), slot("type", "Type")]
    },
    // a declared name's first value, the specification's term, its = included
    {
      fragment: "Initializer",
      take$: [],
      own$: [syntax("="), slot("value", "Expression")]
    },
    // what a function takes and gives back
    {
      fragment: "Signature",
      take$: [],
      own$: [
        zeroOrOne(slot("typeParameters", "TypeParameterList")),
        slot("parameters", "ParameterList"),
        zeroOrOne(group(syntax(":"), slot("returnType", "Type")))
      ]
    },
    {
      fragment: "WithBody",
      take$: [],
      own$: [fragment("Signature"), slot("body", "Block")]
    },
    // what's inside, once or more, a comma between each two and one after the
    // last allowed: whatever a list holds, its brackets round it
    {
      fragment: "Listed",
      take$: [],
      own$: [own(), zeroOrMore(group(syntax(","), own())), zeroOrOne(syntax(","))]
    },
    // a name a variable can have
    {
      fragment: "Identifier",
      take$: [],
      own$: [content(NAME__Pattern, ...RESERVED$__Word)]
    },
    // a condition and what it decides, a branch's, on its own or after else
    {
      fragment: "If",
      take$: [],
      own$: [syntax("if"), syntax("("), slot("condition", "Expression"), syntax(")"), slot("body", "Statement")]
    }
  ],

  variant$: [
    {
      variant: "SourceFile",
      take$: [],
      own$: [
        zeroOrMore(choice(
          slot("statements", "Statement", "Declaration", "ImportDeclaration", "ExportDefaultExpression"),
          slot("comments", "SingleLineComment")
        ))
      ]
    },

    // Imports and exports

    // a default import, then named imports after a comma, or either alone
    {
      variant: "ImportDeclaration",
      take$: [],
      own$: [
        syntax("import"),
        choice(
          group(slot("default", "ImportDefaultSpecifier"), zeroOrOne(group(syntax(","), slot("imports", "NamedImports")))),
          slot("imports", "NamedImports")
        ),
        syntax("from"),
        slot("module", "StringLiteral"),
        zeroOrOne(syntax(";"))
      ]
    },
    // the default's name, declared here
    { variant: "ImportDefaultSpecifier", take$: [], own$: [slot("local", "BindingIdentifier")] },
    {
      variant: "NamedImports",
      take$: [],
      own$: [syntax("{"), zeroOrOne(fragment("Listed", slot("items", "ShorthandImportSpecifier"))), syntax("}")]
    },
    // the module's name for it and the name declared here, written once
    { variant: "ShorthandImportSpecifier", take$: [], own$: [shared(["imported", "local"], "BindingIdentifier")] },
    {
      variant: "ExportDefaultExpression",
      take$: [],
      own$: [syntax("export"), syntax("default"), slot("expression", "Expression"), zeroOrOne(syntax(";"))]
    },

    // Declarations

    // a const's value required, it never being assigned again; a let's not
    {
      variant: "ConstDeclaration",
      take$: ["Trivia", "Exported"],
      own$: [
        syntax("const"),
        slot("name", "BindingIdentifier"),
        zeroOrOne(fragment("Annotation")),
        fragment("Initializer"),
        zeroOrOne(syntax(";"))
      ]
    },
    {
      variant: "LetDeclaration",
      take$: ["Trivia", "Exported"],
      own$: [
        syntax("let"),
        slot("name", "BindingIdentifier"),
        zeroOrOne(fragment("Annotation")),
        zeroOrOne(fragment("Initializer")),
        zeroOrOne(syntax(";"))
      ]
    },
    {
      variant: "FunctionDeclaration",
      take$: ["Exported"],
      own$: [syntax("function"), slot("name", "BindingIdentifier"), fragment("WithBody")]
    },
    {
      variant: "ClassDeclaration",
      take$: ["Decorated", "Exported"],
      own$: [
        syntax("class"),
        slot("name", "BindingIdentifier"),
        zeroOrOne(slot("typeParameters", "TypeParameterList")),
        slot("body", "ClassBody")
      ]
    },
    {
      variant: "InterfaceDeclaration",
      take$: ["Exported"],
      own$: [
        syntax("interface"),
        slot("name", "BindingIdentifier"),
        zeroOrOne(slot("typeParameters", "TypeParameterList")),
        slot("body", "InterfaceBody")
      ]
    },
    {
      variant: "Decorator",
      take$: [],
      own$: [syntax("@"), slot("expression", "IdentifierReference", "AccessExpression", "CallExpression")]
    },
    // a declaration's type parameters, one at least
    {
      variant: "TypeParameterList",
      take$: [],
      own$: [syntax("<"), fragment("Listed", slot("items", "TypeParameter")), syntax(">")]
    },
    // a name declared, what it has to extend, and what it is where none's
    // given
    {
      variant: "TypeParameter",
      take$: [],
      own$: [
        slot("name", "BindingIdentifier"),
        zeroOrOne(group(syntax("extends"), slot("constraint", "Type"))),
        zeroOrOne(group(syntax("="), slot("default", "Type")))
      ]
    },

    // The insides of a class, an interface and a function's parentheses

    // both bodies ours: the compiler holds the members on the declaration
    { variant: "ClassBody", take$: [], own$: [syntax("{"), zeroOrMore(slot("members", "ClassMethod")), syntax("}")] },
    { variant: "InterfaceBody", take$: [], own$: [syntax("{"), zeroOrMore(slot("members", "PropertySignature")), syntax("}")] },
    {
      variant: "ClassMethod",
      take$: ["Decorated"],
      own$: [
        zeroOrOne(attribute("access")),
        zeroOrOne(attribute("static")),
        zeroOrOne(attribute("override")),
        slot("name", "IdentifierName"),
        fragment("WithBody")
      ]
    },
    {
      variant: "PropertySignature",
      take$: [],
      own$: [
        zeroOrOne(attribute("readonly")),
        slot("name", "IdentifierName"),
        zeroOrOne(attribute("optional")),
        fragment("Annotation"),
        zeroOrOne(syntax(";", ","))
      ]
    },
    {
      variant: "ParameterList",
      take$: [],
      own$: [syntax("("), zeroOrOne(fragment("Listed", slot("items", "Parameter"))), syntax(")")]
    },
    // ? or a default, never both; its default a slot of its own, not
    // Initializer's value: it's used only where the caller gives none
    {
      variant: "Parameter",
      take$: [],
      own$: [
        slot("name", "BindingIdentifier"),
        choice(
          group(attribute("optional"), zeroOrOne(fragment("Annotation"))),
          group(zeroOrOne(fragment("Annotation")), zeroOrOne(group(syntax("="), slot("default", "Expression"))))
        )
      ]
    },

    // The words of attributes, each an axis's option

    { variant: "ExportKeyword", take$: [], own$: [syntax("export")] },
    { variant: "PublicKeyword", take$: [], own$: [syntax("public")] },
    { variant: "PrivateKeyword", take$: [], own$: [syntax("private")] },
    { variant: "ProtectedKeyword", take$: [], own$: [syntax("protected")] },
    { variant: "StaticKeyword", take$: [], own$: [syntax("static")] },
    { variant: "OverrideKeyword", take$: [], own$: [syntax("override")] },
    { variant: "ReadonlyKeyword", take$: [], own$: [syntax("readonly")] },
    { variant: "QuestionToken", take$: [], own$: [syntax("?")] },

    // Types

    { variant: "NumberKeyword", take$: [], own$: [syntax("number")] },
    { variant: "StringKeyword", take$: [], own$: [syntax("string")] },

    // Statements

    {
      variant: "Block",
      take$: [],
      own$: [syntax("{"), zeroOrMore(slot("statements", "Statement", "Declaration")), syntax("}")]
    },
    {
      variant: "ReturnStatement",
      take$: ["Trivia"],
      own$: [syntax("return"), zeroOrOne(slot("expression", "Expression")), zeroOrOne(syntax(";"))]
    },
    { variant: "ExpressionStatement", take$: ["Trivia"], own$: [slot("expression", "Expression"), zeroOrOne(syntax(";"))] },
    // an if with its else ifs and its else, ours, side by side by what each
    // is: the compiler nests each else if in the one before
    {
      variant: "ConditionalBlock",
      take$: [],
      own$: [slot("if", "IfBlock"), zeroOrMore(slot("elseIf", "ElseIfBlock")), zeroOrOne(slot("else", "ElseBlock"))]
    },
    { variant: "IfBlock", take$: [], own$: [fragment("If")] },
    { variant: "ElseIfBlock", take$: [], own$: [syntax("else"), fragment("If")] },
    { variant: "ElseBlock", take$: [], own$: [syntax("else"), slot("body", "Statement")] },

    // Expressions

    // a chain nested to the left, each access an object and one step into it
    { variant: "AccessExpression", take$: [], own$: [slot("object", "Expression"), slot("member", "PropertyAccess")] },
    { variant: "PropertyAccess", take$: [], own$: [syntax("."), slot("name", "IdentifierName")] },
    { variant: "CallExpression", take$: [], own$: [slot("callee", "Expression"), slot("arguments", "ArgumentList")] },
    {
      variant: "ArgumentList",
      take$: [],
      own$: [syntax("("), zeroOrOne(fragment("Listed", slot("items", "Expression", "SpreadElement"))), syntax(")")]
    },
    { variant: "SpreadElement", take$: [], own$: [syntax("..."), slot("expression", "Expression")] },
    {
      variant: "ConditionalExpression",
      take$: [],
      own$: [slot("condition", "Expression"), syntax("?"), slot("whenTrue", "Expression"), syntax(":"), slot("whenFalse", "Expression")]
    },
    // each operator its own variant, named by its token, its operands from
    // its base, BinaryExpression
    { variant: "AsteriskExpression", take$: [], own$: [syntax("*")] },
    { variant: "SlashExpression", take$: [], own$: [syntax("/")] },
    { variant: "PlusExpression", take$: [], own$: [syntax("+")] },
    { variant: "AmpersandAmpersandExpression", take$: [], own$: [syntax("&&")] },
    // the same, its target and value from AssignmentExpression
    { variant: "EqualsExpression", take$: [], own$: [syntax("=")] },
    { variant: "PlusEqualsExpression", take$: [], own$: [syntax("+=")] },
    {
      variant: "ArrayLiteralExpression",
      take$: [],
      own$: [syntax("["), zeroOrOne(fragment("Listed", slot("elements", "Expression", "SpreadElement"))), syntax("]")]
    },
    {
      variant: "ObjectLiteralExpression",
      take$: [],
      own$: [syntax("{"), zeroOrOne(fragment("Listed", slot("properties", "PropertyAssignment"))), syntax("}")]
    },
    {
      variant: "PropertyAssignment",
      take$: [],
      own$: [slot("name", "IdentifierName"), syntax(":"), slot("value", "Expression")]
    },

    // Names, by what each does: declares, refers, or names a member, which
    // may be any word, a reserved one too

    { variant: "BindingIdentifier", take$: [], own$: [fragment("Identifier")] },
    { variant: "IdentifierReference", take$: [], own$: [fragment("Identifier")] },
    { variant: "IdentifierName", take$: [], own$: [content(NAME__Pattern)] },

    // Literals

    { variant: "NumericLiteral", take$: [], own$: [content(NUMBER__Pattern)] },
    { variant: "NullLiteral", take$: [], own$: [syntax("null")] },
    // the same quote at both ends, so a choice of two forms, not two chosen
    // tokens
    {
      variant: "StringLiteral",
      take$: [],
      own$: [
        choice(
          group(syntax("\""), zeroOrOne(slot("text", "Prose")), syntax("\"")),
          group(syntax("'"), zeroOrOne(slot("text", "Prose")), syntax("'"))
        )
      ]
    },

    // Comments, and the prose in them and in strings

    { variant: "SingleLineComment", take$: [], own$: [syntax("//"), zeroOrOne(slot("text", "Prose"))] },
    // its sentences, and beside them what's written in it that isn't
    // language, a link
    { variant: "Prose", take$: [], own$: [oneOrMore(choice(slot("sentences", "Sentence"), slot("sources", "Source")))] },
    // a mark at its end or not
    {
      variant: "Sentence",
      take$: [],
      own$: [oneOrMore(choice(slot("words", "Word"), slot("marks", "Punctuation"), slot("symbols", "Symbol"), slot("sources", "Source")))]
    },
    // a mark inside a word, Don't, read-only, is the word's spelling
    { variant: "Word", take$: [], own$: [content(WORD__Pattern)] },
    // any mark of Unicode's, and any symbol, + © an emoji: which one it is,
    // its text
    { variant: "Punctuation", take$: [], own$: [syntaxPattern("\\p{P}")] },
    { variant: "Symbol", take$: [], own$: [syntaxPattern("\\p{S}")] },
    // a link on its own, or code in backticks
    {
      variant: "Source",
      take$: [],
      own$: [choice(content(LINK__Pattern), group(syntax("`"), content(CODE__Pattern), syntax("`")))]
    }
  ],

  base$: [
    // what gives a value, or could
    {
      base: "Expression",
      member$: [
        "IdentifierReference",
        "NumericLiteral",
        "StringLiteral",
        "NullLiteral",
        "ArrayLiteralExpression",
        "ObjectLiteralExpression",
        "AccessExpression",
        "CallExpression",
        "ConditionalExpression",
        "BinaryExpression",
        "AssignmentExpression"
      ],
      take$: []
    },
    {
      base: "BinaryExpression",
      member$: ["AsteriskExpression", "SlashExpression", "PlusExpression", "AmpersandAmpersandExpression"],
      take$: ["Binary"]
    },
    {
      base: "AssignmentExpression",
      member$: ["EqualsExpression", "PlusEqualsExpression"],
      take$: ["Assignment"]
    },
    // the specification's two, which a block holds either of, a branch's
    // body only a statement
    {
      base: "Statement",
      member$: ["Block", "ExpressionStatement", "ReturnStatement", "ConditionalBlock"],
      take$: []
    },
    {
      base: "Declaration",
      member$: [
        "ConstDeclaration",
        "LetDeclaration",
        "FunctionDeclaration",
        "ClassDeclaration",
        "InterfaceDeclaration"
      ],
      take$: []
    },
    { base: "Type", member$: ["NumberKeyword", "StringKeyword"], take$: [] }
  ],

  axis$: [
    { axis: "export", option$: ["ExportKeyword"], unwritten: { kind: "NO_OPTION" } },
    {
      axis: "access",
      option$: ["PublicKeyword", "PrivateKeyword", "ProtectedKeyword"],
      unwritten: { kind: "OPTION", option: "PublicKeyword" }
    },
    { axis: "static", option$: ["StaticKeyword"], unwritten: { kind: "NO_OPTION" } },
    { axis: "override", option$: ["OverrideKeyword"], unwritten: { kind: "NO_OPTION" } },
    { axis: "readonly", option$: ["ReadonlyKeyword"], unwritten: { kind: "NO_OPTION" } },
    { axis: "optional", option$: ["QuestionToken"], unwritten: { kind: "NO_OPTION" } }
  ]
}
