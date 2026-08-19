
const messages = [{id: 1, text: 'a'}];
const html = `
  <div>
    ${messages.map(msg => {
        return \`
            <span>\${msg.text}</span>
        \`;
    }).join('')}
  </div>
`;
console.log(html);
