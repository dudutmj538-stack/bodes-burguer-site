/* Começo do painel: já entrou antes? confere com o servidor; senão, pede a senha. */
(function () {
  const P = window.Painel;
  if (P.token) P.api('pedidos').then(() => P.abrirPainel()).catch(() => P.sairLocal());
  else P.mostrarEntrada();
})();
