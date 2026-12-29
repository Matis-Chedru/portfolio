export function printConsoleGreeting() {
  if (typeof window === 'undefined' || window.__matisConsolePrinted) return;
  window.__matisConsolePrinted = true;

  console.log(
    '%c MC %c Salut, curieux !',
    'background:#110e15;color:#eb77ba;border:1px solid #6be140;border-radius:6px;padding:3px 7px;font-weight:700;font-family:monospace;font-size:14px;',
    'color:#6be140;font-weight:600;font-family:monospace;font-size:13px;'
  );
  console.log(
    '%cSite codé en React / Express / SQLite et auto-hébergé sur un Raspberry Pi.\nGitHub : https://github.com/Matis-Chedru/portfolio\nStage avril-juillet 2027 ou alternance 2027-2028 : matis.chedru@gmail.com\nAstuce : ouvrez Ctrl+K et tentez "sudo rm -rf /".',
    'color:#bdb6c8;font-family:monospace;font-size:11.5px;line-height:1.5;'
  );
}
