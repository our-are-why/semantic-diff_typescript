// TypeScript's description, in the terms of tree/Description.ts, reading
// JavaScript too: the variants the settled structural cases use, and the
// words of their attributes. Others come in as cases need them.
//
// - A variant's named as the compiler, the specification or ESTree names it
//   where one of them has the same thing, and by us where none does.
// - A base is here only where it takes a fragment for its members; one that
//   would only group them waits until something reads it.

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

const TYPESCRIPT__Description_Language: _Description_Language_ = {
  fragment$: [
    // Taken, wrapping their taker

    // the comments held by a statement, before it and after it
    {
      fragment: "Trivia",
      take$: [],
      own$: [zeroOrMore(slot("leadingTrivia")), own(), zeroOrMore(slot("trailingTrivia"))]
    },
    // a class's or a member's decorators, before everything else of it, a
    // class's export too
    {
      fragment: "Decorated",
      take$: [],
      own$: [zeroOrMore(slot("decorators")), own()]
    },
    // a declaration another module can reach, export an attribute of it
    {
      fragment: "Exported",
      take$: [],
      own$: [zeroOrOne(attribute("export")), own()]
    },
    // two operands, the operator between them its taker's
    {
      fragment: "Binary",
      take$: [],
      own$: [slot("left"), own(), slot("right")]
    },
    // a target written and a value read, the operator between them its
    // taker's
    {
      fragment: "Assignment",
      take$: [],
      own$: [slot("target"), own(), slot("value")]
    },

    // Placed, by name

    // a name's type
    {
      fragment: "Annotation",
      take$: [],
      own$: [syntax(":"), slot("type")]
    },
    // a declared name's first value, the specification's term, its = included
    {
      fragment: "Initializer",
      take$: [],
      own$: [syntax("="), slot("value")]
    },
    // what a function takes and gives back
    {
      fragment: "Signature",
      take$: [],
      own$: [
        zeroOrOne(slot("typeParameters")),
        slot("parameters"),
        zeroOrOne(group(syntax(":"), slot("returnType")))
      ]
    },
    {
      fragment: "WithBody",
      take$: [],
      own$: [fragment("Signature"), slot("body")]
    },
    // a type declared with a body, after its keyword: a class, an interface
    {
      fragment: "NamedBody",
      take$: [],
      own$: [slot("name"), zeroOrOne(slot("typeParameters")), slot("body")]
    },
    // a list's items, none or more, a comma between each two and one after
    // the last allowed; the brackets round them whoever's placing it
    {
      fragment: "Items",
      take$: [],
      own$: [
        zeroOrOne(group(
          slot("items"),
          zeroOrMore(group(syntax(","), slot("items"))),
          zeroOrOne(syntax(","))
        ))
      ]
    },
    // a class's or an interface's members, its braces included
    {
      fragment: "Members",
      take$: [],
      own$: [syntax("{"), zeroOrMore(slot("members")), syntax("}")]
    }
  ],

  variant$: [
    { variant: "SourceFile", take$: [], own$: [zeroOrMore(choice(slot("statements"), slot("comments")))] },

    // Imports and exports

    // a default import, then named imports after a comma, or either alone
    {
      variant: "ImportDeclaration",
      take$: [],
      own$: [
        syntax("import"),
        choice(
          group(slot("default"), zeroOrOne(group(syntax(","), slot("imports")))),
          slot("imports")
        ),
        syntax("from"),
        slot("module"),
        zeroOrOne(syntax(";"))
      ]
    },
    { variant: "NamedImports", take$: [], own$: [syntax("{"), fragment("Items"), syntax("}")] },
    // the module's name for it and the name declared here, written once
    { variant: "ShorthandImportSpecifier", take$: [], own$: [shared("imported", "local")] },
    {
      variant: "ExportDefaultExpression",
      take$: [],
      own$: [syntax("export"), syntax("default"), slot("expression"), zeroOrOne(syntax(";"))]
    },

    // Declarations

    // a const's value required, it never being assigned again; a let's not
    {
      variant: "ConstDeclaration",
      take$: ["Trivia", "Exported"],
      own$: [
        syntax("const"),
        slot("name"),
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
        slot("name"),
        zeroOrOne(fragment("Annotation")),
        zeroOrOne(fragment("Initializer")),
        zeroOrOne(syntax(";"))
      ]
    },
    {
      variant: "FunctionDeclaration",
      take$: ["Exported"],
      own$: [syntax("function"), slot("name"), fragment("WithBody")]
    },
    {
      variant: "ClassDeclaration",
      take$: ["Decorated", "Exported"],
      own$: [syntax("class"), fragment("NamedBody")]
    },
    {
      variant: "InterfaceDeclaration",
      take$: ["Exported"],
      own$: [syntax("interface"), fragment("NamedBody")]
    },

    // The insides of a class, an interface and a function's parentheses

    // both bodies ours: the compiler holds the members on the declaration
    { variant: "ClassBody", take$: [], own$: [fragment("Members")] },
    { variant: "InterfaceBody", take$: [], own$: [fragment("Members")] },
    {
      variant: "ClassMethod",
      take$: ["Decorated"],
      own$: [
        zeroOrOne(attribute("access")),
        zeroOrOne(attribute("static")),
        zeroOrOne(attribute("override")),
        slot("name"),
        fragment("WithBody")
      ]
    },
    {
      variant: "PropertySignature",
      take$: [],
      own$: [
        zeroOrOne(attribute("readonly")),
        slot("name"),
        zeroOrOne(attribute("optional")),
        fragment("Annotation"),
        zeroOrOne(syntax(";", ","))
      ]
    },
    { variant: "ParameterList", take$: [], own$: [syntax("("), fragment("Items"), syntax(")")] },
    // ? or a default, never both; its default a slot of its own, not
    // Initializer's value: it's used only where the caller gives none
    {
      variant: "Parameter",
      take$: [],
      own$: [
        slot("name"),
        choice(
          group(attribute("optional"), zeroOrOne(fragment("Annotation"))),
          group(zeroOrOne(fragment("Annotation")), zeroOrOne(group(syntax("="), slot("default"))))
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

    { variant: "Block", take$: [], own$: [syntax("{"), zeroOrMore(slot("statements")), syntax("}")] },
    {
      variant: "ReturnStatement",
      take$: ["Trivia"],
      own$: [syntax("return"), zeroOrOne(slot("expression")), zeroOrOne(syntax(";"))]
    },
    { variant: "ExpressionStatement", take$: ["Trivia"], own$: [slot("expression"), zeroOrOne(syntax(";"))] },
    // an if with its else ifs and its else, ours, side by side by what each
    // is: the compiler nests each else if in the one before
    {
      variant: "ConditionalBlock",
      take$: [],
      own$: [slot("if"), zeroOrMore(slot("elseIf")), zeroOrOne(slot("else"))]
    },
    {
      variant: "IfBlock",
      take$: [],
      own$: [syntax("if"), syntax("("), slot("condition"), syntax(")"), slot("body")]
    },

    // Expressions

    // a chain nested to the left, each access an object and one step into it
    { variant: "AccessExpression", take$: [], own$: [slot("object"), slot("member")] },
    { variant: "PropertyAccess", take$: [], own$: [syntax("."), slot("name")] },
    { variant: "CallExpression", take$: [], own$: [slot("callee"), slot("arguments")] },
    { variant: "ArgumentList", take$: [], own$: [syntax("("), fragment("Items"), syntax(")")] },
    { variant: "SpreadElement", take$: [], own$: [syntax("..."), slot("expression")] },
    {
      variant: "ConditionalExpression",
      take$: [],
      own$: [slot("condition"), syntax("?"), slot("whenTrue"), syntax(":"), slot("whenFalse")]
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
    // both lists as Items has them, but for their labels, elements and
    // properties, so each written out
    {
      variant: "ArrayLiteralExpression",
      take$: [],
      own$: [
        syntax("["),
        zeroOrOne(group(
          slot("elements"),
          zeroOrMore(group(syntax(","), slot("elements"))),
          zeroOrOne(syntax(","))
        )),
        syntax("]")
      ]
    },
    {
      variant: "ObjectLiteralExpression",
      take$: [],
      own$: [
        syntax("{"),
        zeroOrOne(group(
          slot("properties"),
          zeroOrMore(group(syntax(","), slot("properties"))),
          zeroOrOne(syntax(","))
        )),
        syntax("}")
      ]
    },
    { variant: "PropertyAssignment", take$: [], own$: [slot("name"), syntax(":"), slot("value")] },

    // Names, by what each does: declares, refers to what's declared, or
    // names a member

    { variant: "BindingIdentifier", take$: [], own$: [content()] },
    { variant: "IdentifierReference", take$: [], own$: [content()] },
    { variant: "IdentifierName", take$: [], own$: [content()] },

    // Literals

    { variant: "NumericLiteral", take$: [], own$: [content()] },
    { variant: "NullLiteral", take$: [], own$: [syntax("null")] },
    // the same quote at both ends, so a choice of two forms, not two chosen
    // tokens
    {
      variant: "StringLiteral",
      take$: [],
      own$: [
        choice(
          group(syntax("\""), zeroOrOne(slot("text")), syntax("\"")),
          group(syntax("'"), zeroOrOne(slot("text")), syntax("'"))
        )
      ]
    },

    // Comments, and the prose in them and in strings

    { variant: "SingleLineComment", take$: [], own$: [syntax("//"), zeroOrOne(slot("text"))] },
    // its sentences, and beside them what's written in it that isn't
    // language, a link
    { variant: "Prose", take$: [], own$: [oneOrMore(choice(slot("sentences"), slot("sources")))] },
    // a mark at its end or not
    {
      variant: "Sentence",
      take$: [],
      own$: [oneOrMore(choice(slot("words"), slot("marks"), slot("symbols"), slot("sources")))]
    },
    // a mark inside a word, Don't, read-only, is the word's spelling
    { variant: "Word", take$: [], own$: [content()] },
    // any mark of Unicode's, and any symbol, + © an emoji: which one it is,
    // its text
    { variant: "Punctuation", take$: [], own$: [syntaxPattern("\\p{P}")] },
    { variant: "Symbol", take$: [], own$: [syntaxPattern("\\p{S}")] },
    // a link on its own, or code in backticks
    {
      variant: "Source",
      take$: [],
      own$: [choice(content(), group(syntax("`"), content(), syntax("`")))]
    }
  ],

  base$: [
    {
      base: "BinaryExpression",
      member$: ["AsteriskExpression", "SlashExpression", "PlusExpression", "AmpersandAmpersandExpression"],
      take$: ["Binary"]
    },
    {
      base: "AssignmentExpression",
      member$: ["EqualsExpression", "PlusEqualsExpression"],
      take$: ["Assignment"]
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
