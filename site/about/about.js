/*
MIT License

Copyright (c) 2026 樂咖 / Leka Wu

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
associated documentation files (the "Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the
following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial
portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT
LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO
EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE
USE OR OTHER DEALINGS IN THE SOFTWARE.
*/
'use strict';
const copyButton = document.getElementById('copy');
const example = document.getElementById('example');
const feedback = document.getElementById('feedback');
copyButton.hidden = false;
copyButton.addEventListener('click', async () => {
  feedback.textContent = '';
  try {
    await navigator.clipboard.writeText(example.textContent);
    feedback.textContent = '已複製署名。';
  } catch {
    example.focus();
    const selection = window.getSelection();
    if (selection) selection.selectAllChildren(example);
    feedback.textContent = '瀏覽器無法自動複製，請手動複製上方文字。';
  }
});
