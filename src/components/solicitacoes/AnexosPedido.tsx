import { isAxiosError } from 'axios';
import { Download, FileText } from 'lucide-react';
import { useState } from 'react';
import { baixarAnexoPedido } from '../../services/solicitacoes';
import type { AnexoSolicitacao } from '../../types/solicitacoes';
import { Button } from '../ui/Button';

const numero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });

function formatarTamanho(bytes: number) {
  if (bytes >= 1024 ** 2) return `${numero.format(bytes / 1024 ** 2)} MiB`;
  if (bytes >= 1024) return `${numero.format(bytes / 1024)} KiB`;
  return `${bytes} B`;
}

function AnexoPedido({ pedidoId, anexo, baixarAnexo }: {
  pedidoId: string; anexo: AnexoSolicitacao; baixarAnexo: typeof baixarAnexoPedido;
}) {
  const [baixando, setBaixando] = useState(false);
  const [erro, setErro] = useState<string>();

  async function baixar() {
    setBaixando(true);
    setErro(undefined);
    try {
      const arquivo = await baixarAnexo(pedidoId, anexo.id);
      const url = URL.createObjectURL(arquivo);
      const link = document.createElement('a');
      link.href = url;
      link.download = anexo.nomeArquivo;
      try {
        document.body.append(link);
        link.click();
      } finally {
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch (falha) {
      const indisponivel = isAxiosError(falha) && [403, 404].includes(falha.response?.status ?? 0);
      setErro(indisponivel ? 'Este anexo não está disponível para sua conta.' : 'Não foi possível baixar o arquivo. Tente novamente.');
    } finally {
      setBaixando(false);
    }
  }

  return (
    <li className="space-y-2 rounded-md border border-outline bg-surface p-3">
      <div className="flex items-center gap-3">
        <FileText size={19} aria-hidden="true" className="shrink-0 text-primary" />
        <div className="min-w-0 flex-1 text-sm">
          <p className="wrap-break-word font-semibold">{anexo.nomeArquivo}</p>
          <p className="text-xs text-on-surface-muted">{formatarTamanho(anexo.tamanhoBytes)}</p>
        </div>
        <Button variant="secondary" disabled={baixando} onClick={baixar} aria-label={`Baixar ${anexo.nomeArquivo}`}>
          <Download size={16} aria-hidden="true" />
          <span className="hidden sm:inline">{baixando ? 'Baixando…' : 'Baixar'}</span>
        </Button>
      </div>
      {erro && <p role="alert" className="text-sm text-danger">{erro}</p>}
    </li>
  );
}

export function AnexosPedido({ pedidoId, anexos, baixarAnexo = baixarAnexoPedido }: {
  pedidoId: string; anexos: readonly AnexoSolicitacao[]; baixarAnexo?: typeof baixarAnexoPedido;
}) {
  return (
    <ul className="space-y-2" aria-label="Arquivos do pedido">
      {anexos.map((anexo) => <AnexoPedido key={anexo.id} pedidoId={pedidoId} anexo={anexo} baixarAnexo={baixarAnexo} />)}
    </ul>
  );
}
