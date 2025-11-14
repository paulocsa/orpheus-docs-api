import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

@Schema({ timestamps: true })
export class Categoria extends Document {
  @ApiProperty({ example: 'Sanitário', description: 'Nome da categoria' })
  @Prop({ required: true, unique: true })
  nome: string;
}

export const CategoriaSchema = SchemaFactory.createForClass(Categoria);
