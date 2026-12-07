// DEMONSTRATION MATERIAL — sample program for this portal.
// Not an official VJCET or KTU resource.
//
// Client-side validation for a registration form with
// fields #name, #email and #password inside <form id="register">.

document.getElementById("register").addEventListener("submit", (event) => {
  const errors = [];
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  if (name.length < 3) errors.push("Name must have at least 3 characters.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Enter a valid email.");
  if (password.length < 8) errors.push("Password must have at least 8 characters.");

  if (errors.length > 0) {
    event.preventDefault(); // stop the form from submitting
    alert(errors.join("\n"));
  }
});
