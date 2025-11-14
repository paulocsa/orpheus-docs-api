import { ApiProperty } from '@nestjs/swagger';

export class UpdateCategoriaDto {
  @ApiProperty({ example: 'Fiscal', description: 'Novo nome da categoria' })
  nome: string;
}
