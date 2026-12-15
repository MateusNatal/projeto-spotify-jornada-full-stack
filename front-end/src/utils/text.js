/** Remove acentos e caixa, para comparar "Marília" com "marilia". */
export const normalize = (text) =>
  String(text)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
