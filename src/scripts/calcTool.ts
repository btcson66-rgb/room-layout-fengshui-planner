/** 計算工具共用的小介面：讀數字欄位、把 {title, text} 清單換進畫面。 */
export type ResultLine = { title: string; text: string };

export const numberOf = (form: HTMLFormElement, name: string): number => {
  const { value } = form.elements.namedItem(name) as HTMLInputElement;
  return value.trim() === '' ? Number.NaN : Number(value);
};

export function showLines(target: HTMLElement, lines: ResultLine[], colon = '：'): void {
  const list = document.createElement('ul');
  for (const line of lines) {
    const entry = document.createElement('li');
    const title = document.createElement('strong');
    title.textContent = `${line.title}${colon}`;
    entry.append(title, line.text);
    list.append(entry);
  }
  target.replaceChildren(list);
}

/** 停手 350 毫秒才重算，讀螢幕軟體不會一直被打斷。 */
export function onSettledInput(form: HTMLFormElement, update: () => void): void {
  let timer = 0;
  form.addEventListener('submit', (event) => event.preventDefault());
  form.addEventListener('input', () => {
    clearTimeout(timer);
    timer = window.setTimeout(update, 350);
  });
}
