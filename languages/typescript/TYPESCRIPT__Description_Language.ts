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
  omissible,
  content,
  slot,
  asTight,
  tighter,
  neverStarting,
  sameLine,
  above,
  cut,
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

// a property's name between quotes, one with no space in it and no escape
const NAME_IN_DOUBLE__Pattern = String.raw`[^\s"\\]+`
const NAME_IN_SINGLE__Pattern = String.raw`[^\s'\\]+`

// a number, the specification's: hexadecimal, octal, binary or decimal, _
// between two digits; a bigint, 10n, is another kind of value, not here yet
const NUMBER__Pattern = [
  String.raw`0[xX][\da-fA-F](?:_?[\da-fA-F])*`,
  String.raw`0[oO][0-7](?:_?[0-7])*`,
  String.raw`0[bB][01](?:_?[01])*`,
  String.raw`(?:(?:0|[1-9](?:_?\d)*)(?:\.(?:\d(?:_?\d)*)?)?|\.\d(?:_?\d)*)(?:[eE][+-]?\d(?:_?\d)*)?`
].join("|")

// a word in prose, by Unicode's rule for words, UAX #29: letters and digits
// of any script, with what combines with them, joined by _, by an
// apostrophe, straight or curly, by a full stop between two letters, and by
// a full stop or a comma between two digits. Two things more than Unicode's:
// a hyphen joins, read-only; and letters each with its full stop, e.g., U.S.,
// are a word to the last of them
const RUN__Pattern = String.raw`[\p{L}\p{N}][\p{L}\p{N}\p{M}\u200c\u200d]*`
const JOIN__Pattern = String.raw`_+|['’\-]|(?<=\p{L}\p{M}*)\.(?=\p{L})|(?<=\p{N})[.,](?=\p{N})`
const WORD__Pattern = [
  String.raw`(?:\p{L}\.){2,}(?![\p{L}\p{N}])`,
  String.raw`_*${RUN__Pattern}(?:(?:${JOIN__Pattern})${RUN__Pattern})*_*`
].join("|")

// a mark and a symbol, any of Unicode's, each whole as a reader sees it, never
// a part: with what combines with it, an emoji its colour and what's joined
// to it, 👍🏽, 👩‍🚀, a flag its two letters
const MARK__Pattern = String.raw`\p{P}\p{M}*`
const PICTURE__Pattern = String.raw`\p{Extended_Pictographic}[\p{M}\p{Emoji_Modifier}\u{e0020}-\u{e007f}]*`
const SYMBOL__Pattern = [
  String.raw`(?=\p{S})${PICTURE__Pattern}(?:\u200d${PICTURE__Pattern})*`,
  String.raw`\p{Regional_Indicator}{2}`,
  String.raw`\p{S}\p{M}*`
].join("|")

// a character written with \ and what stands for it, \n, \u00e9, its \ with
// it, where the specification's EscapeSequence is what's after it
const ESCAPE_STRING__Pattern = String.raw`\\(?:u\{[\da-fA-F]+\}|u[\da-fA-F]{4}|x[\da-fA-F]{2}|[^ux\s])`

// a link in prose, up to the mark that ends its sentence or closes round it;
// and code in backticks, \x60
const LINK__Pattern = String.raw`https?://[^\s"<>\x60]*[^\s"<>\x60?!.,:;*_~')\]]`
const CODE__Pattern = String.raw`[^\s\x60]+`

// Where a text ends, known before what's in it is read, each a pattern

// a comment's, at its line's end, or before its */; a string's, before the
// quote that ends it, one after a \ not one
const LINE__Pattern = String.raw`[^\r\n\u2028\u2029]*`
const TO_CLOSE__Pattern = String.raw`(?:[^*]|\*(?!/))*`
const TO_DOUBLE__Pattern = String.raw`(?:[^"\\\r\n]|\\[^])*`
const TO_SINGLE__Pattern = String.raw`(?:[^'\\\r\n]|\\[^])*`

// a sentence's, after the mark that ends it, whatever closes round it with
// it, where a space or the text's end follows; not after a full stop with a
// word in small letters next, e.g. this. Never a link or code alone, which
// stands beside the sentences
const SENTENCE__Pattern = [
  String.raw`(?!\s*(?:${LINK__Pattern}|\x60[^\x60]*\x60)\s*$)`,
  String.raw`(?:[^.!?…。！？]|[.!?…](?![.!?…\p{Pe}\p{Pf}"']*(?:\s|$))|\.(?=\s+\p{Ll})(?!\s+${LINK__Pattern}))*`,
  String.raw`[.!?…。！？]*[\p{Pe}\p{Pf}"']*`
].join("")

