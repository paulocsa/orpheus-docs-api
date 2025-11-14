import { ApiProperty } from '@nestjs/swagger';
import { Types } from 'mongoose';

export class CreateDocumentoDto {
  @ApiProperty({
    example: '656a1b2c3d4e5f6a7b8c9d0e',
    description: 'ID da categoria',
  })
  categoriaId: Types.ObjectId;

  @ApiProperty({ example: "Laudo de Limpeza da Caixa D'água - Prédio A" })
  nome: string;

  @ApiProperty({ example: 'PROTOCOLO-98765-2025' })
  numeroIdentificacao: string;

  @ApiProperty({ example: 'João - Setor Manutenção' })
  responsavelInterno: string;

  @ApiProperty({
    example: 'Válido',
    enum: ['Válido', 'Expirado', 'Em Renovação'],
  })
  status: string;

  @ApiProperty({
    example: "Ligar para a 'Dedetizadora XYZ' 30 dias antes do vencimento.",
  })
  observacoes?: string;

  @ApiProperty({ example: '2025-11-10T03:00:00Z', type: String })
  dataEmissao: Date;

  @ApiProperty({ example: '2026-05-10T03:00:00Z', type: String })
  dataVencimento: Date;

  @ApiProperty({
    type: 'array',
    items: {
      type: 'object',
      properties: {
        nomeOriginal: {
          type: 'string',
          example: 'laudo_caixa_agua_predioA_2025.pdf',
        },
        pathStorage: {
          type: 'string',
          example: 'documentos/laudo_caixa_agua_predioA_2025.pdf',
        },
        dataUpload: { type: 'string', example: '2025-11-13T12:15:00Z' },
      },
    },
    example: [
      {
        nomeOriginal: 'laudo_caixa_agua_predioA_2025.pdf',
        pathStorage: 'documentos/laudo_caixa_agua_predioA_2025.pdf',
        dataUpload: '2025-11-13T12:15:00Z',
      },
    ],
  })
  arquivos?: Array<{
    nomeOriginal: string;
    pathStorage: string;
    dataUpload: Date;
  }>;

  @ApiProperty({
    type: 'array',
    items: {
      type: 'object',
      properties: {
        dataAcao: { type: 'string', example: '2025-11-13T12:15:00Z' },
        descricao: {
          type: 'string',
          example: 'Documento inicial cadastrado no sistema.',
        },
      },
    },
    example: [
      {
        dataAcao: '2025-11-13T12:15:00Z',
        descricao: 'Documento inicial cadastrado no sistema.',
      },
    ],
    required: false,
  })
  historico?: Array<{ dataAcao: Date; descricao: string }>;
}
