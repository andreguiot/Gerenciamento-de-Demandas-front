import { FileText, Upload, X } from 'lucide-react';
import { useId, useState } from 'react';
import { limiteAnexos, limiteBytesAnexo } from '../../lib/formularioDemanda';
import { Button } from '../ui/Button';

export const nomeAnexosDemanda = 'anexos';

interface AnexosDemandaProps {
  titulo?: string;
  arquivos: readonly File[];
  obrigatorio: boolean;
  bloqueado: boolean;
  erroObrigatorio?: string;
  onArquivos: (arquivos: readonly File[]) => void;
}

function chaveArquivo(arquivo: File) {
  return JSON.stringify([arquivo.name, arquivo.size, arquivo.lastModified]);
}

const tamanhoEmMiB = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });

export function AnexosDemanda({ titulo = 'Anexos da solicitação', arquivos, obrigatorio, bloqueado, erroObrigatorio, onArquivos }: AnexosDemandaProps) {
  const id = useId();
  const [erroSelecao, setErroSelecao] = useState<string>();
  const erro = erroSelecao || erroObrigatorio;

  function adicionar(novos: FileList) {
    if (!novos.length) return;
    const selecionados = [...new Map([...arquivos, ...novos].map((arquivo) => [chaveArquivo(arquivo), arquivo])).values()];
    if (selecionados.length > limiteAnexos) {
      setErroSelecao(`Selecione até ${limiteAnexos} arquivos.`);
      return;
    }
    for (const arquivo of novos) {
      if (!/\.(pdf|docx)$/i.test(arquivo.name) || arquivo.size === 0) {
        setErroSelecao(`Selecione um PDF ou DOCX válido para substituir “${arquivo.name}”.`);
        return;
      }
      if (arquivo.size > limiteBytesAnexo) {
        setErroSelecao(`“${arquivo.name}” ultrapassa o limite de 5 MiB por arquivo.`);
        return;
      }
    }
    setErroSelecao(undefined);
    onArquivos(selecionados);
  }

  return (
    <section aria-labelledby={`${id}-titulo`} className="space-y-3 border-t border-outline pt-5">
      <h3 id={`${id}-titulo`} className="font-semibold">
        {titulo}
        {obrigatorio && <span aria-hidden="true" className="ml-1 text-danger">*</span>}
      </h3>
      <div
        className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-dashed border-outline bg-surface-subtle p-4"
        onDragOver={(event) => {
          event.preventDefault();
          event.dataTransfer.dropEffect = bloqueado ? 'none' : 'copy';
        }}
        onDrop={(event) => {
          event.preventDefault();
          if (!bloqueado) adicionar(event.dataTransfer.files);
        }}
      >
        <div className="flex items-start gap-3" id={`${id}-ajuda`}>
          <Upload size={21} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
          <div className="text-sm">
            <p className="font-semibold">{obrigatorio ? 'Anexe a minuta do contrato' : 'Adicione arquivos, se necessário'}</p>
            <p className="text-on-surface-muted">PDF ou DOCX. Até 3 arquivos de 5 MiB cada.</p>
          </div>
        </div>
        <label className="inline-flex min-h-11 cursor-pointer items-center rounded-md border border-outline bg-white px-3 text-sm font-semibold text-primary hover:border-primary focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary">
          Selecionar arquivos
          <input
            className="sr-only"
            type="file"
            name={nomeAnexosDemanda}
            accept=".pdf,.docx"
            aria-describedby={`${id}-ajuda${erro ? ` ${id}-erro` : ''}`}
            aria-invalid={erro ? true : undefined}
            multiple
            onChange={({ currentTarget }) => {
              if (currentTarget.files) adicionar(currentTarget.files);
              currentTarget.value = '';
            }}
          />
        </label>
      </div>
      {erro && <p id={`${id}-erro`} role="alert" className="text-sm text-danger">{erro}</p>}
      {arquivos.length > 0 && (
        <ul className="grid gap-2" aria-label="Arquivos selecionados">
          {arquivos.map((arquivo) => (
            <li key={chaveArquivo(arquivo)} className="flex items-center gap-2 rounded-md border border-outline bg-white pl-3">
              <FileText size={18} aria-hidden="true" className="shrink-0 text-primary" />
              <span className="min-w-0 grow break-all py-2 text-sm">{arquivo.name}</span>
              <span className="shrink-0 text-xs text-on-surface-muted">
                {tamanhoEmMiB.format(arquivo.size / (1024 * 1024))} MiB
              </span>
              <Button
                variant="secondary"
                className="shrink-0 border-0 px-3"
                aria-label={`Remover ${arquivo.name}`}
                onClick={() => {
                  setErroSelecao(undefined);
                  onArquivos(arquivos.filter((item) => item !== arquivo));
                }}
              >
                <X size={18} aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
