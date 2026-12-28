import hljs from "highlight.js/lib/core";
import shell from "highlight.js/lib/languages/bash";
import javascript from "highlight.js/lib/languages/javascript";
import json from "highlight.js/lib/languages/json";
import python from "highlight.js/lib/languages/python";
import sql from "highlight.js/lib/languages/sql";

function bash(api) {
  const grammar = shell(api);
  grammar.contains.unshift(
    { scope: "built_in", match: /^(?:curl|opencode|pi|omp)\b/ },
    { scope: "link", match: /https?:\/\/[^\s'"]+/ },
    { begin: /'(?=\{)/, end: /'/, excludeBegin: true, excludeEnd: true, subLanguage: "json" },
  );
  return grammar;
}

for (const [name, grammar] of Object.entries({ bash, javascript, json, python, sql })) {
  hljs.registerLanguage(name, grammar);
}

export function highlightCode(source, language) {
  if (!language || !hljs.getLanguage(language)) {
    return source.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  }
  return hljs.highlight(source, { language }).value;
}
