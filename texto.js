/* HARVEY — texto do chat (visual) e texto da fala, tratados separadamente. */
(function (root) {
  "use strict";

  function cleanTextForSpeech(text) {
    return String(text || "")
      .replace(/(```|~~~)[\s\S]*?(\1|$)/g, " Há um trecho de código na tela. ")
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/https?:\/\/[^\s)]*[^\s).,;:!?]/g, "link na tela")
      .replace(/^\s*\|?[\s:|-]*-{3,}[\s:|-]*$/gm, "")
      .replace(/^\s*\|(.*)\|\s*$/gm, function (m, row) { return row.split("|").join(", ") + "."; })
      .replace(/^\s{0,3}#{1,6}\s+(.*)$/gm, "$1.")
      .replace(/^\s*>\s?/gm, "")
      .replace(/^\s*[-*+•]\s+(.*)$/gm, "$1.")
      .replace(/(\*\*|__)(.+?)\1/g, "$2")
      .replace(/(^|\s)[*_](\S(?:.*?\S)?)[*_](?=$|[\s.,;:!?)])/gm, "$1$2")
      .replace(/`([^`]*)`/g, "$1")
      .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "")
      .replace(/([.!?:;,])\s*\./g, "$1")
      .replace(/\s*\n+\s*/g, " ")
      .replace(/\s{2,}/g, " ")
      .trim();
  }

  /* Divide em partes curtas: alguns navegadores interrompem falas longas. */
  function splitForSpeech(text, limit) {
    var parts = [];
    var current = "";
    (text.match(/[^.!?]+(?:[.!?]+(?=\s|$)|[.!?]+|$)\s*/g) || [text]).forEach(function (sentence) {
      if (current && current.length + sentence.length > limit) { parts.push(current.trim()); current = ""; }
      current += sentence;
    });
    if (current.trim()) parts.push(current.trim());
    return parts;
  }

  /* Markdown básico montado com nós de texto (sem innerHTML, sem risco de script). */
  function inline(parent, text) {
    var pattern = /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s)]*[^\s).,;:!?])/g;
    var last = 0;
    var match;
    function add(tag, value, href) {
      var el = document.createElement(tag);
      el.textContent = value;
      if (href) { el.href = href; el.target = "_blank"; el.rel = "noopener noreferrer"; }
      parent.appendChild(el);
    }
    while ((match = pattern.exec(text))) {
      parent.appendChild(document.createTextNode(text.slice(last, match.index)));
      if (match[1]) add("strong", match[1]);
      else if (match[2]) add("code", match[2]);
      else if (match[3]) add("a", match[3], match[4]);
      else add("a", match[5], match[5]);
      last = pattern.lastIndex;
    }
    parent.appendChild(document.createTextNode(text.slice(last)));
  }

  function renderMarkdown(container, text) {
    container.textContent = "";
    String(text).split(/```/).forEach(function (block, index) {
      if (index % 2) {
        var pre = document.createElement("pre");
        pre.textContent = block.replace(/^[\w+-]*\n/, "").replace(/\n$/, "");
        container.appendChild(pre);
        return;
      }
      var list = null;
      block.split("\n").forEach(function (line) {
        var heading = line.match(/^#{1,6}\s+(.*)/);
        var bullet = line.match(/^\s*[-*+]\s+(.*)/);
        var number = line.match(/^\s*(\d+)\.\s+(.*)/);
        if (bullet || number) {
          var tag = number ? "OL" : "UL";
          if (!list || list.tagName !== tag) {
            list = document.createElement(tag);
            if (number) list.start = Number(number[1]);
            container.appendChild(list);
          }
          var item = document.createElement("li");
          inline(item, number ? number[2] : bullet[1]);
          list.appendChild(item);
          return;
        }
        if (!line.trim()) return;
        list = null;
        var p = document.createElement(heading ? "h4" : "p");
        inline(p, heading ? heading[1] : line);
        container.appendChild(p);
      });
    });
  }

  root.HarveyText = { cleanTextForSpeech: cleanTextForSpeech, splitForSpeech: splitForSpeech, renderMarkdown: renderMarkdown };
})(globalThis);
