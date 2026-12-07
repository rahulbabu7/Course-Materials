# Module 1 — WWW Fundamentals, HTTP and HTML5

> **Demonstration material** — prepared as a sample for this portal. It is not an official VJCET or KTU learning resource.

## How the web works
1. The browser resolves the domain name using DNS.
2. It opens a TCP (usually TLS) connection to the server.
3. It sends an HTTP request; the server returns a response with a status code.
4. The browser parses the HTML, then fetches the CSS, JavaScript and images it references.

## Status code families
- **2xx** success (`200 OK`)
- **3xx** redirection (`301 Moved Permanently`)
- **4xx** client error (`404 Not Found`)
- **5xx** server error (`500 Internal Server Error`)

## A minimal HTML5 document
```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <title>My First Page</title>
  </head>
  <body>
    <header><h1>Hello, Web!</h1></header>
    <main><p>This is a paragraph.</p></main>
  </body>
</html>
```

## Semantic elements
`<header>`, `<nav>`, `<main>`, `<article>`, `<section>`, `<aside>`, `<footer>`
describe the *meaning* of content, which helps accessibility and search engines.
