import process from "node:process";
import { hashPassword } from "../src/services/authService.js";

if (!process.stdin.isTTY || !process.stdin.setRawMode) {
  console.error("Run this command in an interactive terminal so the password can be entered without echo.");
  process.exit(1);
}

process.stdin.setRawMode(true);
process.stdin.setEncoding("utf8");
process.stdin.resume();
process.stdout.write("Enter manager password (hidden; press Enter): ");
let password = "";
let finished = false;
process.stdin.on("data", (chunk) => {
  if (finished) return;
  for (const character of chunk) {
    if (character === "\u0003") { finished = true; process.stdin.setRawMode(false); process.stdout.write("\nCancelled.\n"); process.exit(1); }
    if (character === "\r" || character === "\n") {
      finished = true;
      process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stdout.write("\n");
      if (password.length < 12) { console.error("Use a password with at least 12 characters."); process.exit(1); }
      hashPassword(password).then((hash) => {
        password = "";
        console.log(hash);
        process.exit(0);
      }).catch(() => { password = ""; console.error("Could not create the password hash."); process.exit(1); });
      return;
    }
    if (character === "\b" || character === "\u007f") password = Array.from(password).slice(0, -1).join("");
    else if (character >= " ") password += character;
  }
});
