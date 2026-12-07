# Module 1 — Dart Fundamentals (Introductory Notes)

> **Demonstration material** — prepared as a sample for this portal. It is not an official VJCET or KTU learning resource.

## Why cross-platform?
Native development means writing one app for Android (Kotlin/Java) and another for iOS (Swift).
A cross-platform toolkit such as **Flutter** lets you write one codebase in **Dart** and build for
both platforms, plus web and desktop.

## Dart at a glance
- Statically typed, with type inference (`var`, `final`, `const`)
- Sound null safety: `String` can never be null, `String?` can
- Everything is an object, including numbers and functions
- Supports `async` / `await` for asynchronous code

## Variables
```dart
var name = 'VJCET';      // inferred as String
final year = 2026;       // set once at runtime
const pi = 3.14159;      // compile-time constant
String? nickname;        // nullable, defaults to null
```

## Functions
```dart
int square(int x) => x * x;

void greet(String name, {String greeting = 'Hello'}) {
  print('$greeting, $name!');
}
```

## Classes
```dart
class Student {
  final String name;
  final int semester;
  Student(this.name, this.semester);

  @override
  String toString() => '$name (S$semester)';
}
```

## Check your understanding
1. What is the difference between `final` and `const`?
2. Why does Dart distinguish between `String` and `String?`?
3. Write a function that returns the largest number in a `List<int>`.