// where a ; may be left out: at a line's end, a comment after it or not, at
// the text's, or before a }
const END__Pattern = String.raw`[^\S\r\n\u2028\u2029]*(?:$|[\r\n\u2028\u2029}]|//|/\*)`

const TYPESCRIPT__Description_Language: _Description_Language_ = {
  word: NAME__Pattern,

  fragment$: [
    // Taken, round the whole of what takes them

    // the comments that are a thing's own, as TypeScript's compiler has them:
    // directly above it, or after it on the line it ends on
    {
      fragment: "Trivia",
      take$: [],
      own$: [zeroOrMore(above(slot("leadingTrivia", "Comment"))), own(), zeroOrMore(sameLine(slot("trailingTrivia", "Comment")))]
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
    // two operands, the operator between them inside; one after another, they
    // group from the left, a - b - c the - of a - b and c
    {
      fragment: "Binary",
      take$: [],
      own$: [asTight(slot("left", "Expression")), own(), tighter(slot("right", "Expression"))]
    },
    // a target written and a value read, the operator between them inside
    {
      fragment: "Assignment",
      take$: [],
      own$: [
        slot("target", "IdentifierReference", "AccessExpression", "ParenthesizedExpression"),
        own(),
        slot("value", "Expression")
      ]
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
    // a statement's end
    {
      fragment: "End",
      take$: [],
      own$: [omissible(END__Pattern, ";")]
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
    // the same, the list's own comments where they lie among what it holds:
    // what's after a comma on its line is the list's, as the comma is
    {
      fragment: "ListedCommented",
      take$: [],
      own$: [
        zeroOrMore(slot("comments", "Comment")),
        zeroOrOne(group(
          own(),
          zeroOrMore(slot("comments", "Comment")),
          zeroOrMore(group(syntax(","), zeroOrMore(slot("comments", "Comment")), own(), zeroOrMore(slot("comments", "Comment")))),
          zeroOrOne(group(syntax(","), zeroOrMore(slot("comments", "Comment"))))
        ))
      ]
    },
    // a name a variable can have
    {
      fragment: "Identifier",
      take$: [],
      own$: [content(NAME__Pattern, ...RESERVED$__Word)]
    },
    // an arrow, what it takes before it and what it does after: a block, or
    // an expression, never one starting with {, which starts a block
    {
      fragment: "Arrow",
      take$: [],
      own$: [
        fragment("Signature"),
        syntax("=>"),
        choice(slot("body", "Block"), neverStarting(slot("body", "Expression"), "{"))
      ]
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
          slot("comments", "Comment")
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
        fragment("End")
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
      own$: [syntax("export"), syntax("default"), slot("expression", "Expression"), fragment("End")]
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
        fragment("End")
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
        fragment("End")
      ]
    },
    {
      variant: "FunctionDeclaration",
      take$: ["Trivia", "Exported"],
      own$: [syntax("function"), slot("name", "BindingIdentifier"), fragment("WithBody")]
    },
    // async makes it another: it gives a promise, and may wait inside
    {
      variant: "AsyncFunctionDeclaration",
      take$: ["Exported"],
      own$: [syntax("async"), syntax("function"), slot("name", "BindingIdentifier"), fragment("WithBody")]
    },
    {
      variant: "ClassDeclaration",
      take$: ["Trivia", "Decorated", "Exported"],
      own$: [
        syntax("class"),
        slot("name", "BindingIdentifier"),
        zeroOrOne(slot("typeParameters", "TypeParameterList")),
        slot("body", "ClassBody")
      ]
    },
    // only for others to extend, never made itself
    {
      variant: "AbstractClassDeclaration",
      take$: ["Decorated", "Exported"],
      own$: [
        syntax("abstract"),
        syntax("class"),
        slot("name", "BindingIdentifier"),
        zeroOrOne(slot("typeParameters", "TypeParameterList")),
        slot("body", "ClassBody")
      ]
    },
    {
      variant: "InterfaceDeclaration",
      take$: ["Trivia", "Exported"],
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
      own$: [
        syntax("@"),
        slot("expression", "IdentifierReference", "AccessExpression", "CallExpression", "ParenthesizedExpression")
      ]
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
      take$: ["Trivia", "Decorated"],
      own$: [
        zeroOrOne(attribute("access")),
        zeroOrOne(attribute("static")),
        zeroOrOne(attribute("override")),
        slot("name", "PropertyName"),
        fragment("WithBody")
      ]
    },
    {
      variant: "PropertySignature",
      take$: ["Trivia"],
      own$: [
        zeroOrOne(attribute("readonly")),
        slot("name", "PropertyName"),
        zeroOrOne(attribute("optional")),
        fragment("Annotation"),
        omissible(END__Pattern, ";", ",")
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

    // its statements, and beside them the comments that are its own: with a
    // blank line under them, or on the line its { is on
    {
      variant: "Block",
      take$: [],
      own$: [
        syntax("{"),
        zeroOrMore(choice(slot("statements", "Statement", "Declaration"), slot("comments", "Comment"))),
        syntax("}")
      ]
    },
    {
      variant: "ReturnStatement",
      take$: ["Trivia"],
      own$: [syntax("return"), zeroOrOne(sameLine(slot("expression", "Expression"))), fragment("End")]
    },
    {
      variant: "ExpressionStatement",
      take$: ["Trivia"],
      own$: [neverStarting(slot("expression", "Expression"), "{", "function", "class"), fragment("End")]
    },
    // an if with its else ifs and its else, ours, side by side by what each
    // is: the compiler nests each else if in the one before
    {
      variant: "ConditionalBlock",
      take$: ["Trivia"],
      own$: [slot("if", "IfBlock"), zeroOrMore(slot("elseIf", "ElseIfBlock")), zeroOrOne(slot("else", "ElseBlock"))]
    },
    { variant: "IfBlock", take$: [], own$: [fragment("If")] },
    { variant: "ElseIfBlock", take$: [], own$: [syntax("else"), fragment("If")] },
    { variant: "ElseBlock", take$: [], own$: [syntax("else"), neverStarting(slot("body", "Statement"), "if")] },

    // Expressions

    // a chain nested to the left, each access an object and one step into it
    { variant: "AccessExpression", take$: [], own$: [asTight(slot("object", "Expression")), slot("member", "PropertyAccess")] },
    { variant: "PropertyAccess", take$: [], own$: [syntax("."), slot("name", "IdentifierName")] },
    { variant: "CallExpression", take$: [], own$: [asTight(slot("callee", "Expression")), slot("arguments", "ArgumentList")] },
    {
      variant: "ArgumentList",
      take$: [],
      own$: [syntax("("), fragment("ListedCommented", slot("items", "Expression", "SpreadElement")), syntax(")")]
    },
    { variant: "SpreadElement", take$: [], own$: [syntax("..."), slot("expression", "Expression")] },
    {
      variant: "ConditionalExpression",
      take$: [],
      own$: [
        tighter(slot("condition", "Expression")),
        syntax("?"),
        slot("whenTrue", "Expression"),
        syntax(":"),
        slot("whenFalse", "Expression")
      ]
    },
    { variant: "ParenthesizedExpression", take$: [], own$: [syntax("("), slot("expression", "Expression"), syntax(")")] },
    { variant: "ArrowFunction", take$: [], own$: [fragment("Arrow")] },
    { variant: "AsyncArrowFunction", take$: [], own$: [syntax("async"), fragment("Arrow")] },
    // each operator its own variant, named by its token, its operands from
    // its base, BinaryExpression
    { variant: "AsteriskExpression", take$: [], own$: [syntax("*")] },
    { variant: "SlashExpression", take$: [], own$: [syntax("/")] },
    { variant: "PlusExpression", take$: [], own$: [syntax("+")] },
    { variant: "MinusExpression", take$: [], own$: [syntax("-")] },
    { variant: "EqualsEqualsEqualsExpression", take$: [], own$: [syntax("===")] },
    { variant: "ExclamationEqualsEqualsExpression", take$: [], own$: [syntax("!==")] },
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
      own$: [syntax("{"), fragment("ListedCommented", slot("properties", "PropertyAssignment")), syntax("}")]
    },
    {
      variant: "PropertyAssignment",
      take$: ["Trivia"],
      own$: [slot("name", "PropertyName"), syntax(":"), slot("value", "Expression")]
    },

    // Names, by what each does: declares, refers, or names a member, which
    // may be any word, a reserved one too

    { variant: "BindingIdentifier", take$: [], own$: [fragment("Identifier")] },
    { variant: "IdentifierReference", take$: [], own$: [fragment("Identifier")] },
    { variant: "IdentifierName", take$: [], own$: [content(NAME__Pattern)] },
    // a property's name written as a string, "content-type": a string by how
    // it's written, a name by its place, so ours, its text one name, no prose
    {
      variant: "StringPropertyName",
      take$: [],
      own$: [
        choice(
          group(syntax("\""), content(NAME_IN_DOUBLE__Pattern), syntax("\"")),
          group(syntax("'"), content(NAME_IN_SINGLE__Pattern), syntax("'"))
        )
      ]
    },

    // Literals

    { variant: "NumericLiteral", take$: [], own$: [content(NUMBER__Pattern)] },
    { variant: "TrueLiteral", take$: [], own$: [syntax("true")] },
    { variant: "FalseLiteral", take$: [], own$: [syntax("false")] },
    { variant: "NullLiteral", take$: [], own$: [syntax("null")] },
    // the same quote at both ends, so a choice of two forms, not two chosen
    // tokens
    {
      variant: "StringLiteral",
      take$: [],
      own$: [
        choice(
          group(syntax("\""), zeroOrOne(cut(TO_DOUBLE__Pattern, slot("text", "Prose"))), syntax("\"")),
          group(syntax("'"), zeroOrOne(cut(TO_SINGLE__Pattern, slot("text", "Prose"))), syntax("'"))
        )
      ]
    },

    // Comments, and the prose in them and in strings

    { variant: "SingleLineComment", take$: [], own$: [syntax("//"), zeroOrOne(cut(LINE__Pattern, slot("text", "Prose")))] },
    { variant: "MultiLineComment", take$: [], own$: [syntax("/*"), zeroOrOne(cut(TO_CLOSE__Pattern, slot("text", "Prose"))), syntax("*/")] },
    // its sentences, and beside them what's written in it that isn't
    // language, a link
    { variant: "Prose", take$: [], own$: [oneOrMore(choice(cut(SENTENCE__Pattern, slot("sentences", "Sentence")), slot("sources", "Source")))] },
    // a mark at its end or not
    {
      variant: "Sentence",
      take$: [],
      own$: [
        oneOrMore(choice(
          slot("words", "Word"),
          slot("marks", "Punctuation"),
          slot("symbols", "Symbol"),
          slot("sources", "Source"),
          slot("escapes", "EscapeSequence")
        ))
      ]
    },
    // a mark inside a word, Don't, read-only, config.json, is the word's
    // spelling
    { variant: "Word", take$: [], own$: [content(WORD__Pattern)] },
    // any mark of Unicode's, and any symbol, + © an emoji: which one it is,
    // its text
    { variant: "Punctuation", take$: [], own$: [syntaxPattern(MARK__Pattern)] },
    { variant: "Symbol", take$: [], own$: [syntaxPattern(SYMBOL__Pattern)] },
    { variant: "EscapeSequence", take$: [], own$: [syntaxPattern(ESCAPE_STRING__Pattern)] },
    // a link on its own, or code in backticks, a token each side of a space
    {
      variant: "Source",
      take$: [],
      own$: [choice(content(LINK__Pattern), group(syntax("`"), oneOrMore(content(CODE__Pattern)), syntax("`")))]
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
        "TrueLiteral",
        "FalseLiteral",
        "NullLiteral",
        "ArrayLiteralExpression",
        "ObjectLiteralExpression",
        "ParenthesizedExpression",
        "AccessExpression",
        "CallExpression",
        "ConditionalExpression",
        "ArrowFunction",
        "AsyncArrowFunction",
        "BinaryExpression",
        "AssignmentExpression"
      ],
      take$: []
    },
    {
      base: "BinaryExpression",
      member$: [
        "AsteriskExpression",
        "SlashExpression",
        "PlusExpression",
        "MinusExpression",
        "EqualsEqualsEqualsExpression",
        "ExclamationEqualsEqualsExpression",
        "AmpersandAmpersandExpression"
      ],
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
        "AsyncFunctionDeclaration",
        "ClassDeclaration",
        "AbstractClassDeclaration",
        "InterfaceDeclaration"
      ],
      take$: []
    },
    { base: "Type", member$: ["NumberKeyword", "StringKeyword"], take$: [] },
    { base: "Comment", member$: ["SingleLineComment", "MultiLineComment"], take$: [] },
    // the specification's: what a property, a method or a member is named by
    { base: "PropertyName", member$: ["IdentifierName", "StringPropertyName"], take$: [] }
  ],

  // the specification's order, its grammar's levels
  order$: [
    {
      base: "Expression",
      level$: [
        ["AccessExpression", "CallExpression"],
        ["AsteriskExpression", "SlashExpression"],
        ["PlusExpression", "MinusExpression"],
        ["EqualsEqualsEqualsExpression", "ExclamationEqualsEqualsExpression"],
        ["AmpersandAmpersandExpression"],
        ["ConditionalExpression"],
        ["AssignmentExpression", "ArrowFunction", "AsyncArrowFunction"]
      ]
    }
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
