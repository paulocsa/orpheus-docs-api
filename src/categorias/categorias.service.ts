import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Categoria } from './categorias.schema';

@Injectable()
export class CategoriasService {
  constructor(
    @InjectModel(Categoria.name) private categoriaModel: Model<Categoria>,
  ) {}

  async findAll(): Promise<Categoria[]> {
    return this.categoriaModel.find().exec();
  }

  async findOne(id: string): Promise<Categoria | null> {
    return this.categoriaModel.findById(id).exec();
  }

  async create(nome: string): Promise<Categoria> {
    const created = new this.categoriaModel({ nome });
    return created.save();
  }

  async update(id: string, nome: string): Promise<Categoria | null> {
    return this.categoriaModel
      .findByIdAndUpdate(id, { nome }, { new: true })
      .exec();
  }

  async remove(id: string): Promise<Categoria | null> {
    return this.categoriaModel.findByIdAndDelete(id).exec();
  }
}
