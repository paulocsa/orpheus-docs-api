import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

class Arquivo {
  @ApiProperty({ example: 'laudo_caixa_agua_predioA_2025.pdf' })
  @Prop({ required: true })
  nomeOriginal: string;

  @ApiProperty({ example: 'documentos/laudo_caixa_agua_predioA_2025.pdf' })
  @Prop({ required: true })
  pathStorage: string;

  @ApiProperty({ example: '2025-11-13T12:15:00Z', type: String })
  @Prop({ required: true })
  dataUpload: Date;
}

class Historico {
  @ApiProperty({ example: '2025-11-13T12:15:00Z', type: String })
  @Prop({ required: true })
  dataAcao: Date;

  @ApiProperty({ example: 'Documento inicial cadastrado no sistema.' })
  @Prop({ required: true })
  descricao: string;

  @ApiProperty({ example: 350.0 })
  @Prop({ required: false })
  custo: number;
}

@Schema({ timestamps: true })
export class Documento extends Document {
  @ApiProperty({
    example: '656a1b2c3d4e5f6a7b8c9d0e',
    description: 'ID da categoria',
  })
  @Prop({ type: Types.ObjectId, ref: 'Categoria', required: true })
  categoriaId: Types.ObjectId;

  @ApiProperty({ example: "Laudo de Limpeza da Caixa D'água - Prédio A" })
  @Prop({ required: true })
  nome: string;

  @ApiProperty({ example: 'PROTOCOLO-98765-2025' })
  @Prop({ required: true })
  numeroIdentificacao: string;

  @ApiProperty({ example: 'João - Setor Manutenção' })
  @Prop({ required: true })
  responsavelInterno: string;

  @ApiProperty({
    example: 'Válido',
    enum: ['Válido', 'Expirado', 'Em Renovação'],
  })
  @Prop({ required: true, enum: ['Válido', 'Expirado', 'Em Renovação'] })
  status: string;

  @ApiProperty({
    example: "Ligar para a 'Dedetizadora XYZ' 30 dias antes do vencimento.",
  })
  @Prop()
  observacoes: string;

  @ApiProperty({ example: '2025-11-10T03:00:00Z', type: String })
  @Prop({ required: true })
  dataEmissao: Date;

  @ApiProperty({ example: '2026-05-10T03:00:00Z', type: String })
  @Prop({ required: true })
  dataVencimento: Date;

  @ApiProperty({ type: [Arquivo] })
  @Prop({ type: [Arquivo], default: [] })
  arquivos: Arquivo[];

  @ApiProperty({ type: [Historico] })
  @Prop({ type: [Historico] })
  historico: Historico[];
}

export const DocumentoSchema = SchemaFactory.createForClass(Documento);
