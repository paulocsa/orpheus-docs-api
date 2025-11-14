import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Documento } from './documentos.schema';
import { CreateDocumentoDto } from './dto/create-documento.dto';
import { UpdateDocumentoDto } from './dto/update-documento.dto';

@Injectable()
export class DocumentosService {
  constructor(
    @InjectModel(Documento.name) private documentoModel: Model<Documento>,
  ) {}

  async findAll(): Promise<Documento[]> {
    return this.documentoModel.find().exec();
  }

  async findOne(id: string): Promise<Documento | null> {
    return this.documentoModel.findById(id).populate('categoriaId').exec();
  }

  async create(dto: CreateDocumentoDto): Promise<Documento> {
    // Inicializa o histórico automaticamente
    const now = new Date().toISOString();
    const historicoInicial = [
      {
        dataAcao: now,
        descricao: 'Documento inicial cadastrado no sistema.',
      },
    ];
    // Remove o campo historico e arquivos se vier na requisição
    const { historico, arquivos, ...rest } = dto as unknown as Record<string, any>;
    // Garante que todas as URLs dos arquivos sejam https
    const arquivosCorrigidos = Array.isArray(arquivos)
      ? arquivos.map((a: any) => ({
          ...a,
          pathStorage:
            typeof a.pathStorage === 'string'
              ? a.pathStorage.replace(/^http:\/\//, 'https://')
              : a.pathStorage,
        }))
      : [];

    const created = new this.documentoModel({
      ...rest,
      arquivos: arquivosCorrigidos,
      historico: Array.isArray(historico) ? historico : historicoInicial,
    });
    return created.save();
  }

  async update(id: string, dto: UpdateDocumentoDto): Promise<Documento | null> {
    const doc = await this.documentoModel.findById(id);
    if (!doc) return null;

    // Atualiza o histórico automaticamente
    const now = new Date().toISOString();
    let descricao = 'Documento atualizado.';
    if (dto.status === 'Expirado') {
      descricao = 'Documento marcado como expirado.';
    } else if (dto.status === 'Em Renovação') {
      descricao = 'Documento em renovação.';
    } else if (dto.status && dto.status !== doc.status) {
      descricao = `Status alterado para ${dto.status}.`;
    }
    const novoHistorico = [
      ...doc.historico,
      {
        dataAcao: now,
        descricao,
      },
    ];

    // Atualiza o documento e o histórico
    Object.assign(doc, dto, { historico: novoHistorico });
    await doc.save();
    return this.documentoModel.findById(id).populate('categoriaId').exec();
  }

  async remove(id: string): Promise<Documento | null> {
    return this.documentoModel.findByIdAndDelete(id).exec();
  }
}
