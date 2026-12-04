/**
 * 把 Markdown 內的 HTML 註解（例如 `<!-- TODO(人工): 補一張實際房間照片 -->`）在 build 時拿掉。
 *
 * 這些註解是寫給編輯的待辦提醒，留在 .md 原始檔裡；但原樣輸出到正式 HTML 會讓任何檢視原始碼的人
 * （包含 AdSense 審核）看到「內容未完成」的字樣。來源檔不動，只在輸出時移除。
 */
const COMMENT_PATTERN = /<!--[\s\S]*?-->/g;

/** 移除字串裡的 HTML 註解；只剩空白時回傳空字串。 */
export function stripHtmlComments(value) {
  if (typeof value !== 'string') return value;
  const stripped = value.replace(COMMENT_PATTERN, '');
  return stripped.trim() === '' ? '' : stripped;
}

/** Sätteri mdast 外掛工廠。 */
export function stripEditorCommentsPlugin() {
  return () => ({
    name: 'roomfeng-strip-editor-comments',
    html(node, ctx) {
      if (!COMMENT_PATTERN.test(node.value)) return;
      COMMENT_PATTERN.lastIndex = 0;
      const stripped = stripHtmlComments(node.value);
      if (stripped === '') ctx.replaceNode(node, []);
      else ctx.setProperty(node, 'value', stripped);
    },
  });
}
