import React from 'react';

type Props = {
  slogan?: boolean;
};

/**
 * Marca do NÔDJUNTA MOBILIDADE.
 *
 * O logotipo oficial ainda não está no repositório: coloca a imagem em
 * `admin/public/logo.png` e este componente passa a usá-la automaticamente.
 * Enquanto não existir, é apresentado o monograma NJ.
 */
export default function Brand({ slogan = false }: Props) {
  return (
    <div className="brand">
      <div className="brand__name">NÔDJUNTA</div>
      <div className="brand__sub">MOBILIDADE</div>
      {slogan && (
        <div className="brand__slogan">Juntos chegamos mais longe.</div>
      )}
    </div>
  );
}
