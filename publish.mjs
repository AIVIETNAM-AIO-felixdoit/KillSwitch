import { readFileSync as read, writeFileSync as write } from "node:fs";
const asset = (p) => read("dist/" + p, "utf8");
const html = asset("index.html")
  .replace(
    /<script [^>]*src="([^"]+)"[^>]*><\/script>/,
    (_, p) =>
      '<script type="module">' +
      asset(p).replaceAll("</script", "<\\/script") +
      "</script>",
  )
  .replace(
    /<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/,
    (_, p) => "<style>" + asset(p) + "</style>",
  );
write("docs/index.html", html);
