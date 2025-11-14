import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  NotFoundException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';
import { CategoriasService } from './categorias.service';
import { Categoria } from './categorias.schema';
import { UpdateCategoriaDto } from './dto/update-categoria.dto';

@ApiTags('Categorias')
@Controller('categorias')
export class CategoriasController {
  constructor(private readonly categoriasService: CategoriasService) {}

  @Get()
  @ApiOperation({ summary: 'Listar todas as categorias' })
  @ApiResponse({
    status: 200,
    description: 'Lista de categorias',
    schema: {
      example: [
        {
          _id: '6552e1c1f1a2b3c4d5e6f7a8',
          nome: 'Sanitário',
          createdAt: '2025-11-13T12:00:00.000Z',
          updatedAt: '2025-11-13T12:00:00.000Z',
        },
        {
          _id: '6552e1c1f1a2b3c4d5e6f7a9',
          nome: 'Fiscal',
          createdAt: '2025-11-13T12:01:00.000Z',
          updatedAt: '2025-11-13T12:01:00.000Z',
        },
      ],
    },
    type: [Categoria],
  })
  findAll() {
    return this.categoriasService.findAll();
  }

  @Post()
  @ApiOperation({ summary: 'Criar uma nova categoria' })
  @ApiBody({
    schema: {
      example: { nome: 'Sanitário' },
      properties: { nome: { type: 'string', example: 'Sanitário' } },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Categoria criada',
    schema: {
      example: {
        _id: '6552e1c1f1a2b3c4d5e6f7a8',
        nome: 'Sanitário',
        createdAt: '2025-11-13T12:00:00.000Z',
        updatedAt: '2025-11-13T12:00:00.000Z',
      },
    },
    type: Categoria,
  })
  create(@Body('nome') nome: string) {
    return this.categoriasService.create(nome);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar uma categoria por ID' })
  @ApiParam({
    name: 'id',
    description: 'ID da categoria',
    example: '6552e1c1f1a2b3c4d5e6f7a8',
  })
  @ApiResponse({
    status: 200,
    description: 'Categoria encontrada',
    schema: {
      example: {
        _id: '6552e1c1f1a2b3c4d5e6f7a8',
        nome: 'Sanitário',
        createdAt: '2025-11-13T12:00:00.000Z',
        updatedAt: '2025-11-13T12:00:00.000Z',
      },
    },
    type: Categoria,
  })
  async findOne(@Param('id') id: string) {
    const categoria = await this.categoriasService.findOne(id);
    if (!categoria) throw new NotFoundException('Categoria não encontrada');
    return categoria;
  }

  @Put(':id')
  @ApiOperation({ summary: 'Atualizar uma categoria' })
  @ApiParam({
    name: 'id',
    description: 'ID da categoria',
    example: '6552e1c1f1a2b3c4d5e6f7a8',
  })
  @ApiBody({
    schema: {
      example: { nome: 'Fiscal' },
      properties: { nome: { type: 'string', example: 'Fiscal' } },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Categoria atualizada',
    schema: {
      example: {
        _id: '6552e1c1f1a2b3c4d5e6f7a8',
        nome: 'Fiscal',
        createdAt: '2025-11-13T12:00:00.000Z',
        updatedAt: '2025-11-13T12:10:00.000Z',
      },
    },
    type: Categoria,
  })
  async update(@Param('id') id: string, @Body() body: UpdateCategoriaDto) {
    const categoria = await this.categoriasService.update(id, body.nome);
    if (!categoria) throw new NotFoundException('Categoria não encontrada');
    return categoria;
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remover uma categoria' })
  @ApiParam({
    name: 'id',
    description: 'ID da categoria',
    example: '6552e1c1f1a2b3c4d5e6f7a8',
  })
  @ApiResponse({
    status: 200,
    description: 'Categoria removida',
    schema: {
      example: {
        _id: '6552e1c1f1a2b3c4d5e6f7a8',
        nome: 'Sanitário',
        createdAt: '2025-11-13T12:00:00.000Z',
        updatedAt: '2025-11-13T12:00:00.000Z',
      },
    },
    type: Categoria,
  })
  async remove(@Param('id') id: string) {
    const categoria = await this.categoriasService.remove(id);
    if (!categoria) throw new NotFoundException('Categoria não encontrada');
    return categoria;
  }
}
