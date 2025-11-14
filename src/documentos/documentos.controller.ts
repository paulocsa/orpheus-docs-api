import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  NotFoundException,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
  ApiConsumes,
} from '@nestjs/swagger';
import { DocumentosService } from './documentos.service';
import { Documento } from './documentos.schema';
import { FileInterceptor } from '@nestjs/platform-express';
import { CloudinaryService } from '../cloudinary.service';
import { CreateDocumentoDto } from './dto/create-documento.dto';
import { UpdateDocumentoDto } from './dto/update-documento.dto';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import { Types } from 'mongoose';
import type { Express } from 'express'; // Import necessário

@ApiTags('Documentos')
@UseGuards(SupabaseAuthGuard)
@Controller('documentos')
export class DocumentosController {
  constructor(
    private readonly documentosService: DocumentosService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Listar todos os documentos' })
  @ApiResponse({
    status: 200,
    description: 'Lista de documentos',
    type: [Documento],
  })
  findAll() {
    return this.documentosService.findAll();
  }

  // Type guard mais robusto
  private isMulterFile(file: unknown): file is Express.Multer.File {
    return (
      file != null &&
      typeof file === 'object' &&
      'mimetype' in file &&
      typeof (file as { mimetype?: unknown }).mimetype === 'string' &&
      'originalname' in file &&
      typeof (file as { originalname?: unknown }).originalname === 'string' &&
      'buffer' in file &&
      Buffer.isBuffer((file as { buffer?: unknown }).buffer)
    );
  }
  @Post()
  @ApiOperation({
    summary: 'Criar um novo documento com upload de PDF',
    description: `Cria um documento e faz upload de um arquivo PDF para o Cloudinary.\n\nCampos obrigatórios:\n- categoriaId: ObjectId da categoria já cadastrada\n- nome: Nome do documento\n- numeroIdentificacao: Protocolo ou número do documento\n- responsavelInterno: Responsável pelo documento\n- status: Válido, Expirado ou Em Renovação\n- dataEmissao: Data de emissão (ISO)\n- dataVencimento: Data de vencimento (ISO)\n- pdf: PDF a ser enviado\n\nCampos opcionais:\n- observacoes: Observações gerais\n- historico: JSON string de array de ações/histórico`,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        categoriaId: { type: 'string', example: '656a1b2c3d4e5f6a7b8c9d0e' },
        nome: {
          type: 'string',
          example: "Laudo de Limpeza da Caixa D'água - Prédio A",
        },
        numeroIdentificacao: {
          type: 'string',
          example: 'PROTOCOLO-98765-2025',
        },
        responsavelInterno: {
          type: 'string',
          example: 'João - Setor Manutenção',
        },
        status: {
          type: 'string',
          enum: ['Válido', 'Expirado', 'Em Renovação'],
          example: 'Válido',
        },
        observacoes: {
          type: 'string',
          example:
            "Ligar para a 'Dedetizadora XYZ' 30 dias antes do vencimento.",
        },
        dataEmissao: { type: 'string', example: '2025-11-10T03:00:00Z' },
        dataVencimento: { type: 'string', example: '2026-05-10T03:00:00Z' },
        historico: {
          type: 'string',
          example:
            '[{"dataAcao":"2025-11-13T12:15:00Z","descricao":"Documento inicial cadastrado."}]',
        },
        pdf: { type: 'string', format: 'binary' },
      },
      required: [
        'categoriaId',
        'nome',
        'numeroIdentificacao',
        'responsavelInterno',
        'status',
        'dataEmissao',
        'dataVencimento',
        'pdf',
      ],
    },
  })
  @UseInterceptors(FileInterceptor('pdf'))
  @ApiResponse({
    status: 201,
    description: 'Documento criado',
    type: Documento,
  })
  async create(
    @Body() body: Partial<CreateDocumentoDto> & { [key: string]: unknown },
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    if (!file || !this.isMulterFile(file)) {
      throw new BadRequestException('Arquivo PDF não enviado ou inválido');
    }

    if (file.mimetype !== 'application/pdf') {
      throw new BadRequestException('Apenas PDFs são permitidos');
    }

    const result = await this.cloudinaryService.uploadPdf(
      file.buffer,
      file.originalname,
    );

    const arquivos = [
      {
        nomeOriginal: file.originalname,
        pathStorage: result.url,
        dataUpload: new Date(),
      },
    ];

    const dataEmissao =
      typeof body.dataEmissao === 'string'
        ? new Date(body.dataEmissao)
        : new Date();
    const dataVencimento =
      typeof body.dataVencimento === 'string'
        ? new Date(body.dataVencimento)
        : new Date();
    const categoriaId =
      typeof body.categoriaId === 'string'
        ? new Types.ObjectId(body.categoriaId)
        : undefined;

    if (!categoriaId) {
      throw new BadRequestException('categoriaId inválido');
    }

    const dto: CreateDocumentoDto = {
      categoriaId,
      nome: typeof body.nome === 'string' ? body.nome : '',
      numeroIdentificacao:
        typeof body.numeroIdentificacao === 'string'
          ? body.numeroIdentificacao
          : '',
      responsavelInterno:
        typeof body.responsavelInterno === 'string'
          ? body.responsavelInterno
          : '',
      status: typeof body.status === 'string' ? body.status : '',
      observacoes:
        typeof body.observacoes === 'string' ? body.observacoes : undefined,
      dataEmissao,
      dataVencimento,
      arquivos,
    };

    return this.documentosService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Atualizar um documento (pode enviar PDF novo)' })
  @ApiParam({ name: 'id', example: '65523bc1f1a2b3c4d5e6f7a8' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          enum: ['Válido', 'Expirado', 'Em Renovação'],
          example: 'Expirado',
        },
        pdf: {
          type: 'string',
          format: 'binary',
          description: 'Novo PDF (opcional)',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('pdf'))
  @ApiResponse({
    status: 200,
    description: 'Documento atualizado',
    type: Documento,
  })
  async update(
    @Param('id') id: string,
    @Body() body: Partial<UpdateDocumentoDto> & { [key: string]: unknown },
    @UploadedFile() file?: Express.Multer.File,
  ) {
    let novosArquivos:
      | Array<{ nomeOriginal: string; pathStorage: string; dataUpload: Date }>
      | undefined;

    if (file && this.isMulterFile(file)) {
      if (file.mimetype !== 'application/pdf') {
        throw new BadRequestException('Apenas PDFs são permitidos');
      }

      const result = await this.cloudinaryService.uploadPdf(
        file.buffer,
        file.originalname,
      );

      novosArquivos = [
        {
          nomeOriginal: file.originalname,
          pathStorage: result.url,
          dataUpload: new Date(),
        },
      ];
    }

    const dto: UpdateDocumentoDto = {
      status: typeof body.status === 'string' ? body.status : undefined,
      ...(novosArquivos ? { arquivos: novosArquivos } : {}),
    };

    const doc = await this.documentosService.update(id, dto);
    if (!doc) throw new NotFoundException('Documento não encontrado');
    return doc;
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remover um documento' })
  @ApiParam({ name: 'id', example: '65523bc1f1a2b3c4d5e6f7a8' })
  @ApiResponse({
    status: 200,
    description: 'Documento removido',
    type: Documento,
  })
  async remove(@Param('id') id: string) {
    const doc = await this.documentosService.remove(id);
    if (!doc) throw new NotFoundException('Documento não encontrado');
    return doc;
  }
}
