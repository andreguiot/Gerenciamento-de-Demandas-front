import logoAlocc from '../../assets/logo-alocc.svg';

export function Marca({ className = 'h-9' }: { className?: string }) {
  return (
    <img src={logoAlocc} alt="Alocc" width={444} height={194} className={`w-auto ${className}`} />
  );
}
